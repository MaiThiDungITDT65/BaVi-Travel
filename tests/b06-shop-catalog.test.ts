import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PRODUCT_BY_SLUG,
  PRODUCTS_CATALOG,
  SHOP_SHOWCASE_GROUPS,
} from '../src/data/productsData';
import { STORAGE_KEYS } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  calculateCartSummary,
  createEmptyCart,
  handleShopStorageSyncEvent,
  hydrateShopStore,
  useShopStore,
} from '../src/stores/useShopStore';

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

function installMockStorage(): Map<string, string> {
  const store = new Map<string, string>();

  const mock: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: mock,
  });

  return store;
}

function resetShopTestState(): void {
  useShopStore.setState({
    cart: createEmptyCart(),
    productFavorites: [],
    orders: [],
    hydrated: false,
    lastStorageError: null,
  });
  resetHeaderBridge();
}

describe('B06: Tinh hoa Ba Vì — Gian hàng, Chi tiết sản phẩm & Yêu thích', () => {
  beforeEach(() => {
    installMockStorage();
    resetShopTestState();
    hydrateShopStore();
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    }
  });

  it('cung cấp đủ 3 nhóm trưng bày, 12 sản phẩm mô phỏng kèm SVG và 1 mặt hàng hết hàng mẫu', () => {
    expect(SHOP_SHOWCASE_GROUPS.map((g) => g.title)).toEqual([
      'Đặc sản Ba Vì',
      'Nông sản địa phương',
      'Tinh hoa thủ công',
    ]);
    expect(PRODUCTS_CATALOG).toHaveLength(12);

    const categories = new Set(PRODUCTS_CATALOG.map((p) => p.category));
    expect(categories).toEqual(new Set(['specialty', 'agriculture', 'craft', 'souvenir']));

    for (const product of PRODUCTS_CATALOG) {
      expect(Number.isInteger(product.price)).toBe(true);
      expect(product.price).toBeGreaterThan(0);
      expect(product.isSimulation).toBe(true);
      expect(product.image_url).toBe(`images/shop-demo/${product.slug}.svg`);
      expect(product.galleryItems.length).toBeGreaterThanOrEqual(3);
    }

    const outOfStock = PRODUCT_BY_SLUG['san-pham-van-hoa-dao'];
    expect(outOfStock).toBeDefined();
    expect(outOfStock.stock).toBe(0);
  });

  it('ngăn thêm sản phẩm hết hàng hoặc vượt tồn kho mô phỏng', () => {
    const outOfStock = PRODUCT_BY_SLUG['san-pham-van-hoa-dao'];
    const resOut = useShopStore.getState().addToCart(outOfStock.id, 1);
    expect(resOut.ok).toBe(false);
    expect(resOut.error).toBe('out-of-stock');
    expect(useShopStore.getState().cart.items).toHaveLength(0);

    const scarf = PRODUCT_BY_SLUG['khan-tho-cam-det-tay-yen-bai'];
    expect(useShopStore.getState().addToCart(scarf.id, scarf.stock).ok).toBe(true);

    const exceed = useShopStore.getState().addToCart(scarf.id, 1);
    expect(exceed.ok).toBe(false);
    expect(exceed.error).toBe('exceeds-stock');
    expect(useShopStore.getState().cart.items[0].quantity).toBe(scarf.stock);
  });

  it('đồng bộ cartCount và productFavoritesCount lên Header Bridge mà không đè dữ liệu Dev A/Hồ sơ', () => {
    const cake = PRODUCT_BY_SLUG['banh-sua-non-ba-vi'];
    const tea = PRODUCT_BY_SLUG['che-xanh-ba-trai-sao-tay'];

    useHeaderBridge.getState().syncDeveloperBSummary({
      profileId: 'local-profile-demo',
      displayName: 'Minh An',
      greenCoins: 175,
    });
    useHeaderBridge.getState().syncDeveloperASummary({ destinationFavoritesCount: 3 });

    expect(useShopStore.getState().addToCart(cake.id, 2).ok).toBe(true);
    expect(useShopStore.getState().toggleProductFavorite(tea.id)).toEqual({
      ok: true,
      isFavorite: true,
    });

    const summary = calculateCartSummary(useShopStore.getState().cart);
    expect(summary.itemCount).toBe(2);

    const bridge = useHeaderBridge.getState();
    expect(bridge.profileId).toBe('local-profile-demo');
    expect(bridge.greenCoins).toBe(175);
    expect(bridge.cartCount).toBe(2);
    expect(bridge.productFavoritesCount).toBe(1);
    expect(bridge.destinationFavoritesCount).toBe(3);
    expect(bridge.favoritesCount).toBe(4);
  });

  it('khôi phục an toàn khi LocalStorage chứa JSON lỗi và đồng bộ qua storage event', () => {
    globalThis.localStorage.setItem(STORAGE_KEYS.cart, '{invalid');
    globalThis.localStorage.setItem(STORAGE_KEYS.productFavorites, '["khong-hop-le"]');

    hydrateShopStore();
    expect(useShopStore.getState().cart.items).toEqual([]);
    expect(useShopStore.getState().productFavorites).toEqual([]);

    const tea = PRODUCT_BY_SLUG['che-xanh-ba-trai-sao-tay'];
    globalThis.localStorage.setItem(
      STORAGE_KEYS.cart,
      JSON.stringify({ items: [{ productId: tea.id, quantity: 3 }] }),
    );
    handleShopStorageSyncEvent(STORAGE_KEYS.cart);
    expect(useHeaderBridge.getState().cartCount).toBe(3);
  });
});
