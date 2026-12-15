# BA VÌ TRAVEL

Website giới thiệu du lịch Ba Vì theo định hướng **Cinematic Tourism × Premium Experience**, xây dựng trên React 19, Vite 6, TypeScript, Tailwind CSS v4, HashRouter và Zustand. Tất cả luồng tương tác cá nhân (Hộ chiếu, Trò chơi, Hái lộc, Xu xanh, Voucher, Giỏ hàng) sử dụng `LocalStorage` ở chế độ mô phỏng; tư liệu hình ảnh, logo và TVC chính thức sẽ được khách hàng bàn giao sau.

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

- **Developer A:** `home`, `explore`, `news`, `journey`, `app`, `components/layout`, `components/ui`, `components/motion`, `styles`, `config/assets.ts`, deployment.
- **Developer B:** `passport`, `games`, `lucky-tree`, `rewards`, `shop`, và các store nghiệp vụ liên quan (kết nối header qua adapter dẫn xuất `src/stores/bridge.ts`).
- **Workspace Skills:** Lưu dùng chung trong `.agents/skills/` gồm 5 BaVi project skills và 4 external skills đã kiểm duyệt.

## Quy trình Git & Triển khai

1. `main` là nhánh phát hành chính; `develop` là nhánh tích hợp cho hai thành viên. Xem chi tiết tại [docs/TEAM_WORKFLOW.md](./docs/TEAM_WORKFLOW.md).
2. Mỗi tính năng làm trên nhánh `feature/<ten-tinh-nang>` tách từ `develop`, chạy đủ `lint`, `typecheck`, `test`, `build` trước khi mở PR vào `develop`.
3. **Bảo mật tư liệu khách hàng:** Thư mục `docs/client-private/` đã được loại trừ trong `.gitignore`. Tuyệt đối không commit tài liệu gốc của khách hàng, khóa bí mật hoặc dữ liệu cá nhân thật lên repository.
4. **Lưu ý GitHub Pages:** Workflow `.github/workflows/deploy.yml` hiện tạm tắt trigger tự động khi push và chỉ giữ kích hoạt thủ công (`workflow_dispatch` trên nhánh `main`). Chỉ bật GitHub Pages và publish website khi có sự phê duyệt của chủ dự án. CI workflow (`.github/workflows/ci.yml`) vẫn chạy tự động cho PR và push trên `develop`.
