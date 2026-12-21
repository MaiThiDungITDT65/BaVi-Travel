import { create } from 'zustand';
import {
  estimateJourneyCost,
  toTravelCostContract,
  validateConsultationDraftInput,
  type ConsultationFormInput,
  type ConsultationValidationError,
  type JourneyCostEstimateOptions,
} from '../features/journey/engine';
import {
  readStorageSafe,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  writeStorageSafe,
  type StorageErrorCode,
} from '../services/storage';
import type {
  Itinerary,
  ItineraryTemplate,
  JourneyConsultationDraft,
  SavedJourney,
  TravelPreferences,
} from '../types';

export interface StoredSavedJourney extends SavedJourney {
  costOptions?: JourneyCostEstimateOptions;
}

export interface JourneysStoragePayload {
  savedJourneys: StoredSavedJourney[];
  consultationDrafts: JourneyConsultationDraft[];
}

export interface SaveJourneyInput {
  template: ItineraryTemplate;
  preferences: TravelPreferences;
  costOptions?: JourneyCostEstimateOptions;
  name?: string;
  note?: string;
}

export interface SavedJourneyMutationResult {
  ok: boolean;
  journey?: StoredSavedJourney;
  error?: StorageErrorCode;
}

export interface ConsultationSubmitResult {
  ok: boolean;
  draft?: JourneyConsultationDraft;
  validationErrors?: ConsultationValidationError[];
  storageError?: StorageErrorCode;
}

export interface SavedJourneysState {
  savedJourneys: StoredSavedJourney[];
  consultationDrafts: JourneyConsultationDraft[];
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => JourneysStoragePayload;
  saveJourney: (input: SaveJourneyInput) => SavedJourneyMutationResult;
  removeJourney: (id: string) => SavedJourneyMutationResult;
  getSavedJourney: (id: string) => StoredSavedJourney | undefined;
  submitConsultationDraft: (
    input: ConsultationFormInput & { templateId?: ItineraryTemplate['id'] },
  ) => ConsultationSubmitResult;
  clearStorageError: () => void;
}

const EMPTY_PAYLOAD: JourneysStoragePayload = {
  savedJourneys: [],
  consultationDrafts: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidSavedJourney(value: unknown): value is StoredSavedJourney {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.name === 'string' &&
    typeof value.savedAt === 'string' &&
    isRecord(value.preferences) &&
    isRecord(value.itinerary)
  );
}

function isValidConsultationDraft(value: unknown): value is JourneyConsultationDraft {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.contactName === 'string' &&
    typeof value.phoneOrEmailDemo === 'string' &&
    typeof value.groupSize === 'number' &&
    value.isSimulation === true &&
    typeof value.createdAt === 'string'
  );
}

function isValidJourneysPayload(value: unknown): value is JourneysStoragePayload {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.savedJourneys) &&
    value.savedJourneys.every(isValidSavedJourney) &&
    Array.isArray(value.consultationDrafts) &&
    value.consultationDrafts.every(isValidConsultationDraft)
  );
}

