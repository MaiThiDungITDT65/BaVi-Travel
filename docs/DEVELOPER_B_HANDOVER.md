# Tài liệu bàn giao triển khai — Developer B (`BaVi-Travel`)

## 1. Phạm vi công việc và thư mục phụ trách

- Phụ trách toàn bộ phân hệ **Dấu chân Ba Vì** và **Tinh hoa Ba Vì** (các đầu việc `B01`–`B07` trong `docs/TASKS.md`).
- Thư mục và file được phép phát triển trực tiếp:
  - `src/features/passport/` (`Passport.tsx` và CSS/component nội bộ)
  - `src/features/games/` (`Games.tsx` và CSS/component nội bộ)
  - `src/features/lucky-tree/` (`LuckyTree.tsx` và CSS/component nội bộ)
  - `src/features/rewards/` (`Rewards.tsx` và CSS/component nội bộ)
  - `src/features/shop/` (`Shop.tsx` và CSS/component nội bộ)
  - `src/stores/` (tạo các store nghiệp vụ dùng Zustand + `LocalStorage` theo `docs/DATA_CONTRACT.md`; đồng bộ dữ liệu dẫn xuất lên `useHeaderBridge` trong `src/stores/bridge.ts`)
  - Dữ liệu tĩnh cho dấu mộc, câu hỏi trò chơi, phần thưởng/voucher và sản phẩm đặt trong `src/data/` theo tên file tách biệt rõ ràng.
- Route đã gắn sẵn trong `src/app/App.tsx`:
  - `/dau-chan/*` (`Passport`)
  - `/dau-chan/tro-choi/*` (`Games`)
  - `/dau-chan/hai-loc/*` (`LuckyTree`)
  - `/dau-chan/doi-thuong/*` và `/dau-chan/voucher/*` (`Rewards`)
  - `/tinh-hoa/*` (`Shop`)
- Ranh giới kỹ thuật bắt buộc:
  - Tất cả lưu trữ dùng `LocalStorage` với key `bavi:v1:*` qua `readStorageSafe` / `writeStorageSafe` / `writeAtomicSnapshot` tại `src/services/storage.ts`; không gọi backend, không thanh toán thật, không đồng bộ đa thiết bị, không lưu mật khẩu hay dữ liệu cá nhân thật.
  - Nguồn import chuẩn:
    - Kiểu dữ liệu (`CanonicalRewardSnapshot`, `UserProfile`, `Passport`, `StampId`, `GameId`, `LuckyTreeState`, `UserVoucher`, `Product`, `Cart`, `DemoOrder`, `XuAmount`...): import từ `src/types` (`../types`).
    - Hằng số nghiệp vụ (`STAMP_REGISTRY`, `DESTINATION_BY_ID`, `CHECK_IN_REWARDS`, `PASSPORT_MILESTONES`, `CONFIRMED_GAME_IDS`, `GAME_DEFINITIONS`, `LUCKY_TREE_RULES`, `LUCKY_BLESSINGS`, `GREEN_TRAVEL_MISSION_REWARD`, `VOUCHER_IDS`, `VOUCHER_DEFAULT_VALIDITY_DAYS`): import từ `src/constants` (`../constants`).
    - Tiện ích chuẩn (`formatVnd`, `formatDateVi`, `toLocalDateKey`, `isDestinationId`, `isStampId`, `isGameId`, `isVoucherId`, `buildEventClaimKey`, `buildNv20ClaimKey`): import từ `src/utils` (`../utils`).
    - Storage API (`STORAGE_KEYS`, `readStorageSafe`, `writeStorageSafe`, `writeAtomicSnapshot`): import từ `src/services/storage`.
    - Adapter Header (`useHeaderBridge`, `useHeaderCounts`, `usePassportSummary`, `selectCartCount`, `selectGreenCoins`): import từ `src/stores/bridge`.
  - Mọi chức năng tích thưởng, check-in, voucher và đặt hàng phải gắn nhãn mô phỏng rõ ràng.
  - Những file shared dùng chung cần trao đổi trước khi chỉnh sửa (không tự ý sửa đơn phương trong feature branch nghiệp vụ): `src/types/*`, `src/constants/*`, `src/utils/*`, `src/services/storage.ts`, `src/stores/bridge.ts`, `src/app/App.tsx`, `src/components/layout/*`, `src/styles/tokens.css`, `src/styles/global.css`. CSS riêng của từng phân hệ đặt cục bộ trong thư mục `src/features/<module>/`.

