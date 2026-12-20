import { Link } from 'react-router-dom';
import { ArrowUp, Leaf, MapPin, ShieldCheck } from 'lucide-react';
import { BrandMark, nav } from './Header';

export function Footer() {
  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="bv-footer">
      <div className="bv-footer-ridge" aria-hidden="true">
        <svg viewBox="0 0 1440 160" preserveAspectRatio="none">
          <path
            d="M0 150 L210 75 L390 120 L620 42 L850 112 L1080 56 L1280 105 L1440 70 L1440 160 L0 160 Z"
            fill="currentColor"
            fillOpacity="0.06"
          />
        </svg>
      </div>

      <div className="container bv-footer-top">
        <div className="bv-footer-statement">
          <BrandMark variant="dark-bg" />
          <p className="bv-footer-tagline">
            BA VÌ – ĐIỂM ĐẾN DU LỊCH XANH · Kết nối di sản và cộng đồng
          </p>
        </div>
        <div className="bv-footer-pledge">
          <Leaf size={17} aria-hidden />
          <span>
            Du lịch có trách nhiệm: tôn trọng thiên nhiên đại ngàn, gìn giữ giá trị di sản xứ Đoài
            và đồng hành cùng sinh kế cộng đồng địa phương.
          </span>
        </div>
      </div>

      <div className="container bv-footer-grid">
        <section aria-label="Giới thiệu Ba Vì">
          <h3 className="bv-footer-heading">Về miền đất núi Tản</h3>
          <p className="bv-footer-copy">
            Nằm cách trung tâm Hà Nội khoảng 60km về phía Tây, Ba Vì kết nối thiên nhiên rừng núi,
            tín ngưỡng thờ Đức Thánh Tản Viên và bản sắc văn hóa Kinh, Mường, Dao.
          </p>
          <p className="bv-footer-location">
            <MapPin size={15} aria-hidden />
            <span>Ba Vì · Hà Nội · Việt Nam</span>
          </p>
        </section>

        <section aria-label="Điều hướng website">
          <h3 className="bv-footer-heading">Khám phá website</h3>
          <ul className="bv-footer-links">
            {nav.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link to="/tin-tuc">Ba Vì News</Link>
            </li>
            {import.meta.env.DEV && (
              <li>
                <Link to="/dev/components" className="bv-footer-dev-link">
                  Component Showcase (Dev)
                </Link>
              </li>
            )}
          </ul>
        </section>

        <section aria-label="Thông tin liên hệ chính thức">
          <h3 className="bv-footer-heading">Liên hệ chính thức</h3>
          <div className="bv-footer-slot">
            <span className="bv-footer-slot-label">Đầu mối Ban Quản lý &amp; Tư vấn</span>
            <p>
              Địa chỉ, đường dây nóng và email chính thức sẽ được cập nhật khi hoàn tất thông tin
              công bố.
            </p>
          </div>
          <div className="bv-footer-slot">
            <span className="bv-footer-slot-label">Hợp tác đối tác địa phương</span>
            <p>Danh sách cơ sở lưu trú, ẩm thực và điểm check-in QR sẽ sớm được công bố.</p>
          </div>
        </section>

        <section aria-label="Kênh mạng xã hội">
          <h3 className="bv-footer-heading">Mạng xã hội chính thức</h3>
          <p className="bv-footer-copy">
            Các kênh truyền thông chính thức đang được chuẩn bị cùng bộ nhận diện thương hiệu Ba Vì:
          </p>
          <ul className="bv-footer-socials">
            <li>
              <span>Facebook</span>
              <small>Chờ liên kết</small>
            </li>
            <li>
              <span>YouTube (TVC & Phim tài liệu)</span>
              <small>Chờ liên kết</small>
            </li>
            <li>
              <span>Instagram</span>
              <small>Chờ liên kết</small>
            </li>
            <li>
              <span>TikTok</span>
              <small>Chờ liên kết</small>
            </li>
          </ul>
        </section>
      </div>

      <div className="container bv-footer-bottom">
        <div className="bv-footer-sim">
          <ShieldCheck size={16} aria-hidden />
          <span>
            Thông tin giá vé, lịch trình và sản vật mang tính tham khảo. Dữ liệu hộ chiếu, Xu xanh,
            voucher và giỏ hàng được lưu trên thiết bị của bạn và chưa phát sinh giao dịch thanh
            toán trực tuyến.
          </span>
        </div>

        <button
          type="button"
          className="bv-back-to-top"
          onClick={scrollToTop}
          aria-label="Về đầu trang"
        >
          <span>Đầu trang</span>
          <ArrowUp size={16} aria-hidden />
        </button>
      </div>
    </footer>
  );
}
