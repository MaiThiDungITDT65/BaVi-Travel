import { Route, Routes } from 'react-router-dom';
import { ButtonLink, Container, EmptyState, PageHero } from '../../components/ui';
import { ROUTES } from '../../constants';
import { useShopHydration } from '../../stores/useShopStore';
import { ProductDetailView } from './ProductDetailView';
import { ShopCatalogView } from './ShopCatalogView';
import { ShopSubNav } from './ShopSubNav';
import './Shop.css';

function CartCheckoutPendingView() {
  return (
    <>
      <PageHero
        eyebrow="GIỎ HÀNG & ĐẶT ĐƠN MÔ PHỎNG"
        title="Giỏ hàng Tinh hoa Ba Vì"
        description="Màn hình giỏ hàng chi tiết và đặt đơn demo được tách ở nhánh B07 (feature/shop-cart-checkout)."
        mood="craft"
      />
      <ShopSubNav />
      <Container className="bv-shop-section">
        <EmptyState
          title="Module Giỏ hàng & Đặt đơn (B07) đang tách riêng"
          action={
            <ButtonLink to={ROUTES.SHOP} variant="primary">
              Quay lại Gian hàng Tinh hoa
            </ButtonLink>
          }
        >
          Số lượng sản phẩm trong giỏ và danh sách yêu thích hiện tại đã được lưu cục bộ trên
          trình duyệt và đồng bộ lên Header; màn hình chỉnh giỏ và đặt đơn mô phỏng sẽ được mở
          từ nhánh feature/shop-cart-checkout.
        </EmptyState>
      </Container>
    </>
  );
}

export function Shop() {
  useShopHydration();

  return (
    <Routes>
      <Route index element={<ShopCatalogView />} />
      <Route path="gio-hang" element={<CartCheckoutPendingView />} />
      <Route path=":slug" element={<ProductDetailView />} />
      <Route path="*" element={<ShopCatalogView />} />
    </Routes>
  );
}
