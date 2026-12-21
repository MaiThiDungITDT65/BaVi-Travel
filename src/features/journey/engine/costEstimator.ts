import { JOURNEY_COST_DISCLAIMER } from '../../../constants';
import type {
  ItineraryTemplate,
  TravelCost,
  TravelCostItem,
  TravelPreferences,
  VndAmount,
} from '../../../types';
import { getTotalGroupSize, isOvernightTrip } from './questionnaire';
import { normalizeTripDurationSpec } from '../../../utils';

export type CostCategory = TravelCostItem['category'];

export interface PendingCostItem {
  category: CostCategory;
  label: string;
  reason: string;
}

export interface RoomPlanEstimate {
  defaultRoomType: 'double-room' | 'villa' | 'camping' | 'group-or-hotel' | 'accommodation';
  requestedRoomType: 'default' | 'double-room' | 'family-room';
  doubleRooms?: number;
  capacityVerified: boolean;
  note: string;
}

export interface JourneyCostEstimateOptions {
  /** Confirmed total vehicle/transport cost for the whole group (when changing transport). */
  confirmedTransportGroupCost?: VndAmount;
  /** Room configuration choice for overnight stays (e.g., BV09 double room vs family room). */
  roomPreference?: 'default' | 'double-room' | 'family-room';
  /** Confirmed total family-room cost for the whole group (only used when roomPreference is 'family-room'). */
  confirmedFamilyRoomTotal?: VndAmount;
  /** Confirmed total cost for extra days beyond BV30's 4N3Đ base. */
  confirmedExtraDaysGroupCost?: VndAmount;
}

export interface JourneyCostEstimate {
  currency: 'VND';
  groupSize: number;
  usesExactSamplePricing: boolean;
  /** True ONLY when every cost item (including transport/lodging/extra days) is known in the estimate. */
  isCompleteTotal: boolean;
  /** Total known per-person average across personal + shared items (never includes unknown items as 0đ). */
  knownPerPersonTotal: VndAmount;
  /** Total known group cost across personal * groupSize + shared items. */
  knownGroupTotal: VndAmount;
  personalItems: TravelCostItem[];
  groupSharedItems: TravelCostItem[];
  removedItems: TravelCostItem[];
  pendingItems: PendingCostItem[];
  categoryTotalsPerPerson: Partial<Record<CostCategory, VndAmount>>;
  roomPlan?: RoomPlanEstimate;
  adjustmentsApplied: string[];
  estimateDisclaimer: string;
}

const TRANSPORT_LABELS: Readonly<Record<string, string>> = {
  motorbike: 'xe máy',
  car: 'ô tô cá nhân',
  'bus-shuttle': 'xe buýt & trung chuyển',
  'rental-car': 'ô tô thuê',
  'tour-bus': 'xe đoàn',
};

function formatTransportLabel(mode: string): string {
  return TRANSPORT_LABELS[mode] ?? mode;
}

function getSafeExtraDays(template: ItineraryTemplate, preferences: TravelPreferences): {
  extraDays: number;
  extraNights: number;
} {
  try {
    const spec = normalizeTripDurationSpec(preferences.duration, preferences.durationSpec);
    return {
      extraDays: Math.max(0, spec.days - template.duration.days),
      extraNights: Math.max(0, spec.nights - template.duration.nights),
    };
  } catch {
    return { extraDays: 0, extraNights: 0 };
  }
}