/** Legacy v0 migration: accepts raw `SavedJourney[]` arrays saved before envelope v1. */
function migrateV0ToV1(previous: unknown): JourneysStoragePayload {
  if (Array.isArray(previous)) {
    return {
      savedJourneys: previous.filter(isValidSavedJourney),
      consultationDrafts: [],
    };
  }
  if (isRecord(previous) && Array.isArray(previous.savedJourneys)) {
    return {
      savedJourneys: previous.savedJourneys.filter(isValidSavedJourney),
      consultationDrafts: Array.isArray(previous.consultationDrafts)
        ? previous.consultationDrafts.filter(isValidConsultationDraft)
        : [],
    };
  }
  throw new Error('Unsupported legacy journeys payload');
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

function buildSnapshotItinerary(
  template: ItineraryTemplate,
  preferences: TravelPreferences,
  costOptions?: JourneyCostEstimateOptions,
): Itinerary {
  const estimate = estimateJourneyCost(template, preferences, costOptions);
  return {
    id: `itinerary-${template.id.toLowerCase()}`,
    templateId: template.id,
    name: template.title,
    duration: template.duration.preset,
    durationSpec: template.duration,
    stops: template.days.flatMap((day) => day.stops),
    days: template.days,
    cost: toTravelCostContract(estimate),
    segments: template.segments,
    notes: template.notes,
    weatherFallback: template.weatherFallback,
  };
}

export const useSavedJourneysStore = create<SavedJourneysState>((set, get) => ({
  savedJourneys: [],
  consultationDrafts: [],
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    const read = readStorageSafe<JourneysStoragePayload>(STORAGE_KEYS.journeys, {
      fallback: EMPTY_PAYLOAD,
      validate: isValidJourneysPayload,
      targetVersion: STORAGE_SCHEMA_VERSION,
      migrations: { 1: migrateV0ToV1 },
    });

    const payload = read.value;
    set({
      savedJourneys: payload.savedJourneys,
      consultationDrafts: payload.consultationDrafts,
      hydrated: true,
      lastStorageError: read.ok ? null : (read.error ?? null),
    });
    return payload;
  },

  saveJourney: ({ template, preferences, costOptions, name, note }) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    const { savedJourneys, consultationDrafts } = get();
    const record: StoredSavedJourney = {
      id: generateId('journey'),
      templateId: template.id,
      name: name?.trim() || `${template.id} - ${template.title}`,
      preferences: { ...preferences },
      costOptions: costOptions ? { ...costOptions } : undefined,
      itinerary: buildSnapshotItinerary(template, preferences, costOptions),
      savedAt: new Date().toISOString(),
      note: note?.trim() || undefined,
    };

    const nextSaved = [record, ...savedJourneys];
    const write = writeStorageSafe<JourneysStoragePayload>(STORAGE_KEYS.journeys, {
      savedJourneys: nextSaved,
      consultationDrafts,
    });

    if (!write.ok) {
      set({ lastStorageError: write.error ?? 'write-failed' });
      return { ok: false, error: write.error ?? 'write-failed' };
    }

    set({ savedJourneys: nextSaved, hydrated: true, lastStorageError: null });
    return { ok: true, journey: record };
  },

  removeJourney: (id) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    const { savedJourneys, consultationDrafts } = get();
    const target = savedJourneys.find((item) => item.id === id);
    if (!target) {
      return { ok: true };
    }
    const nextSaved = savedJourneys.filter((item) => item.id !== id);
    const write = writeStorageSafe<JourneysStoragePayload>(STORAGE_KEYS.journeys, {
      savedJourneys: nextSaved,
      consultationDrafts,
    });

    if (!write.ok) {
      set({ lastStorageError: write.error ?? 'write-failed' });
      return { ok: false, error: write.error ?? 'write-failed' };
    }

    set({ savedJourneys: nextSaved, hydrated: true, lastStorageError: null });
    return { ok: true, journey: target };
  },

  getSavedJourney: (id) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    return get().savedJourneys.find((item) => item.id === id);
  },

  submitConsultationDraft: (input) => {
    if (!get().hydrated) {
      get().hydrate();
    }
    const validation = validateConsultationDraftInput(input);
    if (!validation.valid) {
      return { ok: false, validationErrors: validation.errors };
    }

    const { savedJourneys, consultationDrafts } = get();
    const draft: JourneyConsultationDraft = {
      id: generateId('consult-demo'),
      templateId: input.templateId,
      contactName: input.contactName.trim(),
      phoneOrEmailDemo: input.phoneOrEmailDemo.trim(),
      preferredDate: input.preferredDate?.trim() || undefined,
      groupSize: input.groupSize,
      note: input.note?.trim() || undefined,
      createdAt: new Date().toISOString(),
      isSimulation: true,
    };

    const nextDrafts = [draft, ...consultationDrafts];
    const write = writeStorageSafe<JourneysStoragePayload>(STORAGE_KEYS.journeys, {
      savedJourneys,
      consultationDrafts: nextDrafts,
    });

    if (!write.ok) {
      set({ lastStorageError: write.error ?? 'write-failed' });
      return { ok: false, storageError: write.error ?? 'write-failed' };
    }

    set({ consultationDrafts: nextDrafts, hydrated: true, lastStorageError: null });
    return { ok: true, draft };
  },

  clearStorageError: () => set({ lastStorageError: null }),
}));
