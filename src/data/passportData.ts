import { DESTINATION_BY_ID, STAMP_REGISTRY } from '../constants';
import type { DestinationId, StampId } from '../types';

export interface StampDetailInfo {
  stampId: StampId;
  destinationId: DestinationId;
  destinationName: string;
  stampName: string;
  illustrationLabel: string;
  demoCode: string;
  categoryLabel: 'Thiên nhiên & Cảnh quan' | 'Văn hóa & Di sản' | 'Trải nghiệm & Nghỉ dưỡng';
  shortDescription: string;
  qrProposalNote: string;
}

const STAMP_EDITORIAL_META: Record<
  StampId,
  {
    categoryLabel: StampDetailInfo['categoryLabel'];
    shortDescription: string;
  }
> = {
  P01: {
    categoryLabel: 'Thiên nhiên & Cảnh quan',
    shortDescription:
      'Khám phá những cung đường xuyên rừng, săn mây trên đỉnh núi Tản và đắm mình trong sắc vàng rực rỡ của mùa hoa dã quỳ giữa đại ngàn Ba Vì.',
  },
  P02: {
    categoryLabel: 'Thiên nhiên & Cảnh quan',
    shortDescription:
      'Men theo những dòng suối mát lành, khám phá vẻ đẹp hoang sơ của núi rừng và tận hưởng những phút giây thư giãn giữa thiên nhiên.',
  },
  P03: {
    categoryLabel: 'Trải nghiệm & Nghỉ dưỡng',
    shortDescription:
      'Tận hưởng một ngày tràn đầy năng lượng với các hoạt động vui chơi, giải trí và thư giãn giữa không gian thiên nhiên dưới chân núi Tản Viên.',
  },
  P04: {
    categoryLabel: 'Thiên nhiên & Cảnh quan',
    shortDescription:
      'Lạc bước vào không gian sơn thủy hữu tình với những tầng thác, dòng suối trong lành và thảm thực vật xanh mát trải dài dưới chân núi Tản Viên.',
  },
  P05: {
    categoryLabel: 'Văn hóa & Di sản',
    shortDescription:
      'Tìm về địa danh lịch sử gắn liền với Chủ tịch Hồ Chí Minh, nơi lưu giữ những dấu ấn về cuộc đời, sự nghiệp và những năm tháng hoạt động cách mạng của Người.',
  },
  P06: {
    categoryLabel: 'Văn hóa & Di sản',
    shortDescription:
      'Theo những bậc đá lên đỉnh núi thiêng, khám phá nơi thờ Đức Thánh Tản Viên và cảm nhận không gian tín ngưỡng giữa đại ngàn hùng vĩ.',
  },
  P07: {
    categoryLabel: 'Văn hóa & Di sản',
    shortDescription:
      'Ẩn mình giữa sườn núi Ba Vì, Đền Trung mang vẻ đẹp cổ kính, trầm mặc, lưu giữ những giá trị tín ngưỡng lâu đời của vùng đất xứ Đoài.',
  },
  P08: {
    categoryLabel: 'Văn hóa & Di sản',
    shortDescription:
      'Ghé thăm không gian văn hóa tâm linh dưới chân núi Tản, nơi những nghi lễ truyền thống và lễ hội đầu xuân tiếp nối câu chuyện về vị thần núi trong tâm thức người Việt.',
  },
  P09: {
    categoryLabel: 'Thiên nhiên & Cảnh quan',
    shortDescription:
      'Tìm về khoảng trời bình yên bên mặt hồ rộng lớn, nơi những hòn đảo xanh thấp thoáng giữa làn nước và bóng núi Ba Vì in trên mặt hồ.',
  },
  P10: {
    categoryLabel: 'Thiên nhiên & Cảnh quan',
    shortDescription:
      'Thả bước giữa những đồi chè xanh mướt, hít hà hương chè mới và cảm nhận vẻ đẹp thanh bình của miền quê dưới chân núi Tản.',
  },
  P11: {
    categoryLabel: 'Trải nghiệm & Nghỉ dưỡng',
    shortDescription:
      'Thử sức làm người nông dân tại các trang trại bò sữa, tìm hiểu hành trình từ đồng cỏ đến ly sữa và thưởng thức những sản phẩm đặc trưng của Ba Vì.',
  },
  P12: {
    categoryLabel: 'Văn hóa & Di sản',
    shortDescription:
      'Ghé bản Miền, gặp gỡ đồng bào Dao Quần Chẹt và khám phá những tri thức dân gian về cây thuốc Nam được trao truyền qua nhiều thế hệ.',
  },
};