function buildRoomPlan(
  template: ItineraryTemplate,
  groupSize: number,
  options: JourneyCostEstimateOptions,
): RoomPlanEstimate | undefined {
  if (!isOvernightTrip(template.duration.preset, template.duration)) {
    return undefined;
  }
  const requested = options.roomPreference ?? 'default';
  const safeGroup = Math.max(1, groupSize);

  if (template.defaultAccommodation === 'villa') {
    return {
      defaultRoomType: 'villa',
      requestedRoomType: requested,
      capacityVerified: false,
      note: 'Mẫu lưu trú villa - cần xác nhận giá thuê nguyên căn và sức chứa thực tế.',
    };
  }
  if (template.defaultAccommodation === 'camping' || template.defaultAccommodation === 'suggest') {
    return {
      defaultRoomType: 'camping',
      requestedRoomType: requested,
      capacityVerified: false,
      note: 'Cần xác nhận cơ sở cắm trại/lưu trú qua đêm, sức chứa và phụ phí thực tế.',
    };
  }

  // Standard room-based lodging (e.g., BV09 calculates 2 double rooms for 4 travelers)
  const doubleRooms = Math.ceil(safeGroup / 2);
  if (requested === 'family-room') {
    const hasConfirmedPrice = typeof options.confirmedFamilyRoomTotal === 'number';
    return {
      defaultRoomType: 'double-room',
      requestedRoomType: 'family-room',
      doubleRooms,
      capacityVerified: hasConfirmedPrice,
      note: hasConfirmedPrice
        ? 'Đã áp dụng báo giá phòng gia đình đã xác nhận thay cho phương án phòng đôi mẫu.'
        : `Mẫu gốc tạm tính ${doubleRooms} phòng đôi; chỉ đổi sang phòng gia đình khi biết rõ sức chứa và báo giá.`,
    };
  }

  if (template.id === 'BV09' && safeGroup === 4) {
    return {
      defaultRoomType: 'double-room',
      requestedRoomType: requested,
      doubleRooms: 2,
      capacityVerified: false,
      note: 'Mẫu BV09 tính 2 phòng đôi cho 4 người (cần xác nhận giá phòng và phụ thu trẻ em nếu có).',
    };
  }

  if (template.defaultAccommodation === 'hotel' || template.defaultAccommodation === 'homestay' || template.defaultAccommodation === 'resort') {
    return {
      defaultRoomType: 'double-room',
      requestedRoomType: requested,
      doubleRooms,
      capacityVerified: false,
      note: `Tạm tham chiếu ${doubleRooms} phòng đôi cho ${safeGroup} người (cần xác nhận sức chứa và phụ thu phòng lẻ nếu đi 1 mình).`,
    };
  }

  return {
    defaultRoomType: 'accommodation',
    requestedRoomType: requested,
    doubleRooms,
    capacityVerified: false,
    note: 'Cần xác nhận loại phòng, sức chứa và báo giá lưu trú.',
  };
}

/**
 * Independent cost estimation engine separating personal and group-shared items.
 * Never treats unknown/unquoted costs as 0 VND and never presents a partial sum as a complete total.
 */