## 2. Hướng dẫn clone, cài đặt và chạy dự án

- Yêu cầu môi trường: **Node.js 22** (khớp cấu hình CI tại `.github/workflows/ci.yml`).
- Clone repository và chuyển sang nhánh `develop`:
  - `git clone https://github.com/MaiThiDungITDT65/BaVi-Travel.git`
  - `cd BaVi-Travel`
  - `git switch develop`
- Cài đặt dependencies đúng theo lockfile:
  - `npm ci`
- Khởi chạy môi trường phát triển:
  - `npm run dev` (mở `http://localhost:5173/BaVi-Travel/`)
- Xem thư viện UI mẫu ở chế độ dev:
  - `http://localhost:5173/BaVi-Travel/#/dev/components`
- Lệnh kiểm tra bắt buộc:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`
  - `npm run preview`

## 3. Design System, Shared Components và Asset Registry

- Định hướng thẩm mỹ: **Cinematic Tourism × Premium Experience**; không dùng giao diện dashboard quản trị, không bo tròn/gradient/glassmorphism quá mức, không tham khảo `langnho.com`.
- Token màu và chữ đã chuẩn hóa trong `src/styles/tokens.css` và `docs/DESIGN_SYSTEM.md`:
  - Màu chính: Deep Forest `#123D30`, Natural Green `#64845B`, Warm Ivory `#F8F5ED`, Wild Sunflower `#E1B54B`, Mountain Black `#202820`, White `#FFFFFF`.
  - Font: `Montserrat Variable` (body/nav) và `Playfair Display Variable` (tiêu đề nghệ thuật), hỗ trợ đầy đủ dấu tiếng Việt.
- Tái sử dụng toàn bộ UI dùng chung từ `src/components/ui/index.tsx`:
  - Layout & Heading: `Container`, `SectionHeading`, `PageHero`, `Breadcrumb`, `Badge`
  - Tương tác: `Button`, `ButtonLink`, `IconButton`, `Tabs`, `Carousel`, `Modal`, `Drawer`, `ToastProvider`, `useToast`
  - Form & Trạng thái: `Input`, `Select`, `EmptyState`, `Skeleton`, `LoadingState`
  - Card & Media: `Media`, `ImageGallery`, `DestinationCard`, `ArticleCard`, `ProductCard`
- Quản lý tài nguyên hình ảnh qua `src/config/assets.ts` và `docs/ASSET_MANIFEST.md`:
  - Luôn dùng đường dẫn tương đối qua `asset()` / `resolveAssetUrl()` (tương thích `base: '/BaVi-Travel/'`).
  - Không hotlink ảnh từ website khác; khi chưa có ảnh chính thức, dùng `Media` fallback có nhãn minh họa tạm trung thực.

## 4. B01 — Hồ sơ và ví Xu xanh

- Đăng ký / khởi tạo hộ chiếu cá nhân mô phỏng (`bavi:v1:profile`):
  - Tên hiển thị (bắt buộc), email mô phỏng/tùy chọn theo cấu trúc giao diện demo, ảnh đại diện tùy chọn (giới hạn kích thước lưu trong `LocalStorage`), tỉnh/thành phố và ngày sinh tùy chọn, nhóm sở thích và checkbox đồng ý thể lệ.
  - Sinh mã hộ chiếu định dạng `BV-000001` và ngày tham gia (ISO).
  - Cho phép chỉnh sửa thông tin hồ sơ cục bộ và chia sẻ tóm tắt hộ chiếu (mô phỏng).