const SHARED_QR_PROPOSAL_NOTE =
  'Điểm đặt mã QR đề xuất cho chương trình Dấu chân Ba Vì; cần đơn vị quản lý địa điểm xác nhận trước khi triển khai thực tế.';

export const STAMP_DETAILS_BY_ID: Readonly<Record<StampId, StampDetailInfo>> =
  STAMP_REGISTRY.reduce(
    (acc, stamp) => {
      const stampId = stamp.id as StampId;
      const destinationId = stamp.destinationId as DestinationId;
      const destination = DESTINATION_BY_ID[destinationId];
      const editorial = STAMP_EDITORIAL_META[stampId];

      acc[stampId] = {
        stampId,
        destinationId,
        destinationName: destination?.name ?? destinationId,
        stampName: stamp.name,
        illustrationLabel: stamp.illustrationLabel ?? '',
        demoCode: `BAVI-${stampId}`,
        categoryLabel: editorial.categoryLabel,
        shortDescription: editorial.shortDescription,
        qrProposalNote: SHARED_QR_PROPOSAL_NOTE,
      };
      return acc;
    },
    {} as Record<StampId, StampDetailInfo>,
  );

export function resolveStampIdFromDemoCode(rawCode: string): StampId | null {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) return null;

  const stripped = normalized.startsWith('BAVI-') ? normalized.slice(5) : normalized;
  if (stripped in STAMP_DETAILS_BY_ID) {
    return stripped as StampId;
  }
  return null;
}

export const FEEDBACK_HIGHLIGHT_OPTIONS: readonly string[] = [
  'Cảnh quan thiên nhiên',
  'Chất lượng dịch vụ',
  'Sự thân thiện của người dân',
  'Giá cả hợp lý',
  'Vệ sinh môi trường',
  'Giá trị văn hóa và lịch sử',
] as const;

export interface PassportProgramRule {
  id: string;
  articleNumber: number;
  title: string;
  points: readonly string[];
}

