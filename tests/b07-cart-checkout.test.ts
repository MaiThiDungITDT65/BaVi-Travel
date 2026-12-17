import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PRODUCT_BY_SLUG } from '../src/data/productsData';
import { STORAGE_KEYS } from '../src/services/storage';
import { resetHeaderBridge, useHeaderBridge } from '../src/stores/bridge';
import {
  calculateCartSummary,
  createEmptyCart,
  hydrateShopStore,
  useShopStore,
} from '../src/stores/useShopStore';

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

function resetCartTestState(): void {
  useShopStore.setState({
    cart: createEmptyCart(),
    productFavorites: [],
    orders: [],
    hydrated: false,
    lastStorageError: null,
  });
  resetHeaderBridge();
}

describe('B07: Giỏ hàng & Đặt đơn mô phỏng', () => {
  beforeEach(() => {
    installMockStorage();
    resetCartTestState();
    hydrateShopStore();
  });

  afterEach(() => {
    if (originalLocalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorageDescriptor);
    }
  });

  it('cập nhật số lượng trong giới hạn tồn kho và tính Tổng tiền sản phẩm nguyên VNĐ', () => {
    const cake = PRODUCT_BY_SLUG['banh-sua-non-ba-vi']; // 55000
    const honey = PRODUCT_BY_SLUG['mat-ong-hoa-rung-tan-vien']; // 195000

    useShopStore.getState().addToCart(cake.id, 1);
    useShopStore.getState().addToCart(honey.id, 1);
    expect(useShopStore.getState().updateQuantity(cake.id, 3).ok).toBe(true);

    const exceed = useShopStore.getState().updateQuantity(cake.id, cake.stock + 5);
    expect(exceed.ok).toBe(false);
    expect(exceed.error).toBe('exceeds-stock');

    const summary = calculateCartSummary(useShopStore.getState().cart);
    expect(summary.itemCount).toBe(4);
    expect(summary.subtotal).toBe(55000 * 3 + 195000);

    // Giảm về 0 hoặc xóa sản phẩm cập nhật lại Header Bridge
    expect(useShopStore.getState().updateQuantity(honey.id, 0).ok).toBe(true);
    expect(useHeaderBridge.getState().cartCount).toBe(3);

    expect(useShopStore.getState().clearCart().ok).toBe(true);
    expect(useHeaderBridge.getState().cartCount).toBe(0);
  });

  it('kiểm tra hợp lệ thông tin đặt đơn mô phỏng và tạo đơn status=demo giữ nguyên sau reload', () => {
    const honey = PRODUCT_BY_SLUG['mat-ong-hoa-rung-tan-vien'];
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
      note: 'Kiểm thử nhánh B07',
    });

    expect(placed.ok).toBe(true);
    expect(placed.order?.id).toMatch(/^DEMO-ORD-/);
    expect(placed.order?.status).toBe('demo');
    expect(placed.order?.total).toBe(195000 * 2);
    expect(useShopStore.getState().cart.items).toHaveLength(0);
    expect(useHeaderBridge.getState().cartCount).toBe(0);

    // Giả lập reload bằng hydrateShopStore()
    useShopStore.setState({
      cart: { items: [{ productId: honey.id, quantity: 1 }] },
      orders: [],
      hydrated: false,
    });
    hydrateShopStore();

    expect(useShopStore.getState().cart.items).toHaveLength(0);
    expect(useShopStore.getState().orders).toHaveLength(1);
    expect(useShopStore.getState().orders[0].total).toBe(390000);
  });

  it('rollback orders khi bước xóa giỏ gặp QuotaExceededError lúc đặt đơn', () => {
    const cake = PRODUCT_BY_SLUG['banh-sua-non-ba-vi'];
    useShopStore.getState().addToCart(cake.id, 1);
    const snapshotBefore = globalThis.localStorage.getItem(STORAGE_KEYS.cart);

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

  it('khôi phục an toàn khi LocalStorage của lịch sử đơn hàng bị hỏng', () => {
    globalThis.localStorage.setItem(STORAGE_KEYS.orders, '{"invalid":"shape"}');
    hydrateShopStore();
    expect(useShopStore.getState().orders).toEqual([]);
  });
});