- Ví Xu xanh & sổ cái giao dịch canonical (`bavi:v1:rewards`):
  - Quản lý một nguồn sự thật duy nhất theo kiểu `CanonicalRewardSnapshot` (`STORAGE_KEYS.rewards`) gồm: `ledger` (mảng `transactions: RewardTransaction[]` và `claimedEventKeys: string[]` tạo qua `buildEventClaimKey` / `buildNv20ClaimKey`), `luckyTree`, `userVouchers` và `voucherStockById`.
  - Mọi cập nhật liên quan Xu, lượt hái lộc hoặc đổi voucher phải ghi nguyên tử trong cùng một snapshot qua `writeAtomicSnapshot(STORAGE_KEYS.rewards, snapshot, validateSnapshot)` và kiểm tra `result.ok` trước khi cập nhật state trong RAM.
  - Lưu ý nhiều tab trình duyệt: `writeAtomicSnapshot` tránh ghi dở từng key trong một tab nhưng `LocalStorage` vẫn ghi đè theo tab lưu sau; nên đăng ký `window.addEventListener('storage', ...)` trên key `bavi:v1:rewards` để store tự nạp lại khi tab khác vừa cập nhật.
  - Đồng bộ chỉ số dẫn xuất (`profileId`, `displayName`, `passportCode`, `passportLevelTitle`, `stampCount`, `visitedDestinationIds`, `greenCoins`, `availableLuckyTurns`, `activeVoucherCount`, `cartCount`, `productFavoritesCount`) sang `useHeaderBridge.getState().syncDeveloperBSummary(...)`; khi đổi sang `profileId` khác hoặc đăng xuất (`profileId: null`), bridge tự xóa dữ liệu của hồ sơ cũ (hoặc gọi trực tiếp `resetDeveloperBSummary()`).
  - Trong React component, đọc dữ liệu bridge qua `useHeaderCounts()`, `usePassportSummary()` hoặc primitive selector (`selectGreenCoins`, `selectCartCount`...) để tránh lặp render vô hạn với Zustand v5.

## 5. B02 — Hộ chiếu, check-in, dấu mộc và nhật ký

- Giao diện Hộ chiếu điện tử (`bavi:v1:passport`):
  - Trang bìa hộ chiếu (phiên bản thường và phiên bản vàng khi đạt Cấp 5), thông tin chủ sở hữu, tiến độ `x/12` dấu mộc, danh hiệu hiện tại, số Xu tích lũy và thanh tiến độ.
  - Hỗ trợ điều hướng phụ của phân hệ: `Hộ chiếu Ba Vì`, `Trò chơi`, `Hái lộc Ba Vì`, `Đổi thưởng`, `Thể lệ` (bao gồm 9 điều thể lệ theo tài liệu khách hàng).
- Bộ 12 dấu mộc chuẩn từ `STAMP_REGISTRY` (`src/constants/destinations.ts`) luôn định danh và liên kết qua `destinationId` (tuyệt đối không map theo tên hiển thị):
  - `P01`: Vườn quốc gia Ba Vì — *Đại ngàn xanh* (`+30 Xu`)
  - `P02`: Khoang Xanh - Suối Tiên — *Dòng suối xanh* (`+30 Xu`)
  - `P03`: Ao Vua — *Huyền tích Ao Vua* (`+30 Xu`)
  - `P04`: Thiên Sơn - Suối Ngà — *Sơn thủy hữu tình* (`+30 Xu`)
  - `P05`: K9 - Đá Chông — *Dấu ấn lịch sử* (`+30 Xu`)
  - `P06`: Đền Thượng — *Đỉnh thiêng Tản Viên* (`+30 Xu`)
  - `P07`: Đền Trung — *Linh thiêng núi Tản* (`+30 Xu`)
  - `P08`: Đền Hạ — *Về miền huyền tích* (`+30 Xu`)
  - `P09`: Hồ Suối Hai — *Bình yên mặt hồ* (`+30 Xu`)
  - `P10`: Đồi chè Ba Trại — *Hương chè xứ Đoài* (`+30 Xu`)
  - `P11`: Trang trại bò sữa — *Vị ngọt Ba Vì* (`+30 Xu`)
  - `P12`: Bản Miền — *Tri thức đại ngàn* (`+30 Xu`)
