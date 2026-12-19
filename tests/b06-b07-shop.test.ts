import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PRODUCT_BY_SLUG,
  PRODUCTS_CATALOG,
  SHOP_SHOWCASE_GROUPS,
} from '../src/data/productsData';
import { STORAGE_KEYS } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import { handleStorageSyncEvent, hydrateDeveloperBStores } from '../src/stores/syncDeveloperBBridge';
import { createDefaultGameProgress, useGamesStore } from '../src/stores/useGamesStore';
import { createDefaultMissionsState, useMissionsStore } from '../src/stores/useMissionsStore';
import { usePassportStore } from '../src/stores/usePassportStore';
import { useProfileStore } from '../src/stores/useProfileStore';
import { createDefaultRewardSnapshot, useRewardStore } from '../src/stores/useRewardStore';
import { calculateCartSummary, createEmptyCart, useShopStore } from '../src/stores/useShopStore';

const originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
);

function installMockStorage(options?: {
  throwOnSet?: Error;
  failOnSetCallNumber?: number;
}): Map<string, string> {
  const store = new Map<string, string>();
  let setCount = 0;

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
      setCount += 1;
      if (options?.throwOnSet) {
        if (!options.failOnSetCallNumber || setCount === options.failOnSetCallNumber) {
          throw options.throwOnSet;
        }
      }
      store.set(key, value);
    },
  };

  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: mock,
  });

  return store;
}

function resetAllStores(): void {
  useProfileStore.setState({ profile: null, hydrated: false, lastStorageError: null });
  usePassportStore.setState({ passport: null, hydrated: false, lastStorageError: null });
  useGamesStore.setState({
    progress: createDefaultGameProgress(),
    hydrated: false,
    lastStorageError: null,
  });
  useMissionsStore.setState({
    state: createDefaultMissionsState(),
    hydrated: false,
    lastStorageError: null,
  });
  useRewardStore.setState({
    snapshot: createDefaultRewardSnapshot(),
    hydrated: false,
    lastStorageError: null,
  });
  useShopStore.setState({
    cart: createEmptyCart(),
    productFavorites: [],
    orders: [],
    hydrated: false,
    lastStorageError: null,
  });
  resetHeaderBridge();
}

