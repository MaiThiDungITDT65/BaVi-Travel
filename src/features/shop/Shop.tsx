import { Route, Routes } from 'react-router-dom';
import { useAuthHydration } from '../../stores/useAuthStore';
import { useDeveloperBHydration } from '../../stores/syncDeveloperBBridge';
import { CartCheckoutView } from './CartCheckoutView';
import { ProductDetailView } from './ProductDetailView';
import { ShopCatalogView } from './ShopCatalogView';
import './Shop.css';

export function Shop() {
  useDeveloperBHydration();
  useAuthHydration();

  return (
    <Routes>
      <Route index element={<ShopCatalogView />} />
      <Route path="gio-hang" element={<CartCheckoutView />} />
      <Route path=":slug" element={<ProductDetailView />} />
      <Route path="*" element={<ShopCatalogView />} />
    </Routes>
  );
}