- Quy trình check-in mô phỏng (tối đa `40 Xu`/điểm, `480 Xu` cho 12 điểm):
  - Bước 1: Quét QR hoặc nhập mã thay thế mô phỏng (gắn nhãn rõ không phải xác thực vị trí thực tế).
  - Bước 2: Đóng dấu mộc vào hộ chiếu và cộng `+30 Xu` (chỉ nhận 1 lần/địa điểm/đợt).
  - Bước 3: Lưu ảnh và nhật ký kỷ niệm cá nhân (cho phép chỉnh sửa/xóa; giới hạn dung lượng ảnh khi lưu `LocalStorage`); cộng `+5 Xu` cho ảnh đầu tiên hợp lệ tại mỗi địa điểm.
  - Bước 4: Đánh giá sao, chọn điểm hài lòng và nhập góp ý; cộng `+5 Xu` cho phản hồi hợp lệ đầu tiên tại mỗi địa điểm (không phụ thuộc số sao).
- Cột mốc danh hiệu hộ chiếu (thưởng cộng dồn một lần theo cấp đạt được):
  - Cấp 1: *Người khởi hành* (tạo hộ chiếu) — `+10 Xu`
  - Cấp 2: *Người khám phá* (3 dấu mộc) — `+20 Xu`
  - Cấp 3: *Nhà du hành* (6 dấu mộc) — `+40 Xu`
  - Cấp 4: *Bạn thân Ba Vì* (9 dấu mộc) — `+60 Xu`
  - Cấp 5: *Đại sứ Ba Vì* (12 dấu mộc) — `+100 Xu`, mở khóa giao diện hộ chiếu vàng, huy hiệu điện tử và chứng nhận hoàn thành mô phỏng.

## 6. B03 — Ba trò chơi và cơ chế thưởng

- Chỉ triển khai đúng **3 trò chơi** dưới đây; không thêm trò chơi thứ tư và không dùng tên gọi khác:
  - **Game 01 — Bạn hiểu Ba Vì đến đâu?**
    - Ngân hàng 10 câu hỏi trắc nghiệm 4 đáp án (có sẵn bộ 10 câu và đáp án trong tài liệu khách hàng).
    - Thời gian mặc định 10 giây/câu (cho phép bật chế độ không giới hạn thời gian), đạt từ 7/10 câu là hoàn thành.
    - Bảng thưởng: `0–6 đúng = 0 Xu (Chơi lại)`; `7–8 đúng = 15 Xu`; `9 đúng = 20 Xu`; `10 đúng = 25 Xu`.
  - **Game 02 — Nhìn hình đoán địa danh**
    - 5 câu hỏi, 15 giây/câu, hiển thị khung ảnh cắt/che một phần kèm 4 lựa chọn; sau khi trả lời mở toàn bộ ảnh (dùng `Media` fallback có nhãn rõ ràng khi chưa có ảnh thật).
    - Bảng thưởng: `<3 đúng = 0 Xu`; `3/5 = 10 Xu`; `4/5 = 15 Xu`; `5/5 = 20 Xu`.
  - **Game 03 — Nông trại Ba Vì**
    - Thời gian chơi 45 giây; di chuyển giỏ bằng chuột/chạm/phím mũi tên để hứng sản phẩm và tránh rác thải.
    - Điểm trò chơi tách biệt với Xu xanh: Búp chè `+5`, Chai sữa `+10`, Bánh sữa `+10`, Hũ sữa chua `+10`, Lọ mật ong `+15`, Giỏ quà đặc biệt `+20`, Túi nilon `-5`, Rác thải `-10`.
    - Quy đổi Xu xanh từ tổng điểm trò chơi: `<50 = 0 Xu`; `50–99 = 10 Xu`; `100–149 = 15 Xu`; `>=150 = 25 Xu`.
- Cơ chế tính thưởng chung (`bavi:v1:games`):
  - Lưu `bestScore` và `bestReward` theo `gameId`.
  - Cho phép chơi lại nhiều lần; khi chơi lại chỉ cộng phần chênh lệch nếu mức thưởng mới cao hơn: `delta = max(0, newBestReward - oldBestReward)`.
  - Thưởng `+1 lượt Hái lộc` khi hoàn thành lần đầu mỗi trò chơi.

## 7. B04 — Hái lộc, NV20 và Nhiệm vụ du lịch xanh