export function estimateJourneyCost(
  template: ItineraryTemplate,
  preferences: TravelPreferences,
  options: JourneyCostEstimateOptions = {},
): JourneyCostEstimate {
  const groupSize = Math.max(0, getTotalGroupSize(preferences));
  const effectiveGroupSize = groupSize > 0 ? groupSize : template.sampleGroupSize;

  const baseItems: TravelCostItem[] = (template.costItems ?? []).map((item) => ({ ...item }));
  const personalItems: TravelCostItem[] = [];
  const groupSharedItems: TravelCostItem[] = [];
  const removedItems: TravelCostItem[] = [];
  const pendingItems: PendingCostItem[] = [];
  const adjustmentsApplied: string[] = [];

  const transportChanged =
    Boolean(preferences.transport) &&
    preferences.transport !== 'suggest' &&
    preferences.transport !== template.defaultTransport;

  const overnight = isOvernightTrip(template.duration.preset, template.duration);
  const alreadyBooked = overnight && preferences.accommodation === 'already-booked';
  const unquotedFamilyRoom =
    overnight &&
    !alreadyBooked &&
    options.roomPreference === 'family-room' &&
    typeof options.confirmedFamilyRoomTotal !== 'number';
  const confirmedFamilyRoom =
    overnight &&
    !alreadyBooked &&
    options.roomPreference === 'family-room' &&
    typeof options.confirmedFamilyRoomTotal === 'number';

  const { extraDays, extraNights } = getSafeExtraDays(template, preferences);
  const hasExtraDays = extraDays > 0 || extraNights > 0;

  let removedTransportTotal = 0;
  let removedLodgingTotal = 0;

  for (const item of baseItems) {
    if (transportChanged && item.category === 'transport') {
      removedItems.push(item);
      removedTransportTotal += item.perPersonAmount ?? 0;
      continue;
    }
    if ((alreadyBooked || unquotedFamilyRoom || confirmedFamilyRoom) && item.category === 'lodging') {
      removedItems.push(item);
      removedLodgingTotal += item.perPersonAmount ?? 0;
      continue;
    }
    if (item.groupSharedAmount !== undefined && item.groupSharedAmount > 0 && !item.perPersonAmount) {
      groupSharedItems.push(item);
    } else {
      personalItems.push(item);
    }
  }

  // Handle transport change (e.g., BV03 motorbike -> car removes 50k fuel + 5k parking = 270k/person)
  if (transportChanged) {
    const fromLabel = formatTransportLabel(template.defaultTransport);
    const toLabel = formatTransportLabel(preferences.transport);
    adjustmentsApplied.push(
      `Đã tách bỏ khoản phương tiện mẫu (${removedTransportTotal.toLocaleString('vi-VN')}đ/người) do đổi từ ${fromLabel} sang ${toLabel}.`,
    );
    if (typeof options.confirmedTransportGroupCost === 'number' && options.confirmedTransportGroupCost >= 0) {
      groupSharedItems.push({
        category: 'transport',
        label: `Phương tiện mới đã xác nhận (${toLabel})`,
        groupSharedAmount: Math.round(options.confirmedTransportGroupCost),
        pendingConfirmation: false,
      });
    } else {
      pendingItems.push({
        category: 'transport',
        label: `Chi phí phương tiện mới (${toLabel})`,
        reason: 'Chưa có báo giá phương tiện thay thế cho nhóm; phần chi phí còn lại chưa phải tổng hoàn chỉnh.',
      });
    }
  }

  // Handle already-booked lodging (e.g., BV08 subtracts 350k lodging -> 1.000.000đ/person remaining)
  if (alreadyBooked) {
    adjustmentsApplied.push(
      `Đã trừ khoản lưu trú mẫu (${removedLodgingTotal.toLocaleString('vi-VN')}đ/người) vì khách đã đặt phòng; đây là khoản dự kiến còn cần chi.`,
    );
    if (!preferences.accommodationAddress || !preferences.accommodationAddress.trim()) {
      pendingItems.push({
        category: 'transport',
        label: 'Kiểm tra lại quãng đường theo địa chỉ chỗ ở đã đặt',
        reason: 'Chưa có địa chỉ nơi lưu trú đã đặt để rà soát tuyến di chuyển.',
      });
    }
  }

  // Handle family room switch (e.g., BV09)
  if (unquotedFamilyRoom) {
    adjustmentsApplied.push(
      `Đã tách bỏ chi phí phòng đôi mẫu (${removedLodgingTotal.toLocaleString('vi-VN')}đ/người) khi yêu cầu đổi sang phòng gia đình.`,
    );
    pendingItems.push({
      category: 'lodging',
      label: 'Phòng gia đình - Cần xác nhận sức chứa và báo giá',
      reason: 'Chưa có sức chứa và báo giá phòng gia đình xác thực; không tính là 0đ.',
    });
  } else if (confirmedFamilyRoom && typeof options.confirmedFamilyRoomTotal === 'number') {
    adjustmentsApplied.push(
      `Đã thay thế chi phí phòng đôi mẫu (${removedLodgingTotal.toLocaleString('vi-VN')}đ/người) bằng báo giá phòng gia đình đã xác nhận.`,
    );
    groupSharedItems.push({
      category: 'lodging',
      label: 'Phòng gia đình đã xác nhận',
      groupSharedAmount: Math.round(options.confirmedFamilyRoomTotal),
      pendingConfirmation: false,
    });
  }

  // Handle > 4 days extension using BV30 as base
  if (hasExtraDays) {
    if (typeof options.confirmedExtraDaysGroupCost === 'number' && options.confirmedExtraDaysGroupCost >= 0) {
      adjustmentsApplied.push(
        `Đã cộng chi phí xác nhận cho ${extraDays} ngày / ${extraNights} đêm bổ sung ngoài khung ${template.id}.`,
      );
      groupSharedItems.push({
        category: 'shared',
        label: `Chi phí phần mở rộng (${extraDays} ngày / ${extraNights} đêm)`,
        groupSharedAmount: Math.round(options.confirmedExtraDaysGroupCost),
        pendingConfirmation: false,
      });
    } else {
      adjustmentsApplied.push(
        `Sử dụng ${template.id} (${template.duration.days}N${template.duration.nights}Đ) làm khung tham khảo; chưa tự tính chi phí cho ${extraDays} ngày / ${extraNights} đêm bổ sung.`,
      );
      pendingItems.push({
        category: 'shared',
        label: `Chi phí ${extraDays} ngày / ${extraNights} đêm bổ sung`,
        reason: 'Chưa có báo giá cho các ngày thêm; không tự nội suy tổng chi phí.',
      });
    }
  }

  // Group size change notice
  if (groupSize > 0 && groupSize !== template.sampleGroupSize) {
    adjustmentsApplied.push(
      `Số người thay đổi từ nhóm mẫu ${template.sampleGroupSize} sang ${groupSize} người - cần xác nhận lại số xe, số phòng, phụ thu phòng lẻ và giá vé trẻ em.`,
    );
  }

  const personalGroupTotal = personalItems.reduce(
    (sum, item) => sum + (item.perPersonAmount ?? 0) * effectiveGroupSize,
    0,
  );
  const sharedGroupTotal = groupSharedItems.reduce(
    (sum, item) => sum + (item.groupSharedAmount ?? 0),
    0,
  );

  const knownGroupTotal = Math.round(personalGroupTotal + sharedGroupTotal);
  const knownPerPersonTotal =
    effectiveGroupSize > 0 ? Math.round(knownGroupTotal / effectiveGroupSize) : 0;

  const categoryTotalsPerPerson: Partial<Record<CostCategory, VndAmount>> = {};
  for (const item of personalItems) {
    const amount = item.perPersonAmount ?? 0;
    categoryTotalsPerPerson[item.category] = (categoryTotalsPerPerson[item.category] ?? 0) + amount;
  }
  for (const item of groupSharedItems) {
    const share = effectiveGroupSize > 0 ? Math.round((item.groupSharedAmount ?? 0) / effectiveGroupSize) : 0;
    categoryTotalsPerPerson[item.category] = (categoryTotalsPerPerson[item.category] ?? 0) + share;
  }

  const isCompleteTotal = pendingItems.length === 0;
  const usesExactSamplePricing =
    groupSize === template.sampleGroupSize &&
    !transportChanged &&
    !alreadyBooked &&
    !unquotedFamilyRoom &&
    !confirmedFamilyRoom &&
    !hasExtraDays &&
    isCompleteTotal;

  const roomPlan = alreadyBooked ? undefined : buildRoomPlan(template, effectiveGroupSize, options);

  return {
    currency: 'VND',
    groupSize: effectiveGroupSize,
    usesExactSamplePricing,
    isCompleteTotal,
    knownPerPersonTotal,
    knownGroupTotal,
    personalItems,
    groupSharedItems,
    removedItems,
    pendingItems,
    categoryTotalsPerPerson,
    roomPlan,
    adjustmentsApplied,
    estimateDisclaimer: JOURNEY_COST_DISCLAIMER,
  };
}

/** Converts a `JourneyCostEstimate` into the shared `TravelCost` contract for `Itinerary`. */
export function toTravelCostContract(estimate: JourneyCostEstimate): TravelCost {
  const combinedItems: TravelCostItem[] = [
    ...estimate.personalItems,
    ...estimate.groupSharedItems,
    ...estimate.pendingItems.map((pending) => ({
      category: pending.category,
      label: `${pending.label} (Cần xác nhận)`,
      pendingConfirmation: true,
    })),
  ];

  return {
    currency: 'VND',
    perPersonEstimated: estimate.knownPerPersonTotal,
    groupTotalEstimated: estimate.knownGroupTotal,
    groupSize: estimate.groupSize,
    items: combinedItems,
    hasPendingItems: !estimate.isCompleteTotal,
    estimateDisclaimer: estimate.estimateDisclaimer,
  };
}
