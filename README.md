# BA VÌ TRAVEL

Website giới thiệu du lịch Ba Vì theo định hướng **Cinematic Tourism × Premium Experience**, xây dựng trên React 19, Vite 6, TypeScript, Tailwind CSS v4, HashRouter và Zustand. Tất cả luồng tương tác cá nhân (Hộ chiếu, Trò chơi, Hái lộc, Xu xanh, Voucher, Giỏ hàng, Hành trình đã lưu, Tư vấn mô phỏng) sử dụng `LocalStorage` ở chế độ mô phỏng; tư liệu hình ảnh, logo và TVC chính thức sẽ được khách hàng bàn giao sau.

Đọc [AGENTS.md](./AGENTS.md) và thư mục [docs/](./docs/) trước khi phát triển module.

## Yêu cầu môi trường & Cài đặt

- **Node.js 22** khuyến nghị (khớp cấu hình CI/CD trong `.github/workflows/`).

```bash
npm ci
npm run dev
```

- Trang chủ local: `http://localhost:5173/BaVi-Travel/`
- Dev Component Showcase (chỉ bật trong môi trường `dev`): `http://localhost:5173/BaVi-Travel/#/dev/components`

## Kiểm thử & Build

```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run preview
```

`vite.config.ts` cấu hình `base: '/BaVi-Travel/'` và sử dụng `HashRouter` để tránh lỗi 404 khi tải lại trang trên GitHub Pages.

## Kiến trúc & Quyền sở hữu module

- **Developer A (`home`, `explore`, `news`, `journey`, `app`, `components/`, `styles/`, `config/assets.ts`):**
  - `Home` (trang chủ editorial/cinematic) & Foundation / Shared Design System (`F01`–`F04`).
  - `A01 — Khám phá Ba Vì` (`/kham-pha`): danh mục `D01`–`D20`, chi tiết điểm đến, tìm kiếm tiếng Việt, bộ lọc và yêu thích địa điểm (`bavi:v1:favorites`).
  - `A02 — Ba Vì News` (`/tin-tuc`): 5 bài báo đầy đủ, trang chi tiết editorial, mục lục và liên kết điểm đến.
  - `A03–A06 — Hành trình Ba Vì` (`/hanh-trinh`): bộ 30 lịch trình `BV01`–`BV30` (`A03` đang chờ GPS/giờ mở cửa/báo giá đối tác thật), bảng hỏi 3 bước có lưu trú qua đêm có điều kiện & consent Hộ chiếu (`A04`), engine lọc cứng/chấm điểm 100/dự toán tách khoản (`A05`), sơ đồ tuyến chờ GPS, lưu/mở lại/xóa, chia sẻ URL không chứa PII và form tư vấn mô phỏng (`A06`).
- **Developer B (`passport`, `games`, `lucky-tree`, `rewards`, `shop` — `B01`–`B07`):**
  - `B01` — Hồ sơ du khách (`BV-XXXX`), cấp bậc hộ chiếu và sổ cái Xu xanh duy nhất (`bavi:v1:rewards`).
  - `B02 — Hộ chiếu Ba Vì Xanh` (`/dau-chan`): 12 dấu mộc, wizard check-in mô phỏng, nhật ký/kỷ niệm và 5 cột mốc thưởng.
  - `B03 — Trạm Trò chơi Ba Vì` (`/dau-chan/tro-choi`): đúng 3 trò chơi đã chốt (*Đố vui Ba Vì*, *Nhìn hình đoán điểm*, *Nông trại Ba Vì*), thưởng delta chênh lệch và `+1` lượt hái lộc lần đầu.
  - `B04 — Cây May Mắn & Nhiệm vụ du lịch xanh` (`/dau-chan/hai-loc`): Hái lộc `+10 Xu/lượt` (tối đa `25 lượt/ngày`), thưởng mốc `NV20 +250 Xu` tại lượt thứ 20 trong ngày, và bộ 3 *Nhiệm vụ du lịch xanh*.
  - `B05 — Đổi thưởng & Ví Voucher` (`/dau-chan/doi-thuong`, `/dau-chan/voucher`): 20 voucher (`V01`–`V20`, `V19`/`V20` khóa sắp ra mắt), đổi nguyên tử, mã `DEMO-*` kèm SVG QR nội tuyến.
  - `B06–B07 — Tinh hoa Ba Vì` (`/tinh-hoa`): 12 sản phẩm mô phỏng kèm 12 SVG minh họa, tìm kiếm/lọc/sắp xếp/yêu thích (`bavi:v1:product-favorites`), chi tiết sản phẩm, giỏ hàng và đơn hàng mô phỏng (`bavi:v1:cart`, `bavi:v1:orders`).
- **Tích hợp App Shell:** `AppLayout.tsx` gọi `useDeveloperBHydration()` (idempotent, một listener `storage` dùng chung) để Header Bridge và cổng đồng ý Hộ chiếu của Journey luôn có dữ liệu ngay khi tải lại trang trên bất kỳ route nào.
- **Workspace Skills:** Lưu dùng chung trong `.agents/skills/` gồm 5 BaVi project skills và 4 external skills đã kiểm duyệt.

## Quy trình Git & Triển khai

1. `main` là nhánh phát hành chính; `develop` là nhánh tích hợp cho hai thành viên. Xem chi tiết tại [docs/TEAM_WORKFLOW.md](./docs/TEAM_WORKFLOW.md).
2. Mỗi tính năng làm trên nhánh `feature/<ten-tinh-nang>` tách từ `develop`, chạy đủ `lint`, `typecheck`, `test`, `build` trước khi mở PR vào `develop`.
3. **Bảo mật tư liệu khách hàng:** Thư mục `docs/client-private/` đã được loại trừ trong `.gitignore`. Tuyệt đối không commit tài liệu gốc của khách hàng, khóa bí mật hoặc dữ liệu cá nhân thật lên repository.
4. **Lưu ý GitHub Pages:** Workflow `.github/workflows/deploy.yml` hiện tạm tắt trigger tự động khi push và chỉ giữ kích hoạt thủ công (`workflow_dispatch` trên nhánh `main`). Chỉ bật GitHub Pages và publish website khi có sự phê duyệt của chủ dự án. CI workflow (`.github/workflows/ci.yml`) vẫn chạy tự động cho PR và push trên `develop`.