- **Hái lộc Ba Vì (`src/features/lucky-tree/`):**
  - Giao diện cây cổ thụ với các lá/biểu tượng tương tác (`Lá chè`, `Hoa dã quỳ`, `Quả thông`, `Búp cây`, `Lá hình trái tim`, `Lá vàng`, `Bông hoa rừng`, `Cánh bướm`) kèm 8 lời chúc tương ứng khi hái; tôn trọng `prefers-reduced-motion`.
  - Lượt hái lộc (`availableTurns`) chỉ tích lũy thông qua hoàn thành nhiệm vụ/cột mốc (không tự động cấp 25 lượt mỗi ngày; chưa tự quy định thời hạn hết hạn của lượt chưa sử dụng).
  - Nguồn mở khóa lượt hái lộc theo tài liệu khách hàng: hoàn thành lần đầu mỗi trò chơi (`+1 lượt/trò`), cột mốc `3 / 6 / 9 / 12` dấu mộc (`+1 / +2 / +3 / +4 lượt`), hoàn thành `Nhiệm vụ du lịch xanh` (`+2 lượt`).
  - Mỗi lượt hái hợp lệ trừ `1` khỏi `availableTurns`, cộng `1` vào `dailyUsedTurns`, cộng `+10 Xu` vào `ledger` và hiển thị lời chúc.
  - Giới hạn cứng mỗi ngày (theo ngày local `YYYY-MM-DD`): tối đa **25 lượt hái mỗi ngày**; lượt thứ **26** trong ngày bị từ chối và không trừ `availableTurns`.
- **NV20 (Thưởng mốc hái lộc trong ngày):**
  - Hoàn thành khi hái đủ `20 lượt` trong cùng một ngày; cộng thêm một giao dịch độc lập `+250 Xu` (tách biệt với `+10 Xu` mỗi lượt).
  - Mỗi hồ sơ chỉ nhận thưởng `NV20` **1 lần trong ngày** đạt điều kiện; tạo khóa chống trùng bằng `buildNv20ClaimKey(profileId, today)` (trả về `bavi-v1:nv20:<YYYY-MM-DD>:<profileId>` với `today = toLocalDateKey()`), ghi đồng thời vào `claimedEventKeys` trong `CanonicalRewardSnapshot` qua `writeAtomicSnapshot` để chống cộng trùng khi reload trang hoặc bấm liên tiếp.
  - Sang ngày mới: reset `dailyUsedTurns` về `0` và cho phép tính tiến độ ngày mới, giữ nguyên số dư Xu, `availableTurns` và toàn bộ lịch sử `ledger`.
  - Bảng đối chiếu tổng Xu riêng từ Hái lộc và NV20 trong ngày:
    - `19 lượt = 190 Xu`
    - `20 lượt = 200 + 250 = 450 Xu`
    - `21 lượt = 210 + 250 = 460 Xu`
    - `25 lượt = 250 + 250 = 500 Xu`
    - `Lượt thứ 26 trong ngày bị từ chối`
- **Nhiệm vụ du lịch xanh:**
  - Nằm trong hệ thống nhiệm vụ (không phải trò chơi thứ tư), gồm bộ 3 nhiệm vụ giữ nguyên cấu trúc từ tài liệu khách hàng (không tự suy diễn thêm điều kiện):
    - Nhiệm vụ 1 (*Người bạn của thiên nhiên*): hoàn thành hạng mục thứ nhất của *Nhiệm vụ du lịch xanh* trong hệ thống nhiệm vụ.
    - Nhiệm vụ 2 (*Khám phá có trách nhiệm*): nhận ít nhất 1 dấu mộc tại điểm du lịch thiên nhiên thuộc chương trình.
    - Nhiệm vụ 3 (*Lắng nghe và sẻ chia*): gửi 1 phản hồi hợp lệ tại điểm đến đã check-in.
  - Hoàn thành cả 3 nhiệm vụ mở khóa `+2 lượt Hái lộc` và huy hiệu *Hành trình xanh* mô phỏng.

## 8. B05 — Đổi thưởng và ví voucher

