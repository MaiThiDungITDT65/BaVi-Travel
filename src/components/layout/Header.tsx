import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  Compass,
  Heart,
  Menu,
  Mountain,
  Search,
  ShoppingBag,
  Trash2,
  UserRound,
} from 'lucide-react';
import { asset, media } from '../../config/assets';
import { buildDestinationDetailRoute } from '../../constants';
import { CATEGORY_LABELS, EXPLORE_DESTINATION_BY_ID } from '../../data/destinations';
import { PRODUCT_BY_ID, PRODUCT_CATEGORY_LABELS } from '../../data/productsData';
import { useHeaderBridge } from '../../stores/bridge';
import {
  subscribeDestinationFavoritesStorage,
  useDestinationFavoritesStore,
} from '../../stores/destinationFavorites';
import { useShopStore } from '../../stores/useShopStore';
import { Badge, Button, Drawer, IconButton, Input, Modal } from '../ui';

export const nav = [
  { to: '/', label: 'Trang chủ' },
  { to: '/kham-pha', label: 'Khám phá Ba Vì' },
  { to: '/hanh-trinh', label: 'Hành trình Ba Vì' },
  { to: '/dau-chan', label: 'Dấu chân Ba Vì' },
  { to: '/tinh-hoa', label: 'Tinh hoa Ba Vì' },
];

export function BrandMark({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="bv-brand" to="/" aria-label="Ba Vì — Trang chủ" onClick={onClick}>
      {media.logo ? (
        <img src={asset(media.logo)} alt="Ba Vì — Điểm đến du lịch xanh" />
      ) : (
        <>
          <span className="bv-brand-emblem" aria-hidden="true">
            <Mountain size={26} strokeWidth={1.35} />
          </span>
          <span className="bv-brand-text" translate="no">
            <strong>BA VÌ</strong>
            <small>HÀ NỘI · VIỆT NAM</small>
          </span>
        </>
      )}
    </Link>
  );
}

