# BA VI TRAVEL — Nhánh `develop-duong` (Hoàn thiện Developer B: B01–B07)

Ứng dụng web tương tác **Ba Vì Travel** theo định hướng thẩm mỹ **Cinematic Tourism × Premium Experience**, sử dụng **React 19 + Vite 6 + TypeScript + Tailwind CSS + HashRouter + Zustand**.

> **Phạm vi nhánh `develop-duong`:** Triển khai đầy đủ toàn bộ các module **Developer B (`B01` → `B07`)** trên nền tảng Foundation & Shared Design System của Developer A. Các module nội dung do Developer A phụ trách (`Home`, `Explore`, `News`, `Journey`) vẫn giữ ở trạng thái khung chờ để ghép nhánh sau.

---

## 1. Tính năng đã hoàn thiện trên `develop-duong`

### Hành trình Dấu chân Ba Vì (`/dau-chan/*`)
- **B01 — Hồ sơ & Sổ cái Xu xanh cục bộ:** Tạo hồ sơ du khách trên thiết bị (`BV-XXXX`), hiển thị cấp bậc hộ chiếu và ví Xu xanh. Sử dụng **một sổ cái duy nhất (`bavi:v1:rewards`)**; mọi con số hiển thị trên Header đều là dữ liệu dẫn xuất qua `useHeaderBridge` + `syncDeveloperBBridge.ts`.
- **B02 — Hộ chiếu Ba Vì Xanh (`/dau-chan`):** Bộ sưu tập **12 dấu mộc** chia theo nhóm điểm đến, wizard check-in mô phỏng 4 bước (quét/chọn mã thay thế), lưu ghi chú/ảnh kỷ niệm, đánh giá và **5 cột mốc phần thưởng** (`+30 Xu` ở mốc 1, `+60 Xu` ở mốc 5, `+100 Xu` ở mốc 12...).
- **B03 — Trạm Trò chơi Ba Vì (`/dau-chan/tro-choi`):** Gồm đúng **3 trò chơi đã chốt** (*Đố vui Ba Vì*, *Nhìn hình đoán điểm*, *Nông trại Ba Vì*), thưởng **tối đa 100 Xu/game** theo công thức **delta chênh lệch** (`newMaxCoins - awardedCoins`, chống cày lại để cộng dồn) và **+1 lượt hái lộc** một lần duy nhất cho lượt đạt điểm đầu tiên ở mỗi game.
- **B04 — Cây May Mắn & Nhiệm vụ du lịch xanh (`/dau-chan/hai-loc`):**
  - **Hái lộc Ba Vì:** `+10 Xu/lượt`, giới hạn cứng **25 lượt/ngày** (tính theo ngày địa phương), tự reset bộ đếm khi sang ngày mới.
  - **Thưởng mốc ngày `NV20`:** Khi hái lộc đạt **lượt thứ 20 trong ngày**, hệ thống tặng thêm **+250 Xu** (tối đa 1 lần/ngày/hồ sơ).
  - **Bộ 3 Nhiệm vụ du lịch xanh:** Hoàn thành đủ 3 nhiệm vụ mở khóa huy hiệu **Hành trình xanh** và tặng **+2 lượt hái lộc** (chỉ nhận 1 lần).
- **B05 — Đổi thưởng & Ví Voucher (`/dau-chan/doi-thuong`, `/dau-chan/voucher`):**
  - Danh mục **20 voucher (`V01`–`V20`)**; trong đó `V19` & `V20` khóa trạng thái **Sắp ra mắt (2029–2030)**.
  - Đổi voucher nguyên tử (kiểm tra đủ điều kiện dấu mộc, đủ Xu, còn lượt phát hành), sinh mã **`DEMO-*`** kèm **SVG QR nội tuyến** (không phụ thuộc mạng ngoài) và theo dõi trạng thái `active` / `used` / `expired`.

### Tinh hoa Ba Vì (`/tinh-hoa/*`)
- **B06 — Khám phá sản vật & Gian hàng (`/tinh-hoa`):**
  - Trưng bày **12 sản phẩm mô phỏng** thuộc **3 nhóm** (*Đặc sản Ba Vì*, *Nông sản địa phương*, *Tinh hoa thủ công*) và đủ **4 phân loại** (`specialty`, `agriculture`, `craft`, `souvenir`), gồm 1 mặt hàng thử nghiệm trạng thái **Hết hàng (`stock: 0`)**.
  - Tìm kiếm theo tên/đơn vị, lọc theo nhóm/danh mục/còn hàng/đã thích, sắp xếp theo nổi bật/giá/tên, lưu yêu thích (`bavi:v1:product-favorites`).