- Danh mục phần thưởng & voucher (`src/features/rewards/`):
  - Bộ lọc nhóm: `Tất cả`, `Ẩm thực`, `Tham quan`, `Lưu trú`, `Đặc sản`, `Quà lưu niệm`.
  - Đầy đủ 20 mã đề xuất `V01`–`V20` theo tài liệu khách hàng (`V01`–`V05` Ẩm thực, `V06`–`V10` Tham quan, `V11`–`V14` Lưu trú, `V15`–`V20` Đặc sản & Quà lưu niệm kèm điều kiện số dấu mộc).
  - Các vật phẩm lưu niệm chưa ra mắt (như `V19`, `V20`) giữ trạng thái *"Sắp ra mắt - Dự kiến cuối năm 2029 đến đầu năm 2030"* và chưa cho phép đổi thưởng.
- Quy trình đổi thưởng mô phỏng & chống lỗi:
  - Kiểm tra đủ Xu, đủ điều kiện dấu mộc, còn số lượng tồn kho mô phỏng và giới hạn tối đa 1 voucher cùng loại mỗi đợt.
  - Hiển thị màn hình xác nhận (số dư hiện tại, Xu sử dụng, số dư sau đổi); xử lý trường hợp thiếu Xu bằng thông báo số Xu còn thiếu và điều hướng kiếm thêm Xu.
  - Trừ Xu và phát hành voucher nguyên tử trong một snapshot; không cho phép số dư âm; nếu lưu thất bại không trừ Xu.
- Ví voucher cá nhân:
  - Bộ lọc trạng thái: `Còn hiệu lực`, `Đã sử dụng`, `Đã hết hạn`.
  - Mỗi voucher có mã duy nhất tiền tố `DEMO-*`, mã QR mô phỏng, ngày nhận, hạn sử dụng (mặc định 30 ngày kể từ ngày đổi trừ quy định riêng), đơn vị áp dụng và điều kiện sử dụng.
  - Cho phép thao tác mô phỏng đánh dấu *"Đã sử dụng"* tại quầy đối tác và tự động chuyển voucher quá hạn sang trạng thái *"Đã hết hạn"*.

## 9. B06 — Khám phá sản vật và gian hàng

- Phân hệ **Tinh hoa Ba Vì** (`src/features/shop/`):
  - Điều hướng phụ: `Khám phá sản vật`, `Đặc sản Ba Vì`, `Nông sản địa phương`, `Tinh hoa thủ công`, `Giỏ hàng`.
  - Trang giới thiệu sản vật gồm 3 nhóm theo đúng nội dung khách hàng:
    - Đặc sản Ba Vì: Bánh sữa Ba Vì, Sữa tươi Ba Vì, Chè Ba Trại, Mật ong Ba Vì.
    - Nông sản địa phương: Nông sản theo mùa, sản phẩm chế biến OCOP, sản phẩm từ thảo dược người Dao.
    - Tinh hoa thủ công: Sản phẩm dệt thủ công người Mường, sản phẩm thủ công bản địa, sản phẩm văn hóa người Dao.
- Gian hàng trực tuyến mô phỏng (`ProductCard` từ `src/components/ui`):
  - Danh mục lọc: `Tất cả`, `Đặc sản`, `Nông sản`, `Thủ công`, `Quà lưu niệm`.
  - Hỗ trợ tìm kiếm theo tên/danh mục, lọc theo mức giá/nhóm/đơn vị cung cấp, sắp xếp (giá bán, sản phẩm mới, quan tâm), đánh dấu yêu thích (`bavi:v1:product-favorites`), trạng thái còn hàng/hết hàng, sản phẩm nổi bật/đề xuất.
  - Chỉ sử dụng dữ liệu và nhãn tham khảo rõ ràng; gắn nhãn mô phỏng toàn gian hàng.

## 10. B07 — Chi tiết sản phẩm, giỏ hàng, đặt đơn mô phỏng

- Trang chi tiết sản phẩm:
  - Thư viện ảnh (`ImageGallery`), tên, giá bán (số nguyên VNĐ), mô tả thành phần/công dụng, nguồn gốc/đơn vị sản xuất, quy cách/khối lượng/bảo quản, chứng nhận (nếu có), chọn số lượng, nút `Thêm vào giỏ hàng` và `Mua ngay`.
  - Không thêm hàng vượt tồn kho hoặc sản phẩm hết hàng.