const QUICK_DESTINATIONS = [
  { label: 'Khám phá Ba Vì (Thiên nhiên · Di sản · Nghỉ dưỡng)', to: '/kham-pha' },
  { label: 'Ba Vì News — Câu chuyện từ miền núi Tản', to: '/tin-tuc' },
  { label: 'Thiết kế hành trình cá nhân hóa (6 câu hỏi)', to: '/hanh-trinh/thiet-ke' },
  { label: 'Hộ chiếu & Dấu chân Ba Vì (Mô phỏng)', to: '/dau-chan/ho-chieu' },
  { label: 'Tinh hoa Ba Vì — Sản vật địa phương', to: '/tinh-hoa' },
];

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const { pathname } = useLocation();
  const cartCount = useHeaderBridge((s) => s.cartCount);
  const favoritesCount = useHeaderBridge((s) => s.favoritesCount);
  const displayName = useHeaderBridge((s) => s.displayName);
  const favoriteDestinationIds = useDestinationFavoritesStore((s) => s.favoriteIds);
  const removeFavoriteDestination = useDestinationFavoritesStore((s) => s.removeFavorite);
  const productFavorites = useShopStore((s) => s.productFavorites);
  const toggleProductFavorite = useShopStore((s) => s.toggleProductFavorite);
  const savedProducts = productFavorites
    .map((id) => PRODUCT_BY_ID[id])
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  useEffect(() => {
    useDestinationFavoritesStore.getState().hydrate();
    return subscribeDestinationFavoritesStorage();
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
    setFavoritesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = pathname === '/' && !scrolled && !drawerOpen;

  const filteredLinks = QUICK_DESTINATIONS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <>
      <header className={`bv-header ${isTransparent ? 'header-transparent' : 'is-solid'}`}>
        <div className="bv-header-inner">
          <BrandMark onClick={() => setDrawerOpen(false)} />

          <nav aria-label="Điều hướng chính" className="bv-nav">
            {nav.map((item) => (
              <NavLink key={item.to} end={item.to === '/'} to={item.to} className="bv-nav-link">
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="bv-header-actions">
            <span className="bv-header-action-desktop">
              <IconButton
                aria-label="Tìm kiếm nội dung"
                icon={<Search size={19} strokeWidth={1.7} />}
                onClick={() => setSearchOpen(true)}
              />
            </span>

            <span className="bv-header-action-desktop">
              <IconButton
                aria-label={`Danh sách yêu thích (${favoritesCount})`}
                icon={<Heart size={19} strokeWidth={1.7} />}
                badgeCount={favoritesCount}
                onClick={() => setFavoritesOpen(true)}
              />
            </span>

            <Link
              to="/dau-chan/ho-chieu"
              className="bv-icon-btn bv-icon-btn-ghost bv-icon-btn-md"
              aria-label={displayName ? `Hộ chiếu của ${displayName}` : 'Hộ chiếu Ba Vì'}
            >
              <UserRound size={19} strokeWidth={1.7} />
              {displayName && <span className="bv-user-dot" aria-hidden="true" />}
            </Link>

            <Link
              to="/tinh-hoa/gio-hang"
              className="bv-icon-btn bv-icon-btn-ghost bv-icon-btn-md"
              aria-label={`Giỏ hàng ${cartCount} sản phẩm`}
            >
              <ShoppingBag size={19} strokeWidth={1.7} />
              {cartCount > 0 && (
                <span className="bv-icon-badge" aria-hidden="true">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            <span className="bv-menu-toggle-wrap">
              <IconButton
                aria-label={drawerOpen ? 'Đóng menu' : 'Mở menu'}
                aria-expanded={drawerOpen}
                icon={<Menu size={21} strokeWidth={1.7} />}
                onClick={() => setDrawerOpen(true)}
              />
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="BA VÌ TRAVEL"
        side="right"
        footer={
          <p className="bv-drawer-note">
            Phiên bản nền tảng: dữ liệu tương tác được lưu cục bộ (LocalStorage) và mô phỏng.
          </p>
        }
      >
        <nav aria-label="Điều hướng di động" className="bv-mobile-nav">
          {nav.map((item, idx) => (
            <NavLink
              key={item.to}
              end={item.to === '/'}
              to={item.to}
              className="bv-mobile-nav-link"
              onClick={() => setDrawerOpen(false)}
            >
              <span className="bv-mobile-nav-index">0{idx + 1}</span>
              <span>{item.label}</span>
              <ArrowUpRight size={16} aria-hidden />
            </NavLink>
          ))}
          <NavLink
            to="/tin-tuc"
            className="bv-mobile-nav-link"
            onClick={() => setDrawerOpen(false)}
          >
            <span className="bv-mobile-nav-index">06</span>
            <span>Ba Vì News</span>
            <ArrowUpRight size={16} aria-hidden />
          </NavLink>
        </nav>

        <div className="bv-mobile-tools">
          <Button
            variant="secondary"
            fullWidth
            leftIcon={<Search size={16} />}
            onClick={() => {
              setDrawerOpen(false);
              setSearchOpen(true);
            }}
          >
            Tìm kiếm nhanh
          </Button>
          <Button
            variant="secondary"
            fullWidth
            leftIcon={<Heart size={16} />}
            onClick={() => {
              setDrawerOpen(false);
              setFavoritesOpen(true);
            }}
          >
            Đã lưu yêu thích ({favoritesCount})
          </Button>
        </div>
      </Drawer>

      {/* Search Integration Modal (Honest scope: no fake live index) */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Tìm kiếm hành trình & điểm đến"
        description="Cổng tìm kiếm toàn văn sẽ kết nối cùng dữ liệu điểm đến và sản vật ở giai đoạn phát triển tiếp theo."
        size="md"
      >
        <div className="bv-search-stack">
          <div className="bv-search-status">
            <Badge variant="simulation">Đang phát triển · Phase 03</Badge>
          </div>
          <Input
            label="Lọc nhanh phân khu"
            name="section-filter"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Ví dụ: Khám phá, Hành trình, Hộ chiếu, Sản vật…"
            leftIcon={<Search size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <ul className="bv-quick-links">
            {filteredLinks.length > 0 ? (
              filteredLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={() => setSearchOpen(false)}>
                    <span>{item.label}</span>
                    <ArrowUpRight size={15} aria-hidden />
                  </Link>
                </li>
              ))
            ) : (
              <li className="bv-quick-empty">
                Chưa có phân khu khớp từ khóa “{searchQuery}”.
              </li>
            )}
          </ul>
        </div>
      </Modal>

      {/* Favorites Integration Drawer */}
      <Drawer
        open={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        title="Điểm đến & Sản vật đã lưu"
        side="right"
      >
        <div className="bv-fav-panel">
          <div className="bv-fav-count-box">
            <Compass size={20} aria-hidden />
            <div>
              <strong>{favoritesCount} mục đã lưu</strong>
              <span>Lưu cục bộ trên trình duyệt (LocalStorage)</span>
            </div>
          </div>

          <section className="bv-fav-section" aria-label="Điểm đến đã lưu">
            <div className="bv-fav-section-head">
              <span className="eyebrow">Điểm đến Ba Vì</span>
              <span className="bv-fav-section-count">{favoriteDestinationIds.length} điểm</span>
            </div>

            {favoriteDestinationIds.length > 0 ? (
              <ul className="bv-fav-list">
                {favoriteDestinationIds.map((id) => {
                  const dest = EXPLORE_DESTINATION_BY_ID[id];
                  if (!dest) return null;
                  return (
                    <li key={dest.id} className="bv-fav-item">
                      <Link
                        to={buildDestinationDetailRoute(dest.slug)}
                        className="bv-fav-item-link"
                        onClick={() => setFavoritesOpen(false)}
                      >
                        <small>{CATEGORY_LABELS[dest.category]}</small>
                        <strong>{dest.name}</strong>
                      </Link>
                      <IconButton
                        aria-label={`Bỏ lưu ${dest.name}`}
                        icon={<Trash2 size={16} />}
                        variant="ghost"
                        onClick={() => removeFavoriteDestination(dest.id)}
                      />
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="bv-fav-intro">
                Chưa có địa điểm nào được lưu. Nhấn biểu tượng trái tim trên trang Khám phá để ghi
                nhớ những điểm dừng yêu thích.
              </p>
            )}
          </section>

          <section className="bv-fav-section" aria-label="Sản vật đã lưu">
            <div className="bv-fav-section-head">
              <span className="eyebrow">Tinh hoa Ba Vì</span>
              <span className="bv-fav-section-count">{savedProducts.length} sản vật</span>
            </div>
            {savedProducts.length > 0 ? (
              <ul className="bv-fav-list">
                {savedProducts.map((product) => (
                  <li key={product.id} className="bv-fav-item">
                    <Link
                      to={`/tinh-hoa/${product.slug}`}
                      className="bv-fav-item-link"
                      onClick={() => setFavoritesOpen(false)}
                    >
                      <small>{PRODUCT_CATEGORY_LABELS[product.category]}</small>
                      <strong>{product.name}</strong>
                    </Link>
                    <IconButton
                      aria-label={`Bỏ lưu ${product.name}`}
                      icon={<Trash2 size={16} />}
                      variant="ghost"
                      onClick={() => toggleProductFavorite(product.id)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="bv-fav-intro">
                Chưa có sản vật nào được lưu. Nhấn biểu tượng trái tim trên trang Tinh hoa Ba Vì để
                ghi nhớ đặc sản yêu thích.
              </p>
            )}
          </section>

          <div className="bv-fav-actions">
            <Link
              to={favoriteDestinationIds.length > 0 ? '/kham-pha?saved=1' : '/kham-pha'}
              className="button button-primary button-full"
              onClick={() => setFavoritesOpen(false)}
            >
              <span>
                {favoriteDestinationIds.length > 0
                  ? 'Xem điểm đến đã lưu'
                  : 'Đi tới Khám phá Ba Vì'}
              </span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
            <Link
              to="/tinh-hoa"
              className="button button-secondary button-full"
              onClick={() => setFavoritesOpen(false)}
            >
              <span>Đi tới Tinh hoa Ba Vì</span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </Drawer>
    </>
  );
}
