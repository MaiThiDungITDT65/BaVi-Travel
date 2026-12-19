import { CANONICAL_ITINERARY_IDS } from '../constants';
import type {
  CanonicalItineraryTemplateId,
  ItineraryTemplate,
  TripDurationPreset,
  VndAmount,
} from '../types';

/**
 * Complete 30 sample itinerary templates (BV01–BV30) structured from the approved
 * client Journey specification. All prices, times, and routes are sample/estimated
 * placeholders pending live partner, ticket-price, opening-hour, and GPS verification.
 */
export const ITINERARY_TEMPLATES: readonly ItineraryTemplate[] = [
  {
    "id": "BV01",
    "slug": "bv01-buoi-som-ben-den-ha",
    "coverSlotId": "destination.D12",
    "title": "Buổi sớm bên Đền Hạ",
    "tagline": "Lắng nghe câu chuyện miền đất thiêng.",
    "summary": "Dành một buổi sáng tìm về miền đất gắn liền với truyền thuyết Sơn Tinh – Thủy Tinh, khám phá những giá trị văn hóa tín ngưỡng lâu đời và tận hưởng khoảng thời gian bình yên dưới chân núi Tản Viên.",
    "duration": {
      "preset": "half-day",
      "days": 1,
      "nights": 0,
      "halfDaySession": "morning"
    },
    "budgetTier": "under-300k",
    "sampleGroupSize": 1,
    "samplePerPersonCost": 150000,
    "sampleGroupTotalCost": 150000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn nhẹ và nước uống",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "couple",
      "family"
    ],
    "interests": [
      "heritage",
      "photography"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "bavi-area",
    "destinationIds": [
      "D12"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Buổi sớm bên Đền Hạ",
        "stops": [
          {
            "start": "08:00",
            "end": "08:30",
            "label": "Khởi hành từ nơi lưu trú tại Ba Vì, di chuyển đến Đền Hạ",
            "destinationId": "D12",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:00",
            "label": "Tham quan không gian kiến trúc và dâng hương tại đền",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:30",
            "label": "Tìm hiểu truyền thuyết Sơn Tinh – Thủy Tinh và tín ngưỡng thờ Tản Viên Sơn Thánh",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "10:30",
            "label": "Nghỉ chân, thưởng trà và khám phá cảnh quan xung quanh",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "11:00",
            "label": "Trở về điểm xuất phát, kết thúc hành trình",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D12",
        "label": "Khởi hành từ nơi lưu trú tại Ba Vì, di chuyển đến Đền Hạ",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Lựa chọn trang phục lịch sự, giữ gìn sự trang nghiêm tại di tích và tuân thủ quy định chụp ảnh. Chi phí chưa bao gồm chặng di chuyển từ nội thành Hà Nội và các khoản thu tại di tích nếu có."
    ],
    "weatherFallback": "Nếu trời mưa, rút ngắn thời gian tham quan ngoài trời và chuyển sang nghỉ chân tại quán trà gần địa điểm.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "halfDaySession": "morning"
  },
  {
    "id": "BV02",
    "slug": "bv02-tu-bup-che-den-chen-tra",
    "coverSlotId": "destination.D13",
    "title": "Từ búp chè đến chén trà",
    "tagline": "Một buổi chiều giữa những triền xanh.",
    "summary": "Tạm rời xa nhịp sống hối hả để tìm về những đồi chè xanh mướt tại Ba Trại. Theo chân người nông dân, khám phá hành trình từ những búp chè non trên triền đồi đến chén trà thơm dịu và cảm nhận nhịp sống bình dị của miền quê Ba Vì.",
    "duration": {
      "preset": "half-day",
      "days": 1,
      "nights": 0,
      "halfDaySession": "afternoon"
    },
    "budgetTier": "under-300k",
    "sampleGroupSize": 2,
    "samplePerPersonCost": 230000,
    "sampleGroupTotalCost": 460000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn nhẹ và thưởng trà",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm tại cơ sở chè",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 20000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "couple",
      "friends"
    ],
    "interests": [
      "nature",
      "cuisine",
      "photography",
      "agriculture-community"
    ],
    "styles": [
      "relaxed",
      "deep-dive"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "bavi-area",
    "destinationIds": [
      "D13",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Từ búp chè đến chén trà",
        "stops": [
          {
            "start": "13:30",
            "end": "14:00",
            "label": "Di chuyển đến cơ sở sản xuất chè tại Ba Trại đã đặt lịch",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:45",
            "label": "Tham quan đồi chè, chụp ảnh và tìm hiểu đặc điểm của cây chè",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "14:45",
            "end": "15:00",
            "label": "Trải nghiệm lựa chọn, thu hái búp chè nếu cơ sở cho phép",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "16:00",
            "label": "Tìm hiểu quy trình chế biến và thưởng thức trà cùng bánh sữa Ba Vì",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "16:30",
            "label": "Tham quan khu vực giới thiệu sản phẩm, lựa chọn đặc sản làm quà",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "16:30",
            "end": "17:00",
            "label": "Trở về điểm xuất phát",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D13",
        "label": "Di chuyển đến cơ sở sản xuất chè tại Ba Trại đã đặt lịch",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D19",
        "label": "Tìm hiểu quy trình chế biến và thưởng thức trà cùng bánh sữa Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D13",
        "fromLabel": "Di chuyển đến cơ sở sản xuất chè tại Ba Trại đã đặt lịch",
        "toDestinationId": "D19",
        "toLabel": "Tìm hiểu quy trình chế biến và thưởng thức trà cùng bánh sữa Ba Vì",
        "isEstimate": true
      }
    ],
    "notes": [
      "Liên hệ trước với cơ sở sản xuất để xác nhận lịch đón khách, hoạt động hái chè và chi phí trải nghiệm. Không tự ý đi vào khu vực canh tác."
    ],
    "weatherFallback": "Nếu thời tiết không thuận lợi, chuyển sang hoạt động tìm hiểu quy trình chế biến và thưởng trà trong nhà.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "halfDaySession": "afternoon"
  },
  {
    "id": "BV03",
    "slug": "bv03-mot-ngay-giua-sac-xanh-ba-vi",
    "coverSlotId": "destination.D01",
    "title": "Một ngày giữa sắc xanh Ba Vì",
    "tagline": "Rời phố thị – Chạm thiên nhiên – Lưu giữ thanh xuân.",
    "summary": "Một ngày rời xa phố thị, cùng bạn bè khám phá những cung đường xuyên rừng, lưu giữ khoảnh khắc tại nhà thờ cổ và tận hưởng buổi chiều giữa những đồi chè xanh mướt. Hành trình dành cho những tâm hồn yêu thiên nhiên và mong muốn tìm kiếm những trải nghiệm mới với chi phí hợp lý.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 325000,
    "sampleGroupTotalCost": 1300000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xăng xe khứ hồi",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn sáng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan Vườn quốc gia",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn trưa",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm đồi chè",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "transport",
        "label": "Gửi xe",
        "perPersonAmount": 5000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Nước uống và dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple",
      "friends"
    ],
    "interests": [
      "nature",
      "cuisine",
      "photography"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D02",
      "D04",
      "D19",
      "D13"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Một ngày giữa sắc xanh Ba Vì",
        "stops": [
          {
            "start": "06:30",
            "end": "08:30",
            "label": "Khởi hành từ Hà Nội, ăn sáng và di chuyển đến Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "10:00",
            "label": "Tham quan rừng thông cốt 400 m, dạo bộ và chụp ảnh",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Khám phá nhà thờ cổ và những dấu tích kiến trúc Pháp nếu khu vực mở cửa",
            "destinationId": "D04",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa, thưởng thức đặc sản và nghỉ ngơi",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "14:30",
            "label": "Di chuyển đến vùng chè Ba Trại",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "16:00",
            "label": "Tham quan đồi chè, chụp ảnh và thưởng trà theo lịch hẹn",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "16:30",
            "label": "Ghé mua bánh sữa, sữa chua và đặc sản địa phương",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "16:30",
            "end": "18:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Khởi hành từ Hà Nội, ăn sáng và di chuyển đến Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D02",
        "label": "Tham quan rừng thông cốt 400 m, dạo bộ và chụp ảnh",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 3,
        "destinationId": "D04",
        "label": "Khám phá nhà thờ cổ và những dấu tích kiến trúc Pháp nếu khu vực mở cửa",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 4,
        "destinationId": "D19",
        "label": "Ăn trưa, thưởng thức đặc sản và nghỉ ngơi",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D13",
        "label": "Di chuyển đến vùng chè Ba Trại",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Khởi hành từ Hà Nội, ăn sáng và di chuyển đến Vườn quốc gia Ba Vì",
        "toDestinationId": "D02",
        "toLabel": "Tham quan rừng thông cốt 400 m, dạo bộ và chụp ảnh",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D02",
        "fromLabel": "Tham quan rừng thông cốt 400 m, dạo bộ và chụp ảnh",
        "toDestinationId": "D04",
        "toLabel": "Khám phá nhà thờ cổ và những dấu tích kiến trúc Pháp nếu khu vực mở cửa",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D04",
        "fromLabel": "Khám phá nhà thờ cổ và những dấu tích kiến trúc Pháp nếu khu vực mở cửa",
        "toDestinationId": "D19",
        "toLabel": "Ăn trưa, thưởng thức đặc sản và nghỉ ngơi",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D19",
        "fromLabel": "Ăn trưa, thưởng thức đặc sản và nghỉ ngơi",
        "toDestinationId": "D13",
        "toLabel": "Di chuyển đến vùng chè Ba Trại",
        "isEstimate": true
      }
    ],
    "notes": [
      "Mang theo giày thể thao, áo khoác mỏng và giấy tờ chứng minh đối tượng ưu tiên nếu có. Kiểm tra tình trạng phương tiện trước khi lên núi."
    ],
    "weatherFallback": "Nếu khu vực nhà thờ cổ hạn chế tham quan, kéo dài thời gian tại rừng thông. Nếu cơ sở chè không đón khách, thay bằng hoạt động thưởng thức đặc sản địa phương và điều chỉnh chi phí.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV04",
    "slug": "bv04-ngay-di-rung-cua-nhom-me-van-dong",
    "coverSlotId": "destination.D01",
    "title": "Ngày đi rừng của nhóm mê vận động",
    "tagline": "Theo bước chân xanh, tìm về đại ngàn.",
    "summary": "Nếu bạn yêu thích cảm giác được vận động giữa thiên nhiên, hãy dành trọn một ngày khám phá những con đường mòn dưới tán rừng Ba Vì, tận hưởng bầu không khí trong lành và cùng bạn bè tổ chức một buổi dã ngoại giữa đại ngàn.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "under-300k",
    "sampleGroupSize": 2,
    "samplePerPersonCost": 265000,
    "sampleGroupTotalCost": 530000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 90000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Đồ ăn và nước uống",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      },
      {
        "category": "transport",
        "label": "Gửi xe",
        "perPersonAmount": 5000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "friends"
    ],
    "interests": [
      "nature",
      "photography",
      "outdoor-picnic"
    ],
    "styles": [
      "active",
      "deep-dive"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D02"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ngày đi rừng của nhóm mê vận động",
        "stops": [
          {
            "start": "06:00",
            "end": "08:00",
            "label": "Khởi hành từ Hà Nội, chuẩn bị đồ ăn và nước uống",
            "needsConfirmation": true
          },
          {
            "start": "08:00",
            "end": "08:30",
            "label": "Đến Vườn quốc gia Ba Vì, tìm hiểu các tuyến đi bộ đang mở cửa",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "11:30",
            "label": "Đi bộ khám phá đường mòn theo hướng dẫn, quan sát hệ sinh thái và chụp ảnh",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Picnic, ăn trưa tại khu vực được phép",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:30",
            "label": "Tham quan rừng thông, nghỉ ngơi và tham gia các hoạt động ngoài trời nhẹ nhàng",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "14:30",
            "end": "15:00",
            "label": "Thu dọn đồ đạc và vệ sinh khu vực dã ngoại",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Đến Vườn quốc gia Ba Vì, tìm hiểu các tuyến đi bộ đang mở cửa",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D02",
        "label": "Tham quan rừng thông, nghỉ ngơi và tham gia các hoạt động ngoài trời nhẹ nhàng",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Đến Vườn quốc gia Ba Vì, tìm hiểu các tuyến đi bộ đang mở cửa",
        "toDestinationId": "D02",
        "toLabel": "Tham quan rừng thông, nghỉ ngơi và tham gia các hoạt động ngoài trời nhẹ nhàng",
        "isEstimate": true
      }
    ],
    "notes": [
      "Hành trình dành cho người có khả năng vận động tốt. Chi phí chưa bao gồm hướng dẫn viên, thuê lều hoặc phí sử dụng khu dã ngoại nếu phát sinh."
    ],
    "weatherFallback": "Nếu có cảnh báo mưa lớn hoặc đường rừng không bảo đảm điều kiện tham quan, hoãn hoạt động trekking và lựa chọn trải nghiệm trong nhà hoặc đổi ngày.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV05",
    "slug": "bv05-ca-nha-vui-choi-tai-ao-vua",
    "coverSlotId": "destination.D07",
    "title": "Cả nhà vui chơi tại Ao Vua",
    "tagline": "Thêm trải nghiệm, thêm gắn kết.",
    "summary": "Dành một ngày cuối tuần thật trọn vẹn bên gia đình tại khu du lịch Ao Vua. Từ những hoạt động vui chơi dành cho trẻ nhỏ đến những khoảng thời gian thư giãn giữa thiên nhiên, mỗi thành viên đều có thể tìm thấy niềm vui theo cách riêng của mình.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "500k-1m",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 530000,
    "sampleGroupTotalCost": 2120000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và dịch vụ vui chơi",
        "perPersonAmount": 220000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 140000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Chi phí dịch vụ chung",
        "perPersonAmount": 10000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family",
      "friends"
    ],
    "interests": [
      "nature",
      "cuisine",
      "recreation-education"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D07"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Cả nhà vui chơi tại Ao Vua",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Khởi hành từ Hà Nội, ăn sáng trên đường",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:30",
            "label": "Đến khu du lịch Ao Vua, mua vé và tìm hiểu sơ đồ khu vui chơi",
            "destinationId": "D07",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "11:30",
            "label": "Tham gia các trò chơi phù hợp với độ tuổi của trẻ",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa tại nhà hàng và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "14:30",
            "label": "Tham quan cảnh quan thiên nhiên, khu vực hồ và thác nước theo chỉ dẫn",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "15:30",
            "label": "Vui chơi tự chọn, chụp ảnh gia đình",
            "needsConfirmation": true
          },
          {
            "start": "15:30",
            "end": "17:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D07",
        "label": "Đến khu du lịch Ao Vua, mua vé và tìm hiểu sơ đồ khu vui chơi",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Mẫu dự toán tạm tính cùng một mức chi cho các thành viên. Cần xác nhận giá vé theo chiều cao, độ tuổi và các trò chơi có thu phí riêng."
    ],
    "weatherFallback": "Nếu các hoạt động ngoài trời tạm dừng, ưu tiên dịch vụ có mái che hoặc thay đổi ngày tham quan.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV06",
    "slug": "bv06-lop-hoc-lich-su-o-da-chong",
    "coverSlotId": "destination.D09",
    "title": "Lớp học lịch sử ở Đá Chông",
    "tagline": "Đi để hiểu, trải nghiệm để trưởng thành.",
    "summary": "Đưa những bài học lịch sử ra khỏi trang sách bằng hành trình tìm về Khu di tích K9 – Đá Chông. Thông qua hoạt động tham quan, lắng nghe thuyết minh và làm việc nhóm, học sinh có cơ hội tìm hiểu sâu hơn về lịch sử dân tộc và cuộc đời Chủ tịch Hồ Chí Minh.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 30,
    "samplePerPersonCost": 310000,
    "sampleGroupTotalCost": 9300000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đưa đón",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Học liệu và hoạt động giáo dục",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Chi phí tổ chức",
        "perPersonAmount": 20000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "school"
    ],
    "interests": [
      "nature",
      "heritage",
      "recreation-education"
    ],
    "styles": [
      "deep-dive"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D09"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Lớp học lịch sử ở Đá Chông",
        "stops": [
          {
            "start": "06:30",
            "end": "07:00",
            "label": "Tập trung tại trường, điểm danh và phổ biến nội quy",
            "needsConfirmation": true
          },
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Di chuyển đến Khu di tích K9 – Đá Chông",
            "destinationId": "D09",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan di tích theo lịch đã đăng ký, lắng nghe thuyết minh và thực hiện nhiệm vụ học tập",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "13:00",
            "label": "Di chuyển đến địa điểm ăn trưa bên ngoài khu di tích và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Hoạt động nhóm, xây dựng bản tin hoặc bài thuyết trình ngắn về những kiến thức đã tiếp nhận",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:30",
            "label": "Tổng kết, trao thưởng và điểm danh",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "17:00",
            "label": "Trở về trường",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D09",
        "label": "Di chuyển đến Khu di tích K9 – Đá Chông",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Xác nhận trước thủ tục đăng ký đoàn, thời gian tiếp đón, giấy tờ cần thiết và quy định ghi hình. Khoản chi phí học liệu không phải giá vé tham quan K9."
    ],
    "weatherFallback": "Nếu chưa được xác nhận lịch tiếp đón, chuyển sang hoạt động giáo dục lịch sử tại trường và dời chuyến tham quan.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Thủ tục đăng ký và lịch tiếp nhận đoàn tại K9 – Đá Chông"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV07",
    "slug": "bv07-mot-ngay-cung-nguoi-lam-nghe",
    "coverSlotId": "destination.D14",
    "title": "Một ngày cùng người làm nghề",
    "tagline": "Chạm vào đời sống bản địa.",
    "summary": "Từ khu vườn dược liệu của người Dao tại bản Miền đến những đồi chè xanh mướt ở Ba Trại, hành trình đưa bạn đến gần hơn với những con người đang ngày ngày gìn giữ tri thức, nghề truyền thống và bản sắc văn hóa của vùng đất Ba Vì.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 500000,
    "sampleGroupTotalCost": 2000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đưa đón",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Trải nghiệm văn hóa tại bản Miền",
        "perPersonAmount": 90000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm nghề chè",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple",
      "family",
      "friends"
    ],
    "interests": [
      "heritage",
      "cuisine",
      "agriculture-community"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "rental-car",
    "allowedTransports": [
      "rental-car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D14",
      "D01",
      "D13"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Một ngày cùng người làm nghề",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Khởi hành từ Hà Nội đến bản Miền",
            "destinationId": "D14",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:30",
            "label": "Gặp gỡ người dân địa phương, nghe giới thiệu về văn hóa người Dao Quần Chẹt",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "11:00",
            "label": "Tham quan vườn dược liệu và tìm hiểu nghề thuốc Nam truyền thống",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "12:30",
            "label": "Thưởng thức bữa trưa địa phương theo lịch đặt trước",
            "needsConfirmation": true
          },
          {
            "start": "12:30",
            "end": "13:30",
            "label": "Nghỉ ngơi và di chuyển đến Ba Trại",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "15:00",
            "label": "Tham quan đồi chè, tìm hiểu quy trình sản xuất chè",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "15:30",
            "label": "Thưởng trà và mua sản phẩm địa phương",
            "needsConfirmation": true
          },
          {
            "start": "15:30",
            "end": "18:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D14",
        "label": "Khởi hành từ Hà Nội đến bản Miền",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D01",
        "label": "Tham quan vườn dược liệu và tìm hiểu nghề thuốc Nam truyền thống",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D13",
        "label": "Nghỉ ngơi và di chuyển đến Ba Trại",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D14",
        "fromLabel": "Khởi hành từ Hà Nội đến bản Miền",
        "toDestinationId": "D01",
        "toLabel": "Tham quan vườn dược liệu và tìm hiểu nghề thuốc Nam truyền thống",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D01",
        "fromLabel": "Tham quan vườn dược liệu và tìm hiểu nghề thuốc Nam truyền thống",
        "toDestinationId": "D13",
        "toLabel": "Nghỉ ngơi và di chuyển đến Ba Trại",
        "isEstimate": true
      }
    ],
    "notes": [
      "Cần liên hệ trước với cả hai cơ sở đón khách. Tôn trọng không gian sinh hoạt của người dân, xin phép trước khi chụp ảnh và không tự ý sử dụng cây thuốc."
    ],
    "weatherFallback": "Nếu chỉ một địa điểm xác nhận đón khách, kéo dài thời gian trải nghiệm tại địa điểm đó và điều chỉnh lại chi phí.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại",
      "Đầu mối đón khách cộng đồng và sức chứa tại Bản Miền"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV08",
    "slug": "bv08-cuoi-tuan-ben-suoi-va-vuon-nha",
    "coverSlotId": "destination.D05",
    "title": "Cuối tuần bên suối và vườn nhà",
    "tagline": "Dành cho nhau một khoảng trời riêng.",
    "summary": "Một cuối tuần rời xa thành phố, thức giấc giữa tiếng chim và tận hưởng khoảng thời gian riêng bên những người thân yêu. Hành trình kết hợp vẻ đẹp của thác suối, không gian nghỉ dưỡng gần gũi thiên nhiên và những trải nghiệm nhẹ nhàng giữa vùng chè Ba Vì.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 2,
    "samplePerPersonCost": 1350000,
    "sampleGroupTotalCost": 2700000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan và trải nghiệm",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Chi phí dịch vụ chung",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple",
      "friends"
    ],
    "interests": [
      "nature",
      "photography",
      "resort-wellness"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D05",
      "D20",
      "D13",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Tìm về thiên nhiên",
        "stops": [
          {
            "start": "07:30",
            "end": "10:00",
            "label": "Khởi hành từ Hà Nội đến Thiên Sơn – Suối Ngà",
            "destinationId": "D05",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "12:00",
            "label": "Tham quan cảnh quan thiên nhiên, ngắm thác nước và chụp ảnh",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "13:30",
            "label": "Ăn trưa tại nhà hàng địa phương",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "14:30",
            "label": "Di chuyển về homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "16:00",
            "label": "Nhận phòng và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Dạo quanh khuôn viên, thưởng trà và ngắm cảnh",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:00",
            "label": "Ăn tối tại homestay theo lịch đặt trước",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "20:00",
            "end": "20:00",
            "label": "Tự do nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Một buổi sáng giữa đồi chè",
        "stops": [
          {
            "start": "08:00",
            "end": "09:00",
            "label": "Ăn sáng tại homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "10:00",
            "label": "Chụp ảnh, thu dọn hành lý và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "12:00",
            "label": "Ghé thăm cơ sở chè Ba Trại, tìm hiểu và thưởng thức trà",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "14:00",
            "label": "Mua đặc sản địa phương",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D05",
        "label": "Khởi hành từ Hà Nội đến Thiên Sơn – Suối Ngà",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D20",
        "label": "Di chuyển về homestay",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D20",
        "label": "Ăn sáng tại homestay",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D13",
        "label": "Ghé thăm cơ sở chè Ba Trại, tìm hiểu và thưởng thức trà",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D19",
        "label": "Mua đặc sản địa phương",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D05",
        "fromLabel": "Khởi hành từ Hà Nội đến Thiên Sơn – Suối Ngà",
        "toDestinationId": "D20",
        "toLabel": "Di chuyển về homestay",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Ăn sáng tại homestay",
        "toDestinationId": "D13",
        "toLabel": "Ghé thăm cơ sở chè Ba Trại, tìm hiểu và thưởng thức trà",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D13",
        "fromLabel": "Ghé thăm cơ sở chè Ba Trại, tìm hiểu và thưởng thức trà",
        "toDestinationId": "D19",
        "toLabel": "Mua đặc sản địa phương",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận giá phòng cho hai người, thời gian nhận và trả phòng, dịch vụ ăn tối và các khoản phụ thu cuối tuần."
    ],
    "weatherFallback": "Nếu mưa lớn, thay hoạt động tham quan thác suối bằng trải nghiệm trong nhà hoặc nghỉ dưỡng tại homestay nếu cơ sở cho phép nhận phòng sớm.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  },
  {
    "id": "BV09",
    "slug": "bv09-hai-ngay-kham-pha-cung-con",
    "coverSlotId": "destination.D15",
    "title": "Hai ngày khám phá cùng con",
    "tagline": "Để thiên nhiên trở thành lớp học đầu tiên của trẻ.",
    "summary": "Cùng con khám phá thế giới bên ngoài lớp học qua những hoạt động tại trang trại bò sữa, làm quen với thiên nhiên và tận hưởng một ngày vui chơi tại Khoang Xanh – Suối Tiên. Chuyến đi được thiết kế với nhịp độ vừa phải, tạo điều kiện để cả gia đình cùng học hỏi, thư giãn và gắn kết.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 1225000,
    "sampleGroupTotalCost": 4900000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 325000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 330000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan và trải nghiệm",
        "perPersonAmount": 320000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Dịch vụ chung",
        "perPersonAmount": 20000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family"
    ],
    "interests": [
      "agriculture-community",
      "recreation-education"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D15",
      "D06"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Bé làm quen với nông trại",
        "stops": [
          {
            "start": "07:30",
            "end": "09:30",
            "label": "Di chuyển từ Hà Nội đến trang trại bò sữa đã đặt lịch",
            "destinationId": "D15",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "10:30",
            "label": "Tham quan khu chăn nuôi và tìm hiểu về bò sữa",
            "destinationId": "D15",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "11:30",
            "label": "Trải nghiệm hoạt động nông nghiệp phù hợp với trẻ nhỏ",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa và thưởng thức sản phẩm từ sữa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Di chuyển đến khách sạn",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Nhận phòng và nghỉ trưa",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Tham gia hoạt động nhẹ nhàng tại nơi lưu trú",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:00",
            "label": "Ăn tối và nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Cả nhà cùng vui chơi",
        "stops": [
          {
            "start": "07:30",
            "end": "08:30",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:00",
            "label": "Di chuyển đến Khoang Xanh – Suối Tiên",
            "destinationId": "D06",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Tham quan, tham gia các hoạt động vui chơi phù hợp với trẻ nhỏ",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Dùng bữa trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:30",
            "label": "Dạo chơi, chụp ảnh gia đình",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "17:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D15",
        "label": "Di chuyển từ Hà Nội đến trang trại bò sữa đã đặt lịch",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D06",
        "label": "Di chuyển đến Khoang Xanh – Suối Tiên",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D15",
        "fromLabel": "Di chuyển từ Hà Nội đến trang trại bò sữa đã đặt lịch",
        "toDestinationId": "D06",
        "toLabel": "Di chuyển đến Khoang Xanh – Suối Tiên",
        "isEstimate": true
      }
    ],
    "notes": [
      "Mẫu dự toán sử dụng hai phòng đôi. Nếu gia đình lựa chọn phòng gia đình hoặc có trẻ được miễn, giảm vé, cần tính lại chi phí."
    ],
    "weatherFallback": "Nếu khu vui chơi tạm ngừng hoạt động, thay bằng trải nghiệm nông nghiệp có mái che hoặc chương trình vui chơi trong nhà đã được xác nhận.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "hotel"
  },
  {
    "id": "BV10",
    "slug": "bv10-gan-ket-dong-doi-duoi-chan-nui-tan",
    "coverSlotId": "destination.D20",
    "title": "Gắn kết đồng đội dưới chân núi Tản",
    "tagline": "Cùng đi, cùng trải nghiệm, cùng tạo nên kỷ niệm.",
    "summary": "Tạm gác lại những giờ học và ngày làm việc bận rộn, cùng đồng đội tận hưởng hai ngày trải nghiệm giữa thiên nhiên Ba Vì. Những thử thách tập thể, bữa tối quây quần và hành trình khám phá núi rừng sẽ trở thành cơ hội để các thành viên thấu hiểu và gắn kết với nhau hơn.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 16,
    "samplePerPersonCost": 1300000,
    "sampleGroupTotalCost": 20800000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đưa đón",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Villa nguyên căn",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 450000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và hoạt động trải nghiệm",
        "perPersonAmount": 180000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Thuê sân, dụng cụ tổ chức",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "friends",
      "corporate"
    ],
    "interests": [
      "cuisine",
      "recreation-education",
      "outdoor-picnic"
    ],
    "styles": [
      "active"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D20",
      "D01",
      "D02"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Kết nối và sẻ chia",
        "stops": [
          {
            "start": "07:30",
            "end": "08:00",
            "label": "Tập trung tại điểm hẹn, điểm danh và chia đội",
            "needsConfirmation": true
          },
          {
            "start": "08:00",
            "end": "10:00",
            "label": "Di chuyển đến Ba Vì",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "12:00",
            "label": "Tổ chức hoạt động team building tại khu vực đã thuê",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "15:00",
            "label": "Nhận villa và phân chia phòng nghỉ",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:00",
            "label": "Tổ chức trò chơi tập thể, thử thách tìm hiểu Ba Vì",
            "needsConfirmation": true
          },
          {
            "start": "17:00",
            "end": "18:30",
            "label": "Chuẩn bị bữa tối",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "21:00",
            "label": "Tiệc tối, giao lưu và tổng kết hoạt động",
            "needsConfirmation": true
          },
          {
            "start": "21:00",
            "end": "21:00",
            "label": "Tự do nghỉ ngơi theo nội quy nơi lưu trú",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Khám phá thiên nhiên",
        "stops": [
          {
            "start": "07:30",
            "end": "08:30",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:00",
            "label": "Thu dọn hành lý và trả villa",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:30",
            "label": "Di chuyển đến Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "11:30",
            "label": "Dã ngoại tại khu vực rừng thông cốt 400 m",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa theo thực đơn đặt trước",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Chụp ảnh tập thể, tổng kết hành trình",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D20",
        "label": "Nhận villa và phân chia phòng nghỉ",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D20",
        "label": "Thu dọn hành lý và trả villa",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D01",
        "label": "Di chuyển đến Vườn quốc gia Ba Vì",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D02",
        "label": "Dã ngoại tại khu vực rừng thông cốt 400 m",
        "dayNumber": 2,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D20",
        "fromLabel": "Thu dọn hành lý và trả villa",
        "toDestinationId": "D01",
        "toLabel": "Di chuyển đến Vườn quốc gia Ba Vì",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D01",
        "fromLabel": "Di chuyển đến Vườn quốc gia Ba Vì",
        "toDestinationId": "D02",
        "toLabel": "Dã ngoại tại khu vực rừng thông cốt 400 m",
        "isEstimate": true
      }
    ],
    "notes": [
      "Kiểm tra sức chứa của villa, quy định tổ chức sự kiện, phương tiện được phép vào Vườn, điểm trung chuyển và các khoản phụ thu."
    ],
    "weatherFallback": "Chuẩn bị không gian sinh hoạt trong nhà tại villa. Nếu đường lên núi tạm đóng, thay thế hoạt động dã ngoại bằng trò chơi tập thể và tính lại chi phí.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "villa"
  },
  {
    "id": "BV11",
    "slug": "bv11-ba-ngay-nghi-giua-rung-ba-vi",
    "coverSlotId": "destination.D01",
    "title": "Ba ngày nghỉ giữa rừng Ba Vì",
    "tagline": "Chậm lại để tận hưởng.",
    "summary": "Ba ngày tạm rời xa nhịp sống đô thị, dành thời gian chăm sóc bản thân và tận hưởng những khoảnh khắc bình yên giữa núi rừng Ba Vì. Thức giấc trong không gian xanh mát, thưởng thức những bữa ăn ngon và để mỗi ngày trôi qua theo nhịp điệu mà bạn mong muốn.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "over-2m",
    "sampleGroupSize": 2,
    "samplePerPersonCost": 3810000,
    "sampleGroupTotalCost": 7620000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 400000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú hai đêm",
        "perPersonAmount": 2100000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 850000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và hoạt động trải nghiệm",
        "perPersonAmount": 260000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Chi phí dịch vụ chung",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "couple"
    ],
    "interests": [
      "nature",
      "cuisine",
      "resort-wellness"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D02",
      "D20",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Rời phố, về rừng",
        "stops": [
          {
            "start": "08:00",
            "end": "10:30",
            "label": "Khởi hành từ Hà Nội đến Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "11:30",
            "label": "Nghỉ chân tại khu vực rừng thông cốt 400 m",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "12:00",
            "label": "Di chuyển tới khu nghỉ dưỡng",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Thưởng thức bữa trưa tại nhà hàng",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Nhận phòng theo giờ xác nhận và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Dạo quanh khuôn viên resort, thưởng trà và chụp ảnh",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "20:00",
            "label": "Dùng bữa tối",
            "needsConfirmation": true
          },
          {
            "start": "20:00",
            "end": "20:00",
            "label": "Tự do nghỉ dưỡng",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Dành thời gian cho bản thân",
        "stops": [
          {
            "start": "07:30",
            "end": "09:00",
            "label": "Ăn sáng tại resort",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Dạo bộ, đọc sách và tận hưởng không gian thiên nhiên",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "16:30",
            "label": "Trải nghiệm dịch vụ chăm sóc sức khỏe hoặc thư giãn theo gói đã lựa chọn",
            "needsConfirmation": true
          },
          {
            "start": "16:30",
            "end": "18:00",
            "label": "Thưởng trà chiều, ngắm cảnh",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "20:30",
            "label": "Thưởng thức ẩm thực tại khu nghỉ dưỡng",
            "destinationId": "D20",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Mang một chút Ba Vì trở về",
        "stops": [
          {
            "start": "08:00",
            "end": "09:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "10:30",
            "label": "Tham quan khuôn viên và lưu lại những khoảnh khắc cuối cùng",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "12:00",
            "label": "Trả phòng và di chuyển xuống núi",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "14:30",
            "label": "Ghé cửa hàng đặc sản Ba Vì",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "16:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Khởi hành từ Hà Nội đến Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D02",
        "label": "Nghỉ chân tại khu vực rừng thông cốt 400 m",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 3,
        "destinationId": "D20",
        "label": "Di chuyển tới khu nghỉ dưỡng",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D20",
        "label": "Ăn sáng tại resort",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D19",
        "label": "Ghé cửa hàng đặc sản Ba Vì",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Khởi hành từ Hà Nội đến Vườn quốc gia Ba Vì",
        "toDestinationId": "D02",
        "toLabel": "Nghỉ chân tại khu vực rừng thông cốt 400 m",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D02",
        "fromLabel": "Nghỉ chân tại khu vực rừng thông cốt 400 m",
        "toDestinationId": "D20",
        "toLabel": "Di chuyển tới khu nghỉ dưỡng",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Ăn sáng tại resort",
        "toDestinationId": "D19",
        "toLabel": "Ghé cửa hàng đặc sản Ba Vì",
        "isEstimate": true
      }
    ],
    "notes": [
      "Meliá Ba Vi Mountain Retreat hoặc các khu nghỉ dưỡng sinh thái phù hợp với ngân sách. Quỹ lưu trú được tính theo giả định một phòng đôi giá 2.100.000đ/đêm, không phải báo giá chính thức của Meliá. Cần xác nhận các dịch vụ đã bao gồm trong giá phòng."
    ],
    "weatherFallback": "Nếu trời mưa, ưu tiên trải nghiệm trong nhà, đọc sách, thưởng trà và sử dụng các tiện ích có sẵn tại khu nghỉ dưỡng.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "resort"
  },
  {
    "id": "BV12",
    "slug": "bv12-theo-dau-nui-tan-tu-den-den-ban",
    "coverSlotId": "destination.D12",
    "title": "Theo dấu núi Tản từ đền đến bản",
    "tagline": "Một hành trình kết nối thiên nhiên, di sản và cộng đồng.",
    "summary": "Ba ngày khám phá miền đất núi Tản – sông Đà, từ những mái đền linh thiêng gắn với truyền thuyết Sơn Tinh – Thủy Tinh đến những cánh rừng đại ngàn và bản làng của đồng bào Dao. Đây là hành trình dành cho những du khách muốn tìm hiểu sâu hơn về mối gắn kết giữa thiên nhiên, di sản và đời sống cộng đồng tại Ba Vì.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "over-2m",
    "sampleGroupSize": 6,
    "samplePerPersonCost": 2150000,
    "sampleGroupTotalCost": 12900000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển ba ngày",
        "perPersonAmount": 500000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú hai đêm",
        "perPersonAmount": 550000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 650000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan và trải nghiệm cộng đồng",
        "perPersonAmount": 320000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Chi phí dịch vụ chung",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family",
      "friends"
    ],
    "interests": [
      "nature",
      "heritage",
      "agriculture-community"
    ],
    "styles": [
      "active",
      "deep-dive"
    ],
    "defaultTransport": "rental-car",
    "allowedTransports": [
      "rental-car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D12",
      "D11",
      "D20",
      "D01",
      "D10",
      "D02",
      "D14",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Theo dấu huyền tích Tản Viên",
        "stops": [
          {
            "start": "07:00",
            "end": "09:30",
            "label": "Khởi hành từ Hà Nội, di chuyển đến Đền Hạ",
            "destinationId": "D12",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "10:30",
            "label": "Tham quan, dâng hương và tìm hiểu tín ngưỡng thờ Tản Viên Sơn Thánh",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "11:30",
            "label": "Khám phá cảnh quan xung quanh di tích",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa, nghỉ ngơi và kiểm tra điều kiện di chuyển đến Đền Trung",
            "destinationId": "D11",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "15:30",
            "label": "Ghé thăm Đền Trung nếu điều kiện tham quan phù hợp",
            "destinationId": "D11",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Nhận phòng homestay và nghỉ ngơi",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "20:00",
            "label": "Thưởng thức bữa tối với các món ăn địa phương",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Chinh phục miền núi thiêng",
        "stops": [
          {
            "start": "07:00",
            "end": "08:00",
            "label": "Ăn sáng và chuẩn bị cho hành trình khám phá Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "08:00",
            "end": "09:00",
            "label": "Di chuyển vào Vườn theo tuyến đường được phép",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Tham quan Đền Thượng, tìm hiểu truyền thuyết và tín ngưỡng dân gian",
            "destinationId": "D10",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "13:30",
            "label": "Ăn trưa tại địa điểm đã đặt trước",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Dạo bộ tại rừng thông cốt 400 m, tìm hiểu cảnh quan thiên nhiên",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "16:00",
            "end": "17:30",
            "label": "Trở về homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "20:30",
            "label": "Ăn tối, giao lưu và nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Gặp gỡ những người giữ gìn bản sắc",
        "stops": [
          {
            "start": "07:30",
            "end": "08:30",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:30",
            "label": "Di chuyển đến bản Miền",
            "destinationId": "D14",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "10:00",
            "label": "Gặp gỡ và tìm hiểu đời sống văn hóa của đồng bào Dao",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Tham quan vườn dược liệu và khám phá nghề thuốc Nam truyền thống",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Dùng bữa trưa tại địa phương",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Tham quan gian hàng đặc sản, lựa chọn quà lưu niệm",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:30",
            "label": "Trở về Hà Nội, kết thúc hành trình",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D12",
        "label": "Khởi hành từ Hà Nội, di chuyển đến Đền Hạ",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D11",
        "label": "Ăn trưa, nghỉ ngơi và kiểm tra điều kiện di chuyển đến Đền Trung",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D20",
        "label": "Nhận phòng homestay và nghỉ ngơi",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D01",
        "label": "Ăn sáng và chuẩn bị cho hành trình khám phá Vườn quốc gia Ba Vì",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D10",
        "label": "Tham quan Đền Thượng, tìm hiểu truyền thuyết và tín ngưỡng dân gian",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 6,
        "destinationId": "D02",
        "label": "Dạo bộ tại rừng thông cốt 400 m, tìm hiểu cảnh quan thiên nhiên",
        "dayNumber": 2,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 7,
        "destinationId": "D20",
        "label": "Trở về homestay",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 8,
        "destinationId": "D14",
        "label": "Di chuyển đến bản Miền",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 9,
        "destinationId": "D01",
        "label": "Tham quan vườn dược liệu và khám phá nghề thuốc Nam truyền thống",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 10,
        "destinationId": "D19",
        "label": "Tham quan gian hàng đặc sản, lựa chọn quà lưu niệm",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D12",
        "fromLabel": "Khởi hành từ Hà Nội, di chuyển đến Đền Hạ",
        "toDestinationId": "D11",
        "toLabel": "Ăn trưa, nghỉ ngơi và kiểm tra điều kiện di chuyển đến Đền Trung",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D11",
        "fromLabel": "Ăn trưa, nghỉ ngơi và kiểm tra điều kiện di chuyển đến Đền Trung",
        "toDestinationId": "D20",
        "toLabel": "Nhận phòng homestay và nghỉ ngơi",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Nhận phòng homestay và nghỉ ngơi",
        "toDestinationId": "D01",
        "toLabel": "Ăn sáng và chuẩn bị cho hành trình khám phá Vườn quốc gia Ba Vì",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D01",
        "fromLabel": "Ăn sáng và chuẩn bị cho hành trình khám phá Vườn quốc gia Ba Vì",
        "toDestinationId": "D10",
        "toLabel": "Tham quan Đền Thượng, tìm hiểu truyền thuyết và tín ngưỡng dân gian",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D10",
        "fromLabel": "Tham quan Đền Thượng, tìm hiểu truyền thuyết và tín ngưỡng dân gian",
        "toDestinationId": "D02",
        "toLabel": "Dạo bộ tại rừng thông cốt 400 m, tìm hiểu cảnh quan thiên nhiên",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D02",
        "fromLabel": "Dạo bộ tại rừng thông cốt 400 m, tìm hiểu cảnh quan thiên nhiên",
        "toDestinationId": "D20",
        "toLabel": "Trở về homestay",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Trở về homestay",
        "toDestinationId": "D14",
        "toLabel": "Di chuyển đến bản Miền",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D14",
        "fromLabel": "Di chuyển đến bản Miền",
        "toDestinationId": "D01",
        "toLabel": "Tham quan vườn dược liệu và khám phá nghề thuốc Nam truyền thống",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D01",
        "fromLabel": "Tham quan vườn dược liệu và khám phá nghề thuốc Nam truyền thống",
        "toDestinationId": "D19",
        "toLabel": "Tham quan gian hàng đặc sản, lựa chọn quà lưu niệm",
        "isEstimate": true
      }
    ],
    "notes": [
      "Hành trình bao gồm nhiều đoạn đường dốc và bậc đá, phù hợp với du khách có khả năng vận động tốt. Cần xác nhận lịch tham quan các di tích và lịch đón khách tại bản Miền. Chi phí xe cần tính cả phụ phí lưu đêm của tài xế nếu có."
    ],
    "weatherFallback": "Nếu đường núi không thuận lợi, thay thế hoạt động leo bậc bằng trải nghiệm văn hóa tại địa phương hoặc giao lưu với cộng đồng bản địa trong không gian có mái che.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Đầu mối đón khách cộng đồng và sức chứa tại Bản Miền"
    ],
    "involvesStairs": true,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  },
  {
    "id": "BV13",
    "slug": "bv13-hen-nhau-ben-ho-suoi-hai",
    "coverSlotId": "destination.D08",
    "title": "Hẹn nhau bên hồ Suối Hai",
    "tagline": "Kiếm tìm một khoảng trời bình yên.",
    "summary": "Nếu bạn đang tìm kiếm một khoảng thời gian thư giãn giữa thiên nhiên, hãy dành một buổi chiều bên hồ Suối Hai, cùng những người thân yêu tận hưởng không gian khoáng đạt và lưu giữ những khoảnh khắc bình yên dưới chân núi Tản.",
    "duration": {
      "preset": "half-day",
      "days": 1,
      "nights": 0,
      "halfDaySession": "afternoon"
    },
    "budgetTier": "under-300k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 170000,
    "sampleGroupTotalCost": 680000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Đồ ăn nhẹ và nước uống",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Quỹ dịch vụ tại điểm",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple",
      "family",
      "friends"
    ],
    "interests": [
      "nature",
      "photography",
      "outdoor-picnic"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike",
      "car"
    ],
    "defaultOrigin": "bavi-area",
    "destinationIds": [
      "D08",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Hẹn nhau bên hồ Suối Hai",
        "stops": [
          {
            "start": "13:30",
            "end": "14:00",
            "label": "Di chuyển đến khu vực hồ Suối Hai",
            "destinationId": "D08",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "15:00",
            "label": "Tham quan, ngắm cảnh và chụp ảnh tại khu vực được phép",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "16:00",
            "label": "Picnic nhẹ, thưởng thức bánh sữa và đặc sản địa phương",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "17:00",
            "label": "Dạo chơi, nghỉ ngơi và ngắm cảnh chiều",
            "needsConfirmation": true
          },
          {
            "start": "17:00",
            "end": "17:30",
            "label": "Trở về nơi lưu trú",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D08",
        "label": "Di chuyển đến khu vực hồ Suối Hai",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D19",
        "label": "Picnic nhẹ, thưởng thức bánh sữa và đặc sản địa phương",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D08",
        "fromLabel": "Di chuyển đến khu vực hồ Suối Hai",
        "toDestinationId": "D19",
        "toLabel": "Picnic nhẹ, thưởng thức bánh sữa và đặc sản địa phương",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận khu vực được phép tiếp cận và tổ chức picnic. Không tự ý đi vào khu vực quản lý riêng hoặc xuống hồ."
    ],
    "weatherFallback": "Nếu không thể tiếp cận hồ, chuyển sang thưởng trà tại cơ sở gần nơi lưu trú đã nhận khách.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "halfDaySession": "afternoon"
  },
  {
    "id": "BV14",
    "slug": "bv14-be-tap-lam-nong-dan",
    "coverSlotId": "destination.D16",
    "title": "Bé tập làm nông dân",
    "tagline": "Một buổi trải nghiệm, ngàn điều mới lạ.",
    "summary": "Một buổi sáng tại nông trại sẽ mang đến cho các em nhỏ cơ hội khám phá thế giới tự nhiên, làm quen với những vật nuôi thân thuộc và tìm hiểu cách những sản phẩm nông nghiệp được tạo ra.",
    "duration": {
      "preset": "half-day",
      "days": 1,
      "nights": 0,
      "halfDaySession": "morning"
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 330000,
    "sampleGroupTotalCost": 1320000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và hoạt động nông trại",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn trưa",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Nước uống, dự phòng",
        "perPersonAmount": 30000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family"
    ],
    "interests": [
      "agriculture-community",
      "recreation-education"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "bavi-area",
    "destinationIds": [
      "D16",
      "D15"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Bé tập làm nông dân",
        "stops": [
          {
            "start": "08:00",
            "end": "08:30",
            "label": "Di chuyển tới nông trại đã đặt lịch",
            "destinationId": "D16",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:30",
            "label": "Tham quan khu chăn nuôi và tìm hiểu về bò sữa",
            "destinationId": "D15",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "10:30",
            "label": "Trải nghiệm chăm sóc vật nuôi hoặc thu hoạch rau củ",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "11:00",
            "label": "Thưởng thức sản phẩm từ sữa",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "12:00",
            "label": "Ăn trưa và kết thúc hành trình",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D16",
        "label": "Di chuyển tới nông trại đã đặt lịch",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D15",
        "label": "Tham quan khu chăn nuôi và tìm hiểu về bò sữa",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D16",
        "fromLabel": "Di chuyển tới nông trại đã đặt lịch",
        "toDestinationId": "D15",
        "toLabel": "Tham quan khu chăn nuôi và tìm hiểu về bò sữa",
        "isEstimate": true
      }
    ],
    "notes": [
      "Cần xác nhận độ tuổi tham gia, các hoạt động thực tế và giá vé trẻ em với nông trại."
    ],
    "weatherFallback": "Khi mưa, hỏi nông trại về lớp tìm hiểu nông sản có mái che. Nếu không có, đổi buổi.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "halfDaySession": "morning"
  },
  {
    "id": "BV15",
    "slug": "bv15-mot-thoang-van-hoa-dia-phuong",
    "coverSlotId": "destination.D14",
    "title": "Một thoáng văn hóa địa phương",
    "tagline": "Lắng nghe câu chuyện từ những người giữ nghề.",
    "summary": "Ghé thăm bản Miền để gặp gỡ cộng đồng người Dao, lắng nghe câu chuyện về nghề thuốc Nam và khám phá những tri thức được gìn giữ qua nhiều thế hệ.",
    "duration": {
      "preset": "half-day",
      "days": 1,
      "nights": 0,
      "halfDaySession": "morning"
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 20,
    "samplePerPersonCost": 350000,
    "sampleGroupTotalCost": 7000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm cộng đồng",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Tổ chức và dự phòng",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "school",
      "corporate"
    ],
    "interests": [
      "heritage",
      "agriculture-community"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "bavi-area",
    "destinationIds": [
      "D14",
      "D01"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Một thoáng văn hóa địa phương",
        "stops": [
          {
            "start": "08:00",
            "end": "08:30",
            "label": "Tập trung, di chuyển tới bản Miền",
            "destinationId": "D14",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:00",
            "label": "Nghe giới thiệu về đời sống văn hóa người Dao",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "10:00",
            "label": "Tham quan vườn dược liệu theo hướng dẫn",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:00",
            "label": "Giao lưu với người làm nghề",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "12:00",
            "label": "Dùng bữa trưa địa phương và kết thúc",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D14",
        "label": "Tập trung, di chuyển tới bản Miền",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D01",
        "label": "Tham quan vườn dược liệu theo hướng dẫn",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D14",
        "fromLabel": "Tập trung, di chuyển tới bản Miền",
        "toDestinationId": "D01",
        "toLabel": "Tham quan vườn dược liệu theo hướng dẫn",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận khả năng tiếp nhận đoàn đông, điểm đỗ xe, người hướng dẫn và thực đơn trước chuyến đi."
    ],
    "weatherFallback": "Nếu bản chưa thể đón đoàn, hẹn buổi giao lưu tại địa điểm khác với sự đồng ý của người giới thiệu hoặc dời lịch.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Đầu mối đón khách cộng đồng và sức chứa tại Bản Miền"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "halfDaySession": "morning"
  },
  {
    "id": "BV16",
    "slug": "bv16-ba-vi-mot-ngay-cho-rieng-minh",
    "coverSlotId": "destination.D01",
    "title": "Ba Vì một ngày cho riêng mình",
    "tagline": "Một mình giữa thiên nhiên, một ngày dành cho bản thân.",
    "summary": "Tạm gác lại những bộn bề thường ngày, dành một ngày khám phá Ba Vì theo nhịp điệu của riêng bạn, từ buổi sáng dưới tán thông đến khoảng thời gian đọc sách và nghỉ ngơi giữa thiên nhiên.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "under-300k",
    "sampleGroupSize": 1,
    "samplePerPersonCost": 280000,
    "sampleGroupTotalCost": 280000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xăng xe",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "transport",
        "label": "Gửi xe và dự phòng",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo"
    ],
    "interests": [
      "nature",
      "photography",
      "resort-wellness"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D02",
      "D04"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ba Vì một ngày cho riêng mình",
        "stops": [
          {
            "start": "06:30",
            "end": "08:30",
            "label": "Khởi hành từ Hà Nội và ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "10:00",
            "label": "Tham quan rừng thông cốt 400 m",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Khám phá khu vực nhà thờ cổ nếu đang mở cửa",
            "destinationId": "D04",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:30",
            "label": "Dạo bộ, đọc sách, chụp ảnh",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "17:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D02",
        "label": "Tham quan rừng thông cốt 400 m",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 2,
        "destinationId": "D04",
        "label": "Khám phá khu vực nhà thờ cổ nếu đang mở cửa",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D02",
        "fromLabel": "Tham quan rừng thông cốt 400 m",
        "toDestinationId": "D04",
        "toLabel": "Khám phá khu vực nhà thờ cổ nếu đang mở cửa",
        "isEstimate": true
      }
    ],
    "notes": [
      "Ưu tiên những tuyến tham quan có biển chỉ dẫn, chia sẻ lịch trình với người thân và kết thúc chuyến đi trước khi trời tối."
    ],
    "weatherFallback": "Nếu nhà thờ cổ đóng cửa, dành thêm thời gian tại rừng thông khi điều kiện cho phép. Nếu mưa lớn, đổi ngày.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV17",
    "slug": "bv17-ba-vi-tren-nhung-chuyen-xe-buyt",
    "coverSlotId": "destination.D01",
    "title": "Ba vì trên những chuyến xe buýt",
    "tagline": "Đi xa một chút, tiết kiệm một chút.",
    "summary": "Không có phương tiện cá nhân vẫn có thể khám phá Ba Vì. Hành trình kết hợp phương tiện công cộng và dịch vụ trung chuyển địa phương giúp bạn chủ động trải nghiệm thiên nhiên với mức chi phí hợp lý.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 400000,
    "sampleGroupTotalCost": 1600000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe buýt khứ hồi",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      },
      {
        "category": "transport",
        "label": "Trung chuyển",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 40000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "friends"
    ],
    "interests": [
      "nature",
      "photography"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "bus-shuttle",
    "allowedTransports": [
      "bus-shuttle"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D02"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ba vì trên những chuyến xe buýt",
        "stops": [
          {
            "start": "06:00",
            "end": "08:30",
            "label": "Di chuyển từ Hà Nội bằng phương tiện công cộng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:30",
            "label": "Trung chuyển đến Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "09:30",
            "end": "11:30",
            "label": "Tham quan khu vực rừng thông",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:30",
            "label": "Tham quan, chụp ảnh tại các điểm gần nhau",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "15:30",
            "label": "Trung chuyển về điểm đón xe buýt",
            "needsConfirmation": true
          },
          {
            "start": "15:30",
            "end": "18:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Trung chuyển đến Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D02",
        "label": "Tham quan khu vực rừng thông",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Trung chuyển đến Vườn quốc gia Ba Vì",
        "toDestinationId": "D02",
        "toLabel": "Tham quan khu vực rừng thông",
        "isEstimate": true
      }
    ],
    "notes": [
      "Đây là mẫu tuyến có điều kiện. Chỉ chọn tuyến này khi đã xác nhận tuyến xe, điểm xuống, lịch xe cuối ngày và phương tiện trung chuyển cả hai chiều."
    ],
    "weatherFallback": "Nếu chưa xác nhận được xe nối chuyến cả hai chiều, chọn phương tiện khác và xem lại chi phí trước khi đi.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Giờ chuyến xe buýt về và xác nhận trung chuyển địa phương"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV18",
    "slug": "bv18-hanh-trinh-an-nhien-duoi-chan-nui-tan",
    "coverSlotId": "destination.D12",
    "title": "Hành trình an nhiên dưới chân núi Tản",
    "tagline": "Chậm rãi khám phá, bình yên tận hưởng.",
    "summary": "Một chuyến đi dành cho cả gia đình với những điểm dừng chân nhẹ nhàng, nhiều khoảng thời gian nghỉ ngơi và cơ hội cùng nhau thưởng thức những hương vị đặc trưng của Ba Vì.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "500k-1m",
    "sampleGroupSize": 6,
    "samplePerPersonCost": 600000,
    "sampleGroupTotalCost": 3600000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đưa đón",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 180000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm và dịch vụ",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family"
    ],
    "interests": [
      "heritage",
      "cuisine",
      "resort-wellness"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "rental-car",
    "allowedTransports": [
      "rental-car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D12",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Hành trình an nhiên dưới chân núi Tản",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Di chuyển từ Hà Nội",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "10:00",
            "label": "Tham quan Đền Hạ sau khi xác nhận điều kiện tiếp cận",
            "destinationId": "D12",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:00",
            "label": "Nghỉ chân và thưởng trà",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "13:30",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "15:00",
            "label": "Tham quan cơ sở sản xuất hoặc giới thiệu đặc sản Ba Vì",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D12",
        "label": "Tham quan Đền Hạ sau khi xác nhận điều kiện tiếp cận",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D19",
        "label": "Tham quan cơ sở sản xuất hoặc giới thiệu đặc sản Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D12",
        "fromLabel": "Tham quan Đền Hạ sau khi xác nhận điều kiện tiếp cận",
        "toDestinationId": "D19",
        "toLabel": "Tham quan cơ sở sản xuất hoặc giới thiệu đặc sản Ba Vì",
        "isEstimate": true
      }
    ],
    "notes": [
      "Không tự động đề xuất Đền Thượng hoặc các cung đường leo núi. Nếu có khách sử dụng xe lăn, phải kiểm tra riêng lối đi, nhà vệ sinh và điểm đón trả khách."
    ],
    "weatherFallback": "Nếu lối vào đền không phù hợp, chuyển sang điểm thưởng trà đã kiểm tra lối đi và nhà vệ sinh.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV19",
    "slug": "bv19-mot-ngay-gan-ket-tai-ba-vi",
    "coverSlotId": "destination.D07",
    "title": "Một ngày gắn kết tại Ba Vì",
    "tagline": "Cùng nhau tạo nên những khoảnh khắc đáng nhớ.",
    "summary": "Buổi sáng ở Ao Vua dành cho các thử thách đồng đội. Sau bữa trưa, từng nhóm có thời gian vui chơi tự do trước khi gặp lại nhau để trao thưởng.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "500k-1m",
    "sampleGroupSize": 30,
    "samplePerPersonCost": 700000,
    "sampleGroupTotalCost": 21000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đưa đón",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và dịch vụ vui chơi",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 180000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Tổ chức team building",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "corporate"
    ],
    "interests": [
      "cuisine",
      "recreation-education",
      "outdoor-picnic"
    ],
    "styles": [
      "active"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "other",
    "destinationIds": [
      "D07"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Một ngày gắn kết tại Ba Vì",
        "stops": [
          {
            "start": "06:30",
            "end": "08:30",
            "label": "Tập trung và di chuyển đến Ao Vua",
            "destinationId": "D07",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "09:00",
            "label": "Chia đội, khởi động",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tổ chức hoạt động team building tại khu vực đã thuê",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "13:30",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "15:30",
            "label": "Vui chơi, tham quan tự do theo nhóm",
            "needsConfirmation": true
          },
          {
            "start": "15:30",
            "end": "16:00",
            "label": "Tổng kết, trao thưởng và chụp ảnh",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D07",
        "label": "Tập trung và di chuyển đến Ao Vua",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Phải xác nhận sân tổ chức, giá thuê thiết bị và phương án tổ chức trong nhà khi có mưa."
    ],
    "weatherFallback": "Nếu trời mưa, chuyển trò chơi vào phòng đã đặt. Nếu thiếu chỗ, đổi ngày tổ chức.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV20",
    "slug": "bv20-loi-ve-mien-hoa",
    "coverSlotId": "destination.D01",
    "title": "Lối về miền hoa",
    "tagline": "Đón bình minh giữa đại ngàn, tìm mùa vàng trên núi Tản.",
    "summary": "Hãy dành buổi sớm cho những góc nhìn từ núi Tản. Nếu đúng mùa dã quỳ, bạn có thể ghé chụp ảnh giữa sắc hoa vàng rồi đi tiếp đến rừng thông.",
    "duration": {
      "preset": "one-day",
      "days": 1,
      "nights": 0
    },
    "budgetTier": "300k-500k",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 350000,
    "sampleGroupTotalCost": 1400000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 70000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      },
      {
        "category": "transport",
        "label": "Gửi xe và dịch vụ khác",
        "perPersonAmount": 20000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 50000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple",
      "friends"
    ],
    "interests": [
      "photography"
    ],
    "styles": [
      "active"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D03",
      "D02",
      "D04"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Lối về miền hoa",
        "stops": [
          {
            "start": "05:00",
            "end": "07:00",
            "label": "Di chuyển từ Hà Nội, đến cổng Vườn theo giờ đón khách được công bố",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Ngắm cảnh và săn mây tại khu vực được phép nếu điều kiện thuận lợi",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "10:30",
            "label": "Tham quan rừng hoa dã quỳ nếu đúng mùa",
            "destinationId": "D03",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "10:30",
            "end": "11:30",
            "label": "Chụp ảnh tại rừng thông",
            "destinationId": "D02",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "13:30",
            "end": "15:00",
            "label": "Khám phá khu vực nhà thờ cổ nếu mở cửa",
            "destinationId": "D04",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "15:00",
            "end": "17:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Di chuyển từ Hà Nội, đến cổng Vườn theo giờ đón khách được công bố",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D03",
        "label": "Tham quan rừng hoa dã quỳ nếu đúng mùa",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 3,
        "destinationId": "D02",
        "label": "Chụp ảnh tại rừng thông",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 4,
        "destinationId": "D04",
        "label": "Khám phá khu vực nhà thờ cổ nếu mở cửa",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Di chuyển từ Hà Nội, đến cổng Vườn theo giờ đón khách được công bố",
        "toDestinationId": "D03",
        "toLabel": "Tham quan rừng hoa dã quỳ nếu đúng mùa",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D03",
        "fromLabel": "Tham quan rừng hoa dã quỳ nếu đúng mùa",
        "toDestinationId": "D02",
        "toLabel": "Chụp ảnh tại rừng thông",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D02",
        "fromLabel": "Chụp ảnh tại rừng thông",
        "toDestinationId": "D04",
        "toLabel": "Khám phá khu vực nhà thờ cổ nếu mở cửa",
        "isEstimate": true
      }
    ],
    "notes": [
      "Đúng mùa và có thông báo phù hợp của điểm đến. Không bảo đảm có biển mây hoặc hoa nở."
    ],
    "weatherFallback": "Ngoài mùa hoa, chuyển trọng tâm sang rừng thông và nhà thờ cổ nếu mở cửa. Nếu muốn ngắm hoa, hãy đổi ngày.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Thời điểm hoa dã quỳ nở và lịch mở cửa Vườn quốc gia"
    ],
    "involvesStairs": false,
    "isSeasonal": true,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức."
  },
  {
    "id": "BV21",
    "slug": "bv21-ba-vi-tu-do-du-lich-mot-minh",
    "coverSlotId": "destination.D01",
    "title": "Ba Vì tự do – Du lịch một mình",
    "tagline": "Đi theo nhịp của riêng bạn.",
    "summary": "Sau buổi sáng trong Vườn quốc gia, bạn có cả buổi chiều để nghỉ tại homestay. Sáng hôm sau, ghé Ba Trại theo lịch hẹn trước khi trở về Hà Nội.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "500k-1m",
    "sampleGroupSize": 1,
    "samplePerPersonCost": 850000,
    "sampleGroupTotalCost": 850000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Tham quan và trải nghiệm",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 80000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo"
    ],
    "interests": [
      "nature"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D04",
      "D20",
      "D13"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ngày 1",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Hà Nội – Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Tham quan rừng thông và nhà thờ cổ",
            "destinationId": "D04",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Nhận phòng homestay, nghỉ ngơi",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Dạo quanh khuôn viên",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:00",
            "label": "Ăn tối và nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Ngày 2",
        "stops": [
          {
            "start": "07:30",
            "end": "09:00",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan vùng chè Ba Trại theo hẹn",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "15:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Hà Nội – Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D04",
        "label": "Tham quan rừng thông và nhà thờ cổ",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 3,
        "destinationId": "D20",
        "label": "Nhận phòng homestay, nghỉ ngơi",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D13",
        "label": "Tham quan vùng chè Ba Trại theo hẹn",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Hà Nội – Vườn quốc gia Ba Vì",
        "toDestinationId": "D04",
        "toLabel": "Tham quan rừng thông và nhà thờ cổ",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D04",
        "fromLabel": "Tham quan rừng thông và nhà thờ cổ",
        "toDestinationId": "D20",
        "toLabel": "Nhận phòng homestay, nghỉ ngơi",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Nhận phòng homestay, nghỉ ngơi",
        "toDestinationId": "D13",
        "toLabel": "Tham quan vùng chè Ba Trại theo hẹn",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận giá phòng dành cho khách lẻ, phụ thu cuối tuần và địa chỉ nhận phòng."
    ],
    "weatherFallback": "Nếu cơ sở chè nghỉ, hỏi homestay về buổi thưởng trà hoặc trả phòng và về sớm.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  },
  {
    "id": "BV22",
    "slug": "bv22-thanh-xuan-duoi-nhung-tan-thong",
    "coverSlotId": "destination.D01",
    "title": "Thanh xuân dưới những tán thông",
    "tagline": "Một đêm cắm trại, một trời kỷ niệm.",
    "summary": "Chuyến đi bắt đầu bằng một buổi dạo rừng và khép lại bên lều trại cùng bạn bè. Cả nhóm nghỉ đêm tại khu cắm trại đã xác nhận đón khách.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "500k-1m",
    "sampleGroupSize": 6,
    "samplePerPersonCost": 800000,
    "sampleGroupTotalCost": 4800000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lều và khu cắm trại",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 280000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan",
        "perPersonAmount": 60000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dụng cụ và dự phòng",
        "perPersonAmount": 110000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "friends"
    ],
    "interests": [
      "nature"
    ],
    "styles": [
      "active"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D17"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ngày 1",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Hà Nội – Ba Vì",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "15:00",
            "label": "Di chuyển đến khu cắm trại đã xác nhận cho phép lưu trú qua đêm",
            "destinationId": "D17",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:30",
            "label": "Nhận lều, tổ chức trò chơi nhóm",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:00",
            "label": "Dùng bữa tối tại khu vực được phép",
            "needsConfirmation": true
          },
          {
            "start": "20:00",
            "end": "22:00",
            "label": "Giao lưu và nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Ngày 2",
        "stops": [
          {
            "start": "06:30",
            "end": "08:00",
            "label": "Đón ngày mới, ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "08:00",
            "end": "10:00",
            "label": "Tham gia hoạt động ngoài trời tại khu",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Thu dọn đồ đạc, vệ sinh khu cắm trại",
            "destinationId": "D17",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "15:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Tham quan Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D17",
        "label": "Di chuyển đến khu cắm trại đã xác nhận cho phép lưu trú qua đêm",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D17",
        "label": "Thu dọn đồ đạc, vệ sinh khu cắm trại",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Tham quan Vườn quốc gia Ba Vì",
        "toDestinationId": "D17",
        "toLabel": "Di chuyển đến khu cắm trại đã xác nhận cho phép lưu trú qua đêm",
        "isEstimate": true
      }
    ],
    "notes": [
      "Không mặc định rừng thông cho phép cắm trại qua đêm. Chỉ sử dụng khu có dịch vụ lưu trú hợp lệ và chuyển sang homestay nếu thời tiết không thuận lợi."
    ],
    "weatherFallback": "Nếu không thể ở lều, kiểm tra chỗ trống và giá homestay trước khi đổi. Có thể dời chuyến.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "suggest"
  },
  {
    "id": "BV23",
    "slug": "bv23-hoc-tu-thien-nhien-lon-len-tu-trai-nghiem",
    "coverSlotId": "destination.D09",
    "title": "Học từ thiên nhiên – lớn lên từ trải nghiệm",
    "tagline": "Hành trình giáo dục ngoài lớp học.",
    "summary": "Từ câu chuyện lịch sử ở Đá Chông đến những quan sát tại nông trại, mỗi nhóm học sinh có thể chọn một điều mới học để trình bày vào cuối chuyến đi.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 40,
    "samplePerPersonCost": 1150000,
    "sampleGroupTotalCost": 46000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Xe đoàn",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Tổ chức, học liệu và dự phòng",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "school"
    ],
    "interests": [
      "nature",
      "heritage",
      "agriculture-community",
      "recreation-education"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "other",
    "destinationIds": [
      "D09",
      "D16"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Tìm hiểu lịch sử",
        "stops": [
          {
            "start": "06:30",
            "end": "06:30",
            "label": "Tập trung tại trường",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan K9 – Đá Chông theo lịch đăng ký",
            "destinationId": "D09",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "15:00",
            "label": "Nhận phòng",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:00",
            "label": "Hoạt động giáo dục và trò chơi tập thể",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:30",
            "label": "Ăn tối, giao lưu văn nghệ",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Khám phá nông nghiệp",
        "stops": [
          {
            "start": "07:00",
            "end": "08:00",
            "label": "Ăn sáng, trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "11:00",
            "label": "Tham quan nông trại đã đặt lịch",
            "destinationId": "D16",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Tổng kết và trình bày sản phẩm học tập",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "17:00",
            "label": "Trở về trường",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D09",
        "label": "Tham quan K9 – Đá Chông theo lịch đăng ký",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D16",
        "label": "Tham quan nông trại đã đặt lịch",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D09",
        "fromLabel": "Tham quan K9 – Đá Chông theo lịch đăng ký",
        "toDestinationId": "D16",
        "toLabel": "Tham quan nông trại đã đặt lịch",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận lịch K9, người phụ trách từng nhóm, phòng ngủ và chương trình của nông trại."
    ],
    "weatherFallback": "Nếu K9 chưa xác nhận đón đoàn, tổ chức buổi học lịch sử tại nơi lưu trú nếu có phòng phù hợp.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Thủ tục đăng ký và lịch tiếp nhận đoàn tại K9 – Đá Chông"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "hotel"
  },
  {
    "id": "BV24",
    "slug": "bv24-ky-nghi-lang-man-giua-nui-rung",
    "coverSlotId": "destination.D01",
    "title": "Kỳ nghỉ lãng mạn giữa núi rừng",
    "tagline": "Hai người, một khoảng trời riêng.",
    "summary": "Một buổi chiều dạo vườn, bữa tối dành cho hai người và buổi sáng thư giãn tại khu nghỉ dưỡng. Lịch trình chừa nhiều thời gian để hai bạn tự chọn hoạt động.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "over-2m",
    "sampleGroupSize": 2,
    "samplePerPersonCost": 2800000,
    "sampleGroupTotalCost": 5600000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 1300000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 650000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Dịch vụ nghỉ dưỡng",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Tham quan và dự phòng",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "couple"
    ],
    "interests": [
      "cuisine",
      "photography",
      "resort-wellness"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Ngày 1",
        "stops": [
          {
            "start": "08:00",
            "end": "10:00",
            "label": "Hà Nội – Ba Vì",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Tham quan cảnh quan thiên nhiên",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Nhận phòng và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Dạo vườn, chụp ảnh, thưởng trà",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "20:30",
            "label": "Dùng bữa tối tại nhà hàng",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Ngày 2",
        "stops": [
          {
            "start": "07:30",
            "end": "09:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Sử dụng dịch vụ thư giãn đã đặt",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Trả phòng và ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:30",
            "label": "Mua quà và trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Dạo vườn, chụp ảnh, thưởng trà",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Hỏi rõ dịch vụ thư giãn có nằm trong giá phòng và cần đặt trước bao lâu."
    ],
    "weatherFallback": "Nếu mưa, chuyển phần dạo vườn sang thưởng trà trong nhà theo lịch của khu nghỉ dưỡng.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "resort"
  },
  {
    "id": "BV25",
    "slug": "bv25-tro-ve-voi-ban-lang",
    "coverSlotId": "destination.D14",
    "title": "Trở về với bản làng",
    "tagline": "Hai ngày sống cùng nhịp sống bản địa.",
    "summary": "Ghé bản Miền để nghe người Dao kể chuyện nghề thuốc Nam. Hôm sau, tiếp tục đến Ba Trại để tìm hiểu một nghề khác gắn với những triền đồi Ba Vì.",
    "duration": {
      "preset": "two-days",
      "days": 2,
      "nights": 1
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 1400000,
    "sampleGroupTotalCost": 5600000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Trải nghiệm cộng đồng",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 100000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family",
      "friends"
    ],
    "interests": [
      "heritage",
      "cuisine",
      "agriculture-community"
    ],
    "styles": [
      "deep-dive"
    ],
    "defaultTransport": "rental-car",
    "allowedTransports": [
      "rental-car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D14",
      "D18",
      "D20",
      "D13"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Khám phá văn hóa người Dao",
        "stops": [
          {
            "start": "07:00",
            "end": "09:00",
            "label": "Hà Nội – Ba Vì",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Khám phá bản Miền và vườn dược liệu",
            "destinationId": "D14",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:30",
            "label": "Dùng bữa địa phương",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Tìm hiểu nghề thuốc Nam",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "17:30",
            "label": "Trải nghiệm tắm lá thuốc nếu đã đăng ký và phù hợp",
            "destinationId": "D18",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "20:00",
            "label": "Ăn tối, nghỉ tại homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Khám phá nghề chè",
        "stops": [
          {
            "start": "07:00",
            "end": "08:30",
            "label": "Ăn sáng, trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Trải nghiệm nghề chè tại Ba Trại",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:30",
            "label": "Mua nông sản và quà lưu niệm",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "17:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D14",
        "label": "Khám phá bản Miền và vườn dược liệu",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D18",
        "label": "Trải nghiệm tắm lá thuốc nếu đã đăng ký và phù hợp",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D20",
        "label": "Ăn tối, nghỉ tại homestay",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D13",
        "label": "Trải nghiệm nghề chè tại Ba Trại",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D14",
        "fromLabel": "Khám phá bản Miền và vườn dược liệu",
        "toDestinationId": "D18",
        "toLabel": "Trải nghiệm tắm lá thuốc nếu đã đăng ký và phù hợp",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D18",
        "fromLabel": "Trải nghiệm tắm lá thuốc nếu đã đăng ký và phù hợp",
        "toDestinationId": "D20",
        "toLabel": "Ăn tối, nghỉ tại homestay",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Ăn tối, nghỉ tại homestay",
        "toDestinationId": "D13",
        "toLabel": "Trải nghiệm nghề chè tại Ba Trại",
        "isEstimate": true
      }
    ],
    "notes": [
      "Liên hệ người đón tại bản, xin phép khi chụp ảnh và xác nhận riêng dịch vụ tắm lá."
    ],
    "weatherFallback": "Nếu không tham gia tắm lá, có thể dành thời gian trò chuyện với người làm nghề khi đã hẹn.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại",
      "Đầu mối đón khách cộng đồng và sức chứa tại Bản Miền"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  },
  {
    "id": "BV26",
    "slug": "bv26-ba-ngay-cung-gia-dinh-nho",
    "coverSlotId": "destination.D15",
    "title": "Ba ngày cùng gia đình nhỏ",
    "tagline": "Dành thời gian cho nhau, lưu giữ những ký ức tuổi thơ.",
    "summary": "Ba ngày với ba trải nghiệm dành cho trẻ nhỏ. Cả nhà ghé trang trại bò sữa, vui chơi tại Ao Vua rồi lựa chọn một điểm giới thiệu nông sản trước khi về.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 1850000,
    "sampleGroupTotalCost": 7400000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú hai đêm",
        "perPersonAmount": 500000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 500000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Tham quan và vui chơi",
        "perPersonAmount": 450000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "family"
    ],
    "interests": [
      "nature",
      "agriculture-community",
      "recreation-education"
    ],
    "styles": [
      "relaxed"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D15",
      "D13"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Khám phá nông trại",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Khởi hành từ Hà Nội",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Tham quan trang trại bò sữa",
            "destinationId": "D15",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa, nhận phòng",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:00",
            "label": "Vui chơi tại khuôn viên nơi lưu trú",
            "needsConfirmation": true
          },
          {
            "start": "18:00",
            "end": "18:00",
            "label": "Ăn tối, nghỉ ngơi",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Vui chơi tại Ao Vua",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Tham gia hoạt động vui chơi phù hợp độ tuổi",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Tham quan nhẹ nhàng",
            "needsConfirmation": true
          },
          {
            "start": "17:00",
            "end": "17:00",
            "label": "Trở về nơi lưu trú",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "18:30",
            "label": "Ăn tối",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Một buổi sáng xanh",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan vùng chè hoặc cơ sở giới thiệu nông sản",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "15:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D15",
        "label": "Tham quan trang trại bò sữa",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D13",
        "label": "Tham quan vùng chè hoặc cơ sở giới thiệu nông sản",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D15",
        "fromLabel": "Tham quan trang trại bò sữa",
        "toDestinationId": "D13",
        "toLabel": "Tham quan vùng chè hoặc cơ sở giới thiệu nông sản",
        "isEstimate": true
      }
    ],
    "notes": [
      "Đối chiếu tuổi, chiều cao của trẻ với quy định từng trò chơi và kiểm tra giờ nghỉ trưa."
    ],
    "weatherFallback": "Nếu Ao Vua tạm dừng hoạt động, hỏi nơi lưu trú về khu vui chơi trong nhà phù hợp với trẻ.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  },
  {
    "id": "BV27",
    "slug": "bv27-thanh-xuan-di-tron",
    "coverSlotId": "destination.D01",
    "title": "Thanh xuân đi trốn",
    "tagline": "Ba ngày khám phá Ba Vì cùng hội bạn thân.",
    "summary": "Từ rừng thông đến Thiên Sơn – Suối Ngà và đồi chè Ba Trại, nhóm bạn có ba ngày khám phá và hai buổi tối quây quần tại villa.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 8,
    "samplePerPersonCost": 1700000,
    "sampleGroupTotalCost": 13600000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 180000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Villa hai đêm",
        "perPersonAmount": 600000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 500000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé và trải nghiệm",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 120000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "friends"
    ],
    "interests": [
      "nature",
      "cuisine",
      "photography",
      "outdoor-picnic"
    ],
    "styles": [
      "active"
    ],
    "defaultTransport": "motorbike",
    "allowedTransports": [
      "motorbike"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D04",
      "D20",
      "D05",
      "D13",
      "D19"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Khám phá núi rừng",
        "stops": [
          {
            "start": "07:00",
            "end": "07:00",
            "label": "Khởi hành từ Hà Nội",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Vườn quốc gia Ba Vì, rừng thông, nhà thờ cổ",
            "destinationId": "D04",
            "needsConfirmation": true,
            "isTicketCoveredByParent": true
          },
          {
            "start": "12:00",
            "end": "12:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:00",
            "label": "Nhận villa",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "18:00",
            "label": "Hoạt động nhóm",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "18:30",
            "label": "Tiệc tối tại villa theo quy định cơ sở",
            "destinationId": "D20",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Khám phá thác suối",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Thiên Sơn – Suối Ngà",
            "destinationId": "D05",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Hoạt động trải nghiệm tại khu du lịch",
            "needsConfirmation": true
          },
          {
            "start": "17:00",
            "end": "17:00",
            "label": "Trở về villa",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "19:00",
            "end": "19:00",
            "label": "Giao lưu nhóm",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Check-in miền quê",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Đồi chè Ba Trại",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "16:00",
            "label": "Mua đặc sản và trở về Hà Nội",
            "destinationId": "D19",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D04",
        "label": "Vườn quốc gia Ba Vì, rừng thông, nhà thờ cổ",
        "dayNumber": 1,
        "coordinatesStatus": "pending",
        "isParentCoveredTicket": true
      },
      {
        "order": 2,
        "destinationId": "D20",
        "label": "Nhận villa",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D05",
        "label": "Thiên Sơn – Suối Ngà",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D20",
        "label": "Trở về villa",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D13",
        "label": "Đồi chè Ba Trại",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 6,
        "destinationId": "D19",
        "label": "Mua đặc sản và trở về Hà Nội",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D04",
        "fromLabel": "Vườn quốc gia Ba Vì, rừng thông, nhà thờ cổ",
        "toDestinationId": "D20",
        "toLabel": "Nhận villa",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Nhận villa",
        "toDestinationId": "D05",
        "toLabel": "Thiên Sơn – Suối Ngà",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D05",
        "fromLabel": "Thiên Sơn – Suối Ngà",
        "toDestinationId": "D20",
        "toLabel": "Trở về villa",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Trở về villa",
        "toDestinationId": "D13",
        "toLabel": "Đồi chè Ba Trại",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D13",
        "fromLabel": "Đồi chè Ba Trại",
        "toDestinationId": "D19",
        "toLabel": "Mua đặc sản và trở về Hà Nội",
        "isEstimate": true
      }
    ],
    "notes": [
      "Hỏi sức chứa villa, quy định tiệc tối, giờ yên tĩnh và lịch đón khách của cơ sở chè."
    ],
    "weatherFallback": "Khi khu thác suối tạm đóng, đổi sang sinh hoạt nhóm tại villa nếu chủ nhà đồng ý.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "villa"
  },
  {
    "id": "BV28",
    "slug": "bv28-ba-vi-corporate-retreat-ky-nghi-cung-dong-doi",
    "coverSlotId": "destination.D20",
    "title": "Ba Vì Corporate Retreat – Kỳ nghỉ cùng đồng đội",
    "tagline": "Kết nối đội ngũ, khơi nguồn sáng tạo.",
    "summary": "Đội ngũ có thời gian trao đổi công việc, thử sức với các trò chơi tập thể và dùng bữa tối cùng nhau. Buổi sáng cuối dành cho nghỉ ngơi trước khi trả phòng.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "over-2m",
    "sampleGroupSize": 30,
    "samplePerPersonCost": 3700000,
    "sampleGroupTotalCost": 111000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 300000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 1600000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 900000,
        "pendingConfirmation": true
      },
      {
        "category": "shared",
        "label": "Tổ chức và hội họp",
        "perPersonAmount": 650000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "corporate"
    ],
    "interests": [
      "outdoor-picnic",
      "resort-wellness"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "other",
    "destinationIds": [
      "D20"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Kết nối",
        "stops": [
          {
            "start": "07:30",
            "end": "07:30",
            "label": "Khởi hành",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "11:30",
            "label": "Hoạt động làm quen tại khu nghỉ dưỡng",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nhận phòng",
            "needsConfirmation": true
          },
          {
            "start": "14:30",
            "end": "17:00",
            "label": "Workshop nội bộ",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "18:30",
            "label": "Tiệc chào mừng",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Gắn kết đội ngũ",
        "stops": [
          {
            "start": "07:30",
            "end": "07:30",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Team building ngoài trời",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "17:00",
            "label": "Hoạt động trải nghiệm thiên nhiên",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "21:00",
            "label": "Gala dinner",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Tái tạo năng lượng",
        "stops": [
          {
            "start": "07:30",
            "end": "07:30",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "08:30",
            "end": "10:30",
            "label": "Nghỉ dưỡng tự do",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "11:00",
            "label": "Trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "13:30",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "17:00",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D20",
        "label": "Hoạt động làm quen tại khu nghỉ dưỡng",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [],
    "notes": [
      "Chốt số phòng, sức chứa phòng họp, thiết bị và các khoản tính riêng cho tiệc tối."
    ],
    "weatherFallback": "Nếu trời mưa, tổ chức trò chơi trong phòng hội nghị sau khi xác nhận thiết bị và phụ phí.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "resort"
  },
  {
    "id": "BV29",
    "slug": "bv29-hanh-trinh-giao-duc-xanh",
    "coverSlotId": "destination.D09",
    "title": "Hành trình giáo dục xanh",
    "tagline": "Khám phá thiên nhiên, tìm hiểu lịch sử, kết nối cộng đồng.",
    "summary": "Mỗi ngày, học sinh tìm hiểu một chủ đề qua chuyến thăm di tích, hoạt động trong rừng và trải nghiệm nông nghiệp. Cuối chuyến, các nhóm cùng chia sẻ điều đã quan sát.",
    "duration": {
      "preset": "three-days",
      "days": 3,
      "nights": 2
    },
    "budgetTier": "1m-2m",
    "sampleGroupSize": 40,
    "samplePerPersonCost": 1800000,
    "sampleGroupTotalCost": 72000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 250000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú",
        "perPersonAmount": 500000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 550000,
        "pendingConfirmation": true
      },
      {
        "category": "experience",
        "label": "Hoạt động trải nghiệm",
        "perPersonAmount": 350000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Tổ chức và dự phòng",
        "perPersonAmount": 150000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "friends",
      "school"
    ],
    "interests": [
      "nature",
      "heritage",
      "recreation-education"
    ],
    "styles": [
      "deep-dive"
    ],
    "defaultTransport": "tour-bus",
    "allowedTransports": [
      "tour-bus"
    ],
    "defaultOrigin": "other",
    "destinationIds": [
      "D09",
      "D01",
      "D16"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Giáo dục lịch sử",
        "stops": [
          {
            "start": "06:30",
            "end": "06:30",
            "label": "Khởi hành",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "K9 – Đá Chông theo lịch đăng ký",
            "destinationId": "D09",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "14:00",
            "label": "Ăn trưa và nhận phòng",
            "needsConfirmation": true
          },
          {
            "start": "15:00",
            "end": "17:00",
            "label": "Hoạt động tìm hiểu lịch sử địa phương",
            "needsConfirmation": true
          },
          {
            "start": "19:00",
            "end": "19:00",
            "label": "Sinh hoạt tập thể",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Giáo dục môi trường",
        "stops": [
          {
            "start": "07:00",
            "end": "07:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:30",
            "label": "Trải nghiệm giáo dục môi trường tại Vườn quốc gia theo chương trình đã thống nhất",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "14:00",
            "label": "Ăn trưa và nghỉ ngơi",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:00",
            "label": "Hoạt động tìm hiểu hệ sinh thái",
            "needsConfirmation": true
          },
          {
            "start": "19:00",
            "end": "19:00",
            "label": "Trò chơi tìm hiểu Ba Vì",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Giáo dục cộng đồng",
        "stops": [
          {
            "start": "07:30",
            "end": "07:30",
            "label": "Ăn sáng và trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "11:00",
            "label": "Tham quan nông trại",
            "destinationId": "D16",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "13:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "13:00",
            "end": "14:00",
            "label": "Tổng kết hoạt động",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "17:00",
            "label": "Trở về trường",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D09",
        "label": "K9 – Đá Chông theo lịch đăng ký",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D01",
        "label": "Trải nghiệm giáo dục môi trường tại Vườn quốc gia theo chương trình đã thống nhất",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D16",
        "label": "Tham quan nông trại",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D09",
        "fromLabel": "K9 – Đá Chông theo lịch đăng ký",
        "toDestinationId": "D01",
        "toLabel": "Trải nghiệm giáo dục môi trường tại Vườn quốc gia theo chương trình đã thống nhất",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D01",
        "fromLabel": "Trải nghiệm giáo dục môi trường tại Vườn quốc gia theo chương trình đã thống nhất",
        "toDestinationId": "D16",
        "toLabel": "Tham quan nông trại",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận cả ba điểm đón đoàn và phân công người phụ trách trước từng chặng."
    ],
    "weatherFallback": "Nếu tuyến rừng đóng, chuyển sang bài học về hệ sinh thái trong phòng đã được bố trí.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Thủ tục đăng ký và lịch tiếp nhận đoàn tại K9 – Đá Chông"
    ],
    "involvesStairs": false,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "hotel"
  },
  {
    "id": "BV30",
    "slug": "bv30-song-cham-giua-mien-xanh-ba-vi",
    "coverSlotId": "destination.D01",
    "title": "Sống chậm giữa miền xanh Ba Vì",
    "tagline": "Bốn ngày để cảm nhận trọn vẹn một vùng đất.",
    "summary": "Bốn ngày ở Ba Vì cho bạn thời gian đi từ rừng đến những ngôi đền, gặp người làm nghề ở bản Miền và Ba Trại rồi khép lại chuyến đi bên hồ Suối Hai.",
    "duration": {
      "preset": "four-days",
      "days": 4,
      "nights": 3
    },
    "budgetTier": "over-2m",
    "sampleGroupSize": 4,
    "samplePerPersonCost": 3000000,
    "sampleGroupTotalCost": 12000000,
    "costItems": [
      {
        "category": "transport",
        "label": "Di chuyển",
        "perPersonAmount": 450000,
        "pendingConfirmation": true
      },
      {
        "category": "lodging",
        "label": "Lưu trú ba đêm",
        "perPersonAmount": 1050000,
        "pendingConfirmation": true
      },
      {
        "category": "food",
        "label": "Ăn uống",
        "perPersonAmount": 850000,
        "pendingConfirmation": true
      },
      {
        "category": "tickets",
        "label": "Vé tham quan và trải nghiệm",
        "perPersonAmount": 450000,
        "pendingConfirmation": true
      },
      {
        "category": "contingency",
        "label": "Dự phòng",
        "perPersonAmount": 200000,
        "pendingConfirmation": true
      }
    ],
    "costDisclaimer": "Chi phí minh họa cho nhóm mẫu, chưa phải báo giá của cơ sở. Tổng thực tế có thể thay đổi theo ngày đi, số người và dịch vụ bạn chọn.",
    "suitableCompanions": [
      "solo",
      "couple",
      "friends"
    ],
    "interests": [
      "nature",
      "heritage",
      "agriculture-community",
      "resort-wellness"
    ],
    "styles": [
      "balanced"
    ],
    "defaultTransport": "car",
    "allowedTransports": [
      "car"
    ],
    "defaultOrigin": "hanoi-center",
    "destinationIds": [
      "D01",
      "D20",
      "D12",
      "D11",
      "D09",
      "D14",
      "D13",
      "D19",
      "D08"
    ],
    "days": [
      {
        "dayNumber": 1,
        "title": "Trở về thiên nhiên",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Khởi hành từ Hà Nội",
            "needsConfirmation": true
          },
          {
            "start": "10:00",
            "end": "10:00",
            "label": "Tham quan Vườn quốc gia Ba Vì",
            "destinationId": "D01",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "12:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:00",
            "label": "Nhận homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "16:00",
            "label": "Nghỉ ngơi tự do",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "18:30",
            "label": "Ăn tối",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 2,
        "title": "Theo dấu di sản",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:00",
            "label": "Đền Hạ",
            "destinationId": "D12",
            "needsConfirmation": true
          },
          {
            "start": "10:30",
            "end": "10:30",
            "label": "Đền Trung nếu lịch mở cửa và tuyến đường phù hợp",
            "destinationId": "D11",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "12:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:00",
            "label": "Tìm hiểu lịch sử tại K9 – Đá Chông nếu được xác nhận lịch",
            "destinationId": "D09",
            "needsConfirmation": true
          },
          {
            "start": "17:00",
            "end": "17:00",
            "label": "Trở về homestay",
            "destinationId": "D20",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 3,
        "title": "Kết nối cộng đồng",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:00",
            "label": "Khám phá bản Miền",
            "destinationId": "D14",
            "needsConfirmation": true
          },
          {
            "start": "11:30",
            "end": "11:30",
            "label": "Trải nghiệm ẩm thực địa phương",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "14:00",
            "label": "Tham quan vùng chè Ba Trại",
            "destinationId": "D13",
            "needsConfirmation": true
          },
          {
            "start": "16:00",
            "end": "16:00",
            "label": "Thưởng trà, mua đặc sản",
            "destinationId": "D19",
            "needsConfirmation": true
          },
          {
            "start": "18:30",
            "end": "18:30",
            "label": "Ăn tối",
            "needsConfirmation": true
          }
        ]
      },
      {
        "dayNumber": 4,
        "title": "Tận hưởng những phút giây cuối cùng",
        "stops": [
          {
            "start": "08:00",
            "end": "08:00",
            "label": "Ăn sáng",
            "needsConfirmation": true
          },
          {
            "start": "09:00",
            "end": "09:00",
            "label": "Dạo chơi tại khu vực hồ Suối Hai nếu được phép tiếp cận",
            "destinationId": "D08",
            "needsConfirmation": true
          },
          {
            "start": "11:00",
            "end": "11:00",
            "label": "Trả phòng",
            "needsConfirmation": true
          },
          {
            "start": "12:00",
            "end": "12:00",
            "label": "Ăn trưa",
            "needsConfirmation": true
          },
          {
            "start": "14:00",
            "end": "16:30",
            "label": "Trở về Hà Nội",
            "needsConfirmation": true
          }
        ]
      }
    ],
    "mapWaypoints": [
      {
        "order": 1,
        "destinationId": "D01",
        "label": "Tham quan Vườn quốc gia Ba Vì",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 2,
        "destinationId": "D20",
        "label": "Nhận homestay",
        "dayNumber": 1,
        "coordinatesStatus": "pending"
      },
      {
        "order": 3,
        "destinationId": "D12",
        "label": "Đền Hạ",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 4,
        "destinationId": "D11",
        "label": "Đền Trung nếu lịch mở cửa và tuyến đường phù hợp",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 5,
        "destinationId": "D09",
        "label": "Tìm hiểu lịch sử tại K9 – Đá Chông nếu được xác nhận lịch",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 6,
        "destinationId": "D20",
        "label": "Trở về homestay",
        "dayNumber": 2,
        "coordinatesStatus": "pending"
      },
      {
        "order": 7,
        "destinationId": "D14",
        "label": "Khám phá bản Miền",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 8,
        "destinationId": "D13",
        "label": "Tham quan vùng chè Ba Trại",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 9,
        "destinationId": "D19",
        "label": "Thưởng trà, mua đặc sản",
        "dayNumber": 3,
        "coordinatesStatus": "pending"
      },
      {
        "order": 10,
        "destinationId": "D08",
        "label": "Dạo chơi tại khu vực hồ Suối Hai nếu được phép tiếp cận",
        "dayNumber": 4,
        "coordinatesStatus": "pending"
      }
    ],
    "segments": [
      {
        "fromDestinationId": "D01",
        "fromLabel": "Tham quan Vườn quốc gia Ba Vì",
        "toDestinationId": "D20",
        "toLabel": "Nhận homestay",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Nhận homestay",
        "toDestinationId": "D12",
        "toLabel": "Đền Hạ",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D12",
        "fromLabel": "Đền Hạ",
        "toDestinationId": "D11",
        "toLabel": "Đền Trung nếu lịch mở cửa và tuyến đường phù hợp",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D11",
        "fromLabel": "Đền Trung nếu lịch mở cửa và tuyến đường phù hợp",
        "toDestinationId": "D09",
        "toLabel": "Tìm hiểu lịch sử tại K9 – Đá Chông nếu được xác nhận lịch",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D09",
        "fromLabel": "Tìm hiểu lịch sử tại K9 – Đá Chông nếu được xác nhận lịch",
        "toDestinationId": "D20",
        "toLabel": "Trở về homestay",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D20",
        "fromLabel": "Trở về homestay",
        "toDestinationId": "D14",
        "toLabel": "Khám phá bản Miền",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D14",
        "fromLabel": "Khám phá bản Miền",
        "toDestinationId": "D13",
        "toLabel": "Tham quan vùng chè Ba Trại",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D13",
        "fromLabel": "Tham quan vùng chè Ba Trại",
        "toDestinationId": "D19",
        "toLabel": "Thưởng trà, mua đặc sản",
        "isEstimate": true
      },
      {
        "fromDestinationId": "D19",
        "fromLabel": "Thưởng trà, mua đặc sản",
        "toDestinationId": "D08",
        "toLabel": "Dạo chơi tại khu vực hồ Suối Hai nếu được phép tiếp cận",
        "isEstimate": true
      }
    ],
    "notes": [
      "Xác nhận riêng lịch K9, bản Miền, cơ sở chè và khu vực có thể tiếp cận tại hồ Suối Hai."
    ],
    "weatherFallback": "Nếu không thể dạo hồ, dùng buổi sáng cuối để nghỉ tại homestay và thu xếp hành lý trước giờ trả phòng.",
    "requiresConfirmation": [
      "Giờ mở cửa và thời gian di chuyển thực tế",
      "Báo giá dịch vụ theo ngày đi và số lượng khách",
      "Tên cơ sở dịch vụ cụ thể, sức chứa và địa chỉ đón tiếp",
      "Thủ tục đăng ký và lịch tiếp nhận đoàn tại K9 – Đá Chông",
      "Lịch đón khách hái chè và thưởng trà tại cơ sở Ba Trại",
      "Đầu mối đón khách cộng đồng và sức chứa tại Bản Miền"
    ],
    "involvesStairs": true,
    "isSeasonal": false,
    "verificationStatus": "estimated",
    "sourceNote": "Khung lịch trình mẫu từ tài liệu khách hàng; giá vé, giờ mở cửa và quãng đường cần xác thực trước khi công bố chính thức.",
    "defaultAccommodation": "homestay"
  }
] as readonly ItineraryTemplate[];

export const ITINERARY_BY_ID: Readonly<Record<CanonicalItineraryTemplateId, ItineraryTemplate>> =
  ITINERARY_TEMPLATES.reduce(
    (acc, item) => {
      if ((CANONICAL_ITINERARY_IDS as readonly string[]).includes(item.id)) {
        acc[item.id as CanonicalItineraryTemplateId] = item;
      }
      return acc;
    },
    {} as Record<CanonicalItineraryTemplateId, ItineraryTemplate>,
  );

export function findItineraryByIdOrSlug(idOrSlug?: string): ItineraryTemplate | undefined {
  if (!idOrSlug) return undefined;
  const trimmed = decodeURIComponent(idOrSlug).trim();
  if (!trimmed) return undefined;
  const upper = trimmed.toUpperCase();
  if (upper in ITINERARY_BY_ID) {
    return ITINERARY_BY_ID[upper as CanonicalItineraryTemplateId];
  }
  const lower = trimmed.toLowerCase();
  return ITINERARY_TEMPLATES.find((item) => item.slug?.toLowerCase() === lower);
}

export function getItinerariesByDuration(preset: TripDurationPreset): ItineraryTemplate[] {
  return ITINERARY_TEMPLATES.filter((item) => item.duration.preset === preset);
}

export function sumTemplateCostItems(template: ItineraryTemplate): VndAmount {
  return (template.costItems ?? []).reduce(
    (total, item) => total + (item.perPersonAmount ?? 0),
    0,
  );
}