- Giỏ hàng & Đặt đơn mô phỏng (`bavi:v1:cart`, `bavi:v1:orders`):
  - Hiển thị danh sách sản phẩm trong giỏ (ảnh, tên, đơn vị cung cấp, đơn giá, tăng/giảm số lượng, thành tiền, nút xóa) và cập nhật `cartCount` lên `useHeaderBridge`.
  - Form thông tin đặt hàng mô phỏng (họ tên, số điện thoại demo, địa chỉ nhận, email tùy chọn, ghi chú, phương thức thanh toán mô phỏng) với cảnh báo không nhập dữ liệu nhạy cảm thật.
  - Phần tổng kết đơn hàng tuân thủ tài liệu khách hàng: tính chính xác **Tổng tiền sản phẩm**, lưu đơn hàng trạng thái `demo` vào `LocalStorage`, xóa giỏ hàng sau khi xác nhận và không gửi dữ liệu ra máy chủ bên ngoài.

## 11. Quy trình Git và Pull Request

- Luôn bắt đầu từ nhánh `develop` mới nhất:
  - `git switch develop`
  - `git pull --ff-only origin develop`
  - `git switch -c feature/<ma-task-hoac-ten-tinh-nang>` (ví dụ: `feature/b01-profile-ledger`)
- Trong quá trình làm việc:
  - Chỉ chỉnh sửa các file trong phạm vi module được giao và `src/data/` / `tests/` tương ứng.
  - Nếu cần bổ sung type vào `src/types/index.ts`, phối hợp trước khi sửa để tránh xung đột.
  - Tuyệt đối không đưa `docs/client-private/`, file `.docx`, bí mật hoặc `.env` vào commit.
- Trước khi mở Pull Request vào `develop`:
  - Chạy đủ `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` và kiểm tra trực tiếp trên trình duyệt desktop + mobile.
  - Commit sạch trên nhánh `feature/*`, push nhánh `feature/*` lên `origin` và tạo PR vào `develop`.
  - Không push trực tiếp vào `main`, không force-push, không tự merge hoặc kích hoạt deploy.

## 12. Checklist kiểm thử trước khi bàn giao

- **Kỹ thuật & Build:**
  - `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` đều đạt exit code `0`.
  - Không lỗi console hoặc request thất bại khi chạy `npm run dev` và `npm run preview`.
- **Responsive & Giao diện:**
  - Kiểm tra thực tế tại `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`: không tràn ngang, touch target tối thiểu `44×44px`, hỗ trợ `prefers-reduced-motion` và điều hướng bàn phím.
- **Nghiệp vụ Dấu chân Ba Vì (`B01`–`B05`):**
  - Hồ sơ, dấu mộc, Xu xanh, giỏ hàng giữ đúng sau khi reload trang; dữ liệu JSON lỗi hoặc đầy bộ nhớ (`QuotaExceededError`) không làm sập ứng dụng.
  - Check-in trùng địa điểm không cộng Xu lần hai; điểm game chỉ cộng phần chênh lệch `max(0, newBestReward - oldBestReward)`; chỉ có đúng 3 trò chơi; không có trò chơi thứ tư.
  - Hái lộc kiểm chứng đúng tất cả mốc: `0` lượt bị chặn; `19 lượt = 190 Xu`; `20 lượt = 450 Xu`; `21 lượt = 460 Xu`; `25 lượt = 500 Xu`; lượt `26` trong ngày bị từ chối.
  - Reload / bấm liên tiếp ở lượt 20 không nhận trùng `NV20`; chuyển sang ngày mới reset bộ đếm ngày về `0` nhưng giữ nguyên số dư Xu, `availableTurns` và `ledger`.
  - Đổi voucher kiểm tra đủ Xu + đủ dấu mộc + tồn kho, không cho số dư âm, không đổi trùng trái phép, voucher hết hạn tự chuyển trạng thái.
- **Nghiệp vụ Tinh hoa Ba Vì (`B06`–`B07`):**
  - Tìm kiếm, lọc, sắp xếp, yêu thích, hết hàng hoạt động chính xác; tổng tiền sản phẩm trong giỏ và đơn `demo` tính đúng số nguyên VNĐ; không phát sinh request mạng ra ngoài.
