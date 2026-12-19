import { Heart, ShoppingBag, Store } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Container } from '../../components/ui';
import { ROUTES } from '../../constants';
import { formatVnd } from '../../utils';
import { calculateCartSummary, useShopStore } from '../../stores/useShopStore';
import './ShopSubNav.css';

export function ShopSubNav() {
  const location = useLocation();
  const cart = useShopStore((state) => state.cart);
  const productFavorites = useShopStore((state) => state.productFavorites);

  const summary = calculateCartSummary(cart);
  const isCartRoute =
    location.pathname === ROUTES.CART || location.pathname.startsWith(`${ROUTES.CART}/`);
  const isCatalogRoute = !isCartRoute;

  return (
    <div className="bv-shop-subnav-wrap">
      <Container>
        <nav className="bv-shop-subnav" aria-label="Điều hướng Tinh hoa Ba Vì">
          <div className="bv-shop-subnav-links">
            <Link
              to={ROUTES.SHOP}
              className={`bv-shop-subnav-link ${isCatalogRoute ? 'is-active' : ''}`}
              aria-current={isCatalogRoute ? 'page' : undefined}
            >
              <Store size={15} aria-hidden="true" />
              <span>Gian hàng Tinh hoa</span>
            </Link>
            <Link
              to={ROUTES.CART}
              className={`bv-shop-subnav-link ${isCartRoute ? 'is-active' : ''}`}
              aria-current={isCartRoute ? 'page' : undefined}
            >
              <ShoppingBag size={15} aria-hidden="true" />
              <span>Giỏ hàng mô phỏng ({summary.itemCount})</span>
            </Link>
          </div>

          <div className="bv-shop-subnav-meta">
            <span className="bv-shop-subnav-count" title="Sản vật đã thích trên thiết bị">
              <Heart size={14} aria-hidden="true" />
              <span>{productFavorites.length} yêu thích</span>
            </span>
            {summary.itemCount > 0 ? (
              <span className="bv-shop-subnav-count">
                <span>Tạm tính: {formatVnd(summary.subtotal)}</span>
              </span>
            ) : null}
          </div>
        </nav>
      </Container>
    </div>
  );
}