describe('B06 + B07: Tinh hoa Ba Vì, Giỏ hàng & Đặt đơn mô phỏng', () => {
  beforeEach(() => {
    installMockStorage();
    resetAllStores();
    hydrateDeveloperBStores();
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    }
  });

  it('cung cấp đủ 3 nhóm trưng bày, 4 danh mục chuẩn, giá nguyên VNĐ và đúng 1 mặt hàng hết hàng mẫu', () => {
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
    const okAdd = useShopStore.getState().addToCart(scarf.id, scarf.stock);
    expect(okAdd.ok).toBe(true);

    const exceedAdd = useShopStore.getState().addToCart(scarf.id, 1);
    expect(exceedAdd.ok).toBe(false);
    expect(exceedAdd.error).toBe('exceeds-stock');
    expect(useShopStore.getState().cart.items[0].quantity).toBe(scarf.stock);
  });

  it('tính chính xác Tổng tiền sản phẩm và đồng bộ Header Bridge ngay cả khi chưa tạo hồ sơ', () => {
    const cake = PRODUCT_BY_SLUG['banh-sua-non-ba-vi']; // 55000
    const tea = PRODUCT_BY_SLUG['che-xanh-ba-trai-sao-tay']; // 145000

    useHeaderBridge.getState().syncDeveloperASummary({ destinationFavoritesCount: 2 });

    expect(useShopStore.getState().addToCart(cake.id, 2).ok).toBe(true);
    expect(useShopStore.getState().addToCart(tea.id, 1).ok).toBe(true);
    expect(useShopStore.getState().toggleProductFavorite(cake.id)).toEqual({
      ok: true,
      isFavorite: true,
    });

    const summary = calculateCartSummary(useShopStore.getState().cart);
    expect(summary.itemCount).toBe(3);
    expect(summary.subtotal).toBe(55000 * 2 + 145000);

    const bridgeState = useHeaderBridge.getState();
    expect(bridgeState.profileId).toBeNull();
    expect(bridgeState.cartCount).toBe(3);
    expect(bridgeState.productFavoritesCount).toBe(1);
    expect(bridgeState.destinationFavoritesCount).toBe(2);

    // Tạo hồ sơ Dev B sau đó vẫn giữ nguyên cartCount & productFavoritesCount
    useProfileStore.getState().createProfile({
      displayName: 'Khách Kiểm Thử',
      acceptedTerms: true,
    });
    expect(useHeaderBridge.getState().cartCount).toBe(3);
    expect(useHeaderBridge.getState().productFavoritesCount).toBe(1);
  });

  it('tạo đơn mô phỏng status=demo, xóa giỏ và giữ nguyên lịch sử sau reload', () => {
    const honey = PRODUCT_BY_SLUG['mat-ong-hoa-rung-tan-vien']; // 195000
    useShopStore.getState().addToCart(honey.id, 2);

    const badOrder = useShopStore.getState().placeDemoOrder({
      recipientName: 'A',
      phone: '123',
      address: 'HN',
      paymentMethod: 'Ví điện tử demo',
    });
    expect(badOrder.ok).toBe(false);
    expect(badOrder.error).toBe('invalid-customer');
    expect(useShopStore.getState().cart.items).toHaveLength(1);

    const placed = useShopStore.getState().placeDemoOrder({
      recipientName: 'Nguyễn Văn Demo',
      phone: '0900000000',
      address: 'Tản Lĩnh, Ba Vì (mẫu)',
      email: 'demo@example.com',
      paymentMethod: 'Chuyển khoản QR mô phỏng',
      note: 'Kiểm thử B07',
    });

    expect(placed.ok).toBe(true);
    expect(placed.order?.status).toBe('demo');
    expect(placed.order?.total).toBe(195000 * 2);
    expect(useShopStore.getState().cart.items).toHaveLength(0);
    expect(useHeaderBridge.getState().cartCount).toBe(0);

    // Giả lập tải lại trang bằng hydrate từ LocalStorage
    useShopStore.setState({
      cart: { items: [{ productId: honey.id, quantity: 1 }] },
      orders: [],
      hydrated: false,
    });
    hydrateDeveloperBStores();

    expect(useShopStore.getState().cart.items).toHaveLength(0);
    expect(useShopStore.getState().orders).toHaveLength(1);
    expect(useShopStore.getState().orders[0].total).toBe(390000);
  });

  it('rollback orders nếu bước xóa giỏ hàng gặp QuotaExceededError khi đặt đơn', () => {
    const cake = PRODUCT_BY_SLUG['banh-sua-non-ba-vi'];
    useShopStore.getState().addToCart(cake.id, 1);
    const snapshotBefore = globalThis.localStorage.getItem(STORAGE_KEYS.cart);

    // Cài mock storage lỗi ở lần setItem thứ 2 (lần 1: ghi orders, lần 2: xóa cart)
    const failingStore = installMockStorage({
      throwOnSet: new DOMException('Quota exceeded', 'QuotaExceededError'),
      failOnSetCallNumber: 2,
    });
    if (snapshotBefore) failingStore.set(STORAGE_KEYS.cart, snapshotBefore);

    const res = useShopStore.getState().placeDemoOrder({
      recipientName: 'Nguyễn Văn Demo',
      phone: '0900000000',
      address: 'Khu vực Ba Vì (mẫu)',
      paymentMethod: 'Ví điện tử demo',
    });

    expect(res.ok).toBe(false);
    expect(res.error).toBe('quota-exceeded');
    expect(useShopStore.getState().orders).toHaveLength(0);
    expect(useShopStore.getState().cart.items).toHaveLength(1);
    expect(useShopStore.getState().lastStorageError).toBe('quota-exceeded');
  });

  it('khôi phục an toàn khi dữ liệu LocalStorage của giỏ/đơn bị hỏng và đồng bộ qua storage event', () => {
    globalThis.localStorage.setItem(STORAGE_KEYS.cart, '{invalid json');
    globalThis.localStorage.setItem(STORAGE_KEYS.productFavorites, '["khong-ton-tai"]');
    globalThis.localStorage.setItem(STORAGE_KEYS.orders, '{"wrong":"shape"}');

    useShopStore.getState().hydrate();
    expect(useShopStore.getState().cart.items).toEqual([]);
    expect(useShopStore.getState().productFavorites).toEqual([]);
    expect(useShopStore.getState().orders).toEqual([]);

    const tea = PRODUCT_BY_SLUG['che-xanh-ba-trai-sao-tay'];
    globalThis.localStorage.setItem(
      STORAGE_KEYS.cart,
      JSON.stringify({ items: [{ productId: tea.id, quantity: 2 }] }),
    );
    handleStorageSyncEvent(STORAGE_KEYS.cart);
    expect(useHeaderBridge.getState().cartCount).toBe(2);
  });
});