export const PASSPORT_PROGRAM_RULES: readonly PassportProgramRule[] = [
  {
    id: 'rule-1',
    articleNumber: 1,
    title: 'Điều 1. Đối tượng tham gia',
    points: [
      'Chương trình dành cho du khách trong nước và quốc tế có nhu cầu tìm hiểu, khám phá và trải nghiệm du lịch Ba Vì.',
      'Người dùng có thể tham gia các trò chơi trực tuyến miễn phí. Để lưu thành tích, tích lũy Xu xanh, sở hữu hộ chiếu điện tử và đổi thưởng, người tham gia cần tạo hồ sơ hộ chiếu trên website (hiện chạy ở chế độ mô phỏng LocalStorage).',
    ],
  },
  {
    id: 'rule-2',
    articleNumber: 2,
    title: 'Điều 2. Thời gian và phạm vi áp dụng',
    points: [
      'Chương trình được triển khai theo từng đợt do Ban tổ chức công bố trên website Du lịch Ba Vì.',
      'Các hoạt động tích điểm được thực hiện thông qua Website Du lịch Ba Vì, hệ thống điểm check-in có mã QR của chương trình, và các cơ sở du lịch, đơn vị đối tác tham gia chương trình.',
      'Thời gian bắt đầu, kết thúc và danh sách đối tác áp dụng thực tế sẽ được cập nhật khi chương trình chính thức vận hành.',
    ],
  },
  {
    id: 'rule-3',
    articleNumber: 3,
    title: 'Điều 3. Quy định tích lũy Xu xanh',
    points: [
      'Mỗi người dùng sở hữu một tài khoản và một hộ chiếu điện tử.',
      'Xu xanh được ghi nhận khi người dùng hoàn thành các nhiệm vụ hợp lệ.',
      'Mỗi trò chơi chỉ được nhận thưởng tối đa bằng mức thưởng cao nhất của trò đó trong một đợt; khi chơi lại đạt thành tích cao hơn, hệ thống chỉ cộng phần Xu chênh lệch.',
      'Mỗi địa điểm chỉ được nhận Xu từ lần check-in hợp lệ đầu tiên trong một đợt (+30 Xu). Hoạt động lưu ảnh (+5 Xu) và gửi phản hồi (+5 Xu) là tự nguyện.',
      'Xu xanh không được quy đổi thành tiền mặt hoặc chuyển nhượng cho tài khoản khác; người dùng không cần đăng nhập hằng ngày để duy trì thành tích.',
    ],
  },
  {
    id: 'rule-4',
    articleNumber: 4,
    title: 'Điều 4. Quy định sử dụng hộ chiếu điện tử',
    points: [
      'Hộ chiếu Ba Vì là sản phẩm trải nghiệm du lịch điện tử, không có giá trị thay thế giấy tờ tùy thân.',
      'Người dùng cần quét mã QR hợp lệ tại điểm đến (hoặc nhập mã mô phỏng trong bản demo) để nhận dấu mộc; mỗi địa điểm tương ứng với một dấu mộc trong bộ sưu tập.',
      'Dấu mộc được lưu trong tài khoản kể cả khi người dùng đã sử dụng Xu để đổi thưởng.',
      'Hình ảnh và nhật ký cá nhân chỉ được công khai khi người dùng chủ động lựa chọn chia sẻ; người dùng có quyền chỉnh sửa hoặc xóa hình ảnh và nội dung kỷ niệm của mình.',
    ],
  },
  {
    id: 'rule-5',
    articleNumber: 5,
    title: 'Điều 5. Quy định tham gia Hái lộc Ba Vì',
    points: [
      'Mỗi lượt hái lộc được mở khóa khi người dùng hoàn thành nhiệm vụ tương ứng.',
      'Mỗi lượt chỉ được sử dụng một lần; mỗi lượt hợp lệ nhận 10 Xu xanh và một lời chúc điện tử (tối đa 25 lượt/ngày; mốc 20 lượt trong ngày thưởng thêm +250 Xu).',
      'Lượt hái lộc không được mua bán hoặc chuyển nhượng.',
    ],
  },
  {
    id: 'rule-6',
    articleNumber: 6,
    title: 'Điều 6. Điều kiện đổi thưởng',
    points: [
      'Người dùng cần có đủ số Xu xanh và số dấu mộc theo yêu cầu của từng phần thưởng.',
      'Phần thưởng chỉ được đổi khi còn số lượng; mỗi tài khoản được đổi tối đa một voucher cùng loại trong một đợt, trừ khi có thông báo khác.',
      'Xu xanh được trừ sau khi hệ thống phát hành voucher thành công; nếu giao dịch gặp lỗi và voucher không được phát hành, hệ thống phải giữ nguyên số Xu của người dùng.',
    ],
  },
  {
    id: 'rule-7',
    articleNumber: 7,
    title: 'Điều 7. Điều kiện sử dụng voucher',
    points: [
      'Voucher có hiệu lực trong 30 ngày kể từ ngày đổi thành công, trừ trường hợp có quy định riêng.',
      'Mỗi voucher chỉ được sử dụng một lần tại các cơ sở đối tác áp dụng; mỗi hóa đơn áp dụng tối đa một voucher và không quy đổi thành tiền mặt.',
      'Người dùng cần xuất trình mã voucher hoặc mã QR trước khi thanh toán; voucher hết hạn tự động chuyển sang trạng thái không còn hiệu lực.',
    ],
  },
  {
    id: 'rule-8',
    articleNumber: 8,
    title: 'Điều 8. Quy định về hành vi gian lận',
    points: [
      'Ban tổ chức có quyền kiểm tra, tạm ngừng tích điểm hoặc thu hồi phần thưởng liên quan đến hành vi tạo nhiều tài khoản để nhận thưởng trùng lặp, sử dụng mã QR không hợp lệ, can thiệp hệ thống tính điểm, dùng công cụ tự động, gửi nội dung giả mạo/spam hoặc sử dụng trái phép voucher của người khác.',
    ],
  },
  {
    id: 'rule-9',
    articleNumber: 9,
    title: 'Điều 9. Hỗ trợ và giải đáp',
    points: [
      'Trong trường hợp gặp khó khăn khi tham gia trò chơi, tích Xu, quét mã hoặc sử dụng voucher, người dùng có thể gửi yêu cầu tại mục Hỗ trợ trên website Du lịch Ba Vì (bản hiện tại lưu mô phỏng cục bộ trên trình duyệt).',
    ],
  },
] as const;