- **B07 — Chi tiết sản phẩm, Giỏ hàng & Đặt đơn mô phỏng (`/tinh-hoa/:slug`, `/tinh-hoa/gio-hang`):**
  - Trang chi tiết sản phẩm có gallery xem phóng to, thông tin nhà cung cấp mô phỏng, kiểm soát tồn kho khi chọn số lượng, nút **Thêm vào giỏ hàng** và **Mua ngay (mô phỏng)**.
  - Giỏ hàng (`bavi:v1:cart`) tính **Tổng tiền sản phẩm** bằng VNĐ nguyên (không tự thêm phí ship/thuế/áp voucher), biểu mẫu đặt đơn tạo bản ghi `status: 'demo'` trong `bavi:v1:orders` với cơ chế rollback nếu xóa giỏ thất bại.
  - Tự động cập nhật `cartCount` và `productFavoritesCount` lên `useHeaderBridge` ở cả chế độ khách vãng lai lẫn khi đã tạo hồ sơ.

---

## 2. Sơ đồ tuyến đường (Routes)

| Tuyến (`HashRouter`) | Phân hệ | Trạng thái |
|---|---|---|
| `/dau-chan` | Hộ chiếu Ba Vì Xanh (B01–B02) | Đã hoàn thiện (Dev B) |
| `/dau-chan/tro-choi` | 3 Mini-game Ba Vì (B03) | Đã hoàn thiện (Dev B) |
| `/dau-chan/hai-loc` | Hái lộc & Nhiệm vụ xanh (B04) | Đã hoàn thiện (Dev B) |
| `/dau-chan/doi-thuong`, `/dau-chan/voucher` | 20 Voucher & Ví QR demo (B05) | Đã hoàn thiện (Dev B) |
| `/tinh-hoa`, `/tinh-hoa/:slug` | Gian hàng & Chi tiết sản vật (B06–B07) | Đã hoàn thiện (Dev B) |
| `/tinh-hoa/gio-hang` | Giỏ hàng & Lịch sử đơn demo (B07) | Đã hoàn thiện (Dev B) |
| `/`, `/kham-pha`, `/ban-tin`, `/hanh-trinh` | Trang chủ, Điểm đến, Tin tức, Lịch trình | Khung Foundation (Dev A) |

---

## 3. Lưu trữ cục bộ (`LocalStorage`)

Ứng dụng không dùng backend; toàn bộ trạng thái mô phỏng được đọc/ghi qua `readStorageSafe` và `writeStorageSafe`:
- `bavi:v1:profile` — Hồ sơ cục bộ
- `bavi:v1:passport` — 12 dấu mộc, kỷ niệm và đánh giá
- `bavi:v1:rewards` — Sổ cái giao dịch Xu xanh, lượt hái lộc ngày và ví voucher
- `bavi:v1:games` — Tiến độ & điểm cao nhất của 3 trò chơi
- `bavi:v1:missions` — Bộ 3 Nhiệm vụ du lịch xanh & huy hiệu
- `bavi:v1:cart`, `bavi:v1:product-favorites`, `bavi:v1:orders` — Giỏ hàng, sản phẩm đã thích và lịch sử đơn mô phỏng

---

## 4. Cài đặt & Kiểm tra chất lượng

Yêu cầu Node.js `>= 20` (CI dùng Node 22).

```bash
npm ci
npm run dev        # Khởi chạy tại http://localhost:5173/BaVi-Travel/
npm run lint       # ESLint toàn dự án
npm run typecheck  # TypeScript --noEmit
npm run test       # Bộ test Vitest (Foundation + B01–B07)
npm run build      # Đóng gói production vào dist/
```

---

## 5. Quy tắc dữ liệu, bảo mật & Git

- Không thu thập hay lưu dữ liệu cá nhân thật, không thanh toán thật, không yêu cầu mạng ngoài khi sử dụng tính năng QR/Check-in/Đặt đơn mô phỏng.
- Tài liệu nguyên bản của khách hàng đặt tại `docs/client-private/` đã được `.gitignore` loại trừ — **tuyệt đối không commit**.
- Toàn bộ công việc thuộc Developer B nằm trên nhánh `develop-duong`; không sửa các file lõi dùng chung của Foundation (`src/types/*`, `src/constants/*`, `src/services/storage.ts`, `src/stores/bridge.ts`, `src/components/*`, `src/styles/*`) và không tự ý merge/push lên `main` hay `develop`.
