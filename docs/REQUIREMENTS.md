# Customer requirements index

Source of truth: Các tài liệu đặc tả gốc được cung cấp riêng trong thư mục `docs/client-private/` (đã loại trừ khỏi Git — gồm `DRAFT WEBSITE.docx`, `Hanh-trinh-Ba-Vi.docx`, `Mẫu 30 hành trình.docx` và `Mẫu 5 bài báo.docx`). Liên hệ nội bộ nhóm để nhận bộ tài liệu riêng nếu chưa có trên máy local.

This is a condensed implementation index. Read the full source before each module. Client draft wording and rules are authoritative, except the excluded design reference and simulation limits agreed by the team. Do not publish a private source export in a public repository.

## A — Trang chủ
Logo to be supplied, five main nav labels, TVC with caption BA VÌ (HÀ NỘI), BA VÌ - ĐIỂM ĐẾN DU LỊCH XANH, Kết nối di sản và cộng đồng, customer introduction. Current homepage uses excerpts and proposed cross-links; restore full approved copy before release.

## A — Khám phá Ba Vì
Thiên nhiên & Cảnh quan (Vườn quốc gia, Thiên Sơn - Suối Ngà, Khoang Xanh - Suối Tiên, Hồ Suối Hai, Đồi chè Ba Trại); Văn hóa & Di sản (K9 - Đá Chông, Đền Thượng, Trung, Hạ, Nhà thờ cổ, Bản Miền, Không gian văn hóa Mường); Trải nghiệm & Nghỉ dưỡng (Ao Vua, trang trại bò sữa, hái chè, tắm lá thuốc, cắm trại, resort, homestay/villa); Ba Vì News (five supplied articles). Cards, detail navigation, favorites, appropriate information/links and verified assets. Full content in source.

## A — Hành trình Ba Vì
Six questions (companion and group size, duration and departure date, budget per person, up to three interests, transport and origin, travel style), extra accommodation question for 2+ days. Waiting state and personalized results. All 30 templates BV01–BV30. Hard filter time, budget, opening hours, transport/accommodation capacity, accessibility, weather/season, mandatory requirements. Adjust templates and recompute group costs and travel times. Score 30 interests / 20 budget / 15 companion / 10 style / 10 route / 5 accommodation / 5 season / 5 new experiences. Return up to 3 results. Handle low/unknown budget, empty interests, weather, prior visits and changed transport/lodging as in source. parent_id prevents double counting entrance fee. Timeline, map, travel distance/time estimates, services, notes, saves, share, consultation demo. No real AI call; rule-based simulation subject to confirmation.

## B — Dấu chân Ba Vì
- Local demo profile, passport, 12 stamps (P01–P12), QR or alternative code, +30 Xu/check-in, +5 first photo, +5 first valid feedback per place, milestones and titles (Cấp 1–5).
- **Trò chơi (chỉ triển khai đúng 3 trò chơi):** (1) `Bạn hiểu Ba Vì đến đâu`, (2) `Nhìn hình đoán địa danh`, (3) `Nông trại Ba Vì`. Không có trò chơi khác; chỉ cộng phần chênh lệch khi cải thiện mức thưởng cao nhất (`max(0, newBestReward - oldBestReward)`).
- **Nhiệm vụ du lịch xanh:** Thuộc hệ thống nhiệm vụ (không phải trò chơi thứ tư); không tự suy diễn thêm điều kiện ngoài đặc tả đã xác nhận.
- **Hái lộc:** Tree animation và lời chúc; lượt hái được tích lũy thông qua nhiệm vụ (không tự động cấp 25 lượt/ngày), chưa tự quy định việc hết hạn lượt chưa sử dụng. Mỗi lượt hái thành công nhận `+10 Xu`, giới hạn tối đa `25 lượt` hái mỗi ngày, theo dõi số lượt đã dùng trong ngày; lượt thứ 26 trong ngày bị từ chối.
- **NV20:** Hoàn thành khi hái đủ `20 lượt` trong ngày, thưởng thêm `+250 Xu` độc lập với `+10 Xu` mỗi lượt. Mỗi hồ sơ chỉ nhận thưởng NV20 tối đa 1 lần trong ngày đạt điều kiện (chống nhận trùng khi reload hoặc thao tác lặp); sang ngày mới tính lại tiến độ ngày nhưng giữ nguyên số dư Xu và lịch sử giao dịch. Bảng đối chiếu tổng Xu riêng từ Hái lộc + NV20 trong ngày: `19 lượt = 190 Xu`; `20 lượt = 200 + 250 = 450 Xu`; `21 lượt = 210 + 250 = 460 Xu`; `25 lượt = 250 + 250 = 500 Xu`; lượt thứ 26 trong ngày bị từ chối.
- **Đổi thưởng & Ví voucher:** Canonical reward ledger, mission history, voucher catalogue (20 mẫu V01–V20, hàng lưu niệm chưa mở giữ trạng thái sắp ra mắt), conditions, inventory simulation, wallet, unique `DEMO-*` code/QR, expiry and terms. No real proof of presence, redemption or global rankings.

## B — Tinh hoa Ba Vì
Khám phá sản vật, Đặc sản, Nông sản địa phương, Tinh hoa thủ công, Giỏ hàng. Product catalogue with search, filter, sort, favorites, stock, product details; quantity, totals, demo checkout. No actual payment, order, shipping or external submission. Final customer checkout draft ends at product subtotal; clarify remaining rules.
