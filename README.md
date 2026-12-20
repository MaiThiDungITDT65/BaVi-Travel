# BaVi-Travel — Ba Vì: Điểm đến du lịch xanh

Website quảng bá du lịch Ba Vì theo phong cách **Cinematic Tourism × Premium Experience**, kết nối thiên nhiên núi Tản, di sản văn hóa xứ Đoài và cộng đồng địa phương.

- **Bản triển khai trực tuyến:** https://maithidungitdt65.github.io/BaVi-Travel/
- **Quy chuẩn giao diện:** [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md)

## Tính năng chính
- **Trang chủ & Khám phá Ba Vì:** Giới thiệu 20 điểm đến và nhóm dịch vụ theo 3 chủ đề (*Thiên nhiên & Cảnh quan*, *Văn hóa & Di sản*, *Trải nghiệm & Nghỉ dưỡng*).
- **Hành trình Ba Vì:** Bộ gợi ý 30 lịch trình theo bảng hỏi cá nhân hóa, dự toán chi phí tách khoản, lưu và chia sẻ liên kết.
- **Dấu chân Ba Vì:** Hộ chiếu điện tử 12 dấu mộc, 3 trò chơi khám phá, Hái lộc tích Xu xanh và ví voucher.
- **Tinh hoa Ba Vì:** Không gian trưng bày sản vật, nông sản và thủ công địa phương kèm giỏ hàng tham khảo.
- **Ba Vì News:** Chuyên mục tin tức và câu chuyện du lịch xanh.

## Công nghệ sử dụng
React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · React Router (`HashRouter`) · Zustand

## Chạy cục bộ
Yêu cầu **Node.js 22+**:

```bash
npm ci
npm run dev      # http://localhost:5173/BaVi-Travel/
```

## Kiểm thử & Triển khai
```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

CI tự động kiểm tra trên Pull Request; mỗi lần cập nhật nhánh `main`, GitHub Actions tự chạy kiểm thử (`npm ci` → `lint` → `typecheck` → `test` → `build`) và triển khai lên GitHub Pages với `base: '/BaVi-Travel/'`.

## Lưu ý dữ liệu & bản quyền
- Các tính năng tương tác cá nhân (hộ chiếu, yêu thích, hành trình đã lưu, giỏ hàng, tư vấn) hiện hoạt động cục bộ trên trình duyệt (`LocalStorage`), chưa kết nối thanh toán hay đặt dịch vụ trực tuyến.
- Giá hiển thị mang tính tham khảo; các tư liệu ảnh có giấy phép mở được ghi rõ nguồn và giấy phép trực tiếp trong trang chi tiết.
