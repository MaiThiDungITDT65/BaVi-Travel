import { create } from 'zustand';
import {
  DEMO_PAYMENT_METHODS,
  PRODUCT_BY_ID,
  RETIRED_PRODUCT_IDS,
  type ShopProduct,
} from '../data/productsData';

const RETIRED_PRODUCT_ID_SET = new Set(RETIRED_PRODUCT_IDS);

function isPurchasableProduct(product: ShopProduct): boolean {
  return (
    (product.availabilityMode ?? 'purchasable') === 'purchasable' &&
    typeof product.price === 'number' &&
    product.stock > 0
  );
}
import {
  readStorageSafe,
  STORAGE_KEYS,
  STORAGE_SCHEMA_VERSION,
  type StorageErrorCode,
  writeStorageSafe,
} from '../services/storage';
import type {
  Cart,
  CartItem,
  DemoOrder,
  DemoOrderCustomerInfo,
  DemoOrderItem,
  VndAmount,
} from '../types';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function createEmptyCart(): Cart {
  return {
    items: [],
  };
}

export function isValidCart(value: unknown): value is Cart {
  if (!isPlainObject(value) || !Array.isArray(value.items)) return false;
  if (value.updatedAt !== undefined && typeof value.updatedAt !== 'string') return false;

  const seenIds = new Set<string>();
  for (const item of value.items) {
    if (!isPlainObject(item)) return false;
    if (typeof item.productId !== 'string') return false;
    const product = PRODUCT_BY_ID[item.productId];
    if (!product || !isPurchasableProduct(product) || seenIds.has(item.productId)) return false;
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity)) return false;
    if (item.quantity < 1 || item.quantity > product.stock) return false;
    seenIds.add(item.productId);
  }
  return true;
}

/**
 * Safely migrates legacy carts stored before Phase 08.7 by stripping retired IDs
 * (`sp-07`, `sp-08`, `sp-10`, `sp-11`, `sp-12`) and non-purchasable items while keeping
 * valid selections intact.
 */
function unwrapStoragePayload(parsed: unknown): unknown | null {
  if (
    isPlainObject(parsed) &&
    'version' in parsed &&
    'data' in parsed &&
    typeof parsed.version === 'number'
  ) {
    if (parsed.version > STORAGE_SCHEMA_VERSION) return null;
    if (parsed.version === STORAGE_SCHEMA_VERSION) return parsed.data;
    return null;
  }
  return parsed;
}

function sanitizeCartShape(value: unknown): { cart: Cart; changed: boolean } | null {
  if (!isPlainObject(value) || !Array.isArray(value.items)) return null;
  if (value.updatedAt !== undefined && typeof value.updatedAt !== 'string') return null;

  const seenIds = new Set<string>();
  const kept: CartItem[] = [];
  let changed = false;

  for (const item of value.items) {
    if (!isPlainObject(item) || typeof item.productId !== 'string') return null;
    if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity)) return null;
    if (RETIRED_PRODUCT_ID_SET.has(item.productId)) {
      changed = true;
      continue;
    }
    const product = PRODUCT_BY_ID[item.productId];
    if (!product || !isPurchasableProduct(product)) {
      changed = true;
      continue;
    }
    if (seenIds.has(item.productId) || item.quantity < 1) {
      changed = true;
      continue;
    }
    const clampedQty = Math.min(item.quantity, product.stock);
    if (clampedQty !== item.quantity) changed = true;
    kept.push({ productId: item.productId, quantity: clampedQty });
    seenIds.add(item.productId);
  }

  return {
    cart: { items: kept, updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : undefined },
    changed,
  };
}

function sanitizeFavoritesShape(value: unknown): { favorites: string[]; changed: boolean } | null {
  if (!Array.isArray(value)) return null;
  const seen = new Set<string>();
  const kept: string[] = [];
  let changed = false;

  for (const item of value) {
    if (typeof item !== 'string') return null;
    if (RETIRED_PRODUCT_ID_SET.has(item)) {
      changed = true;
      continue;
    }
    if (!(item in PRODUCT_BY_ID) || seen.has(item)) {
      changed = true;
      continue;
    }
    seen.add(item);
    kept.push(item);
  }

  return { favorites: kept, changed };
}

export function isValidProductFavorites(value: unknown): value is string[] {
  if (!Array.isArray(value)) return false;
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string' || !(item in PRODUCT_BY_ID) || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return true;
}

function isValidCustomerInfo(value: unknown): value is DemoOrderCustomerInfo {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.recipientName === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.address === 'string' &&
    typeof value.paymentMethod === 'string' &&
    (value.email === undefined || typeof value.email === 'string') &&
    (value.note === undefined || typeof value.note === 'string')
  );
}

function isValidOrderItem(value: unknown): value is DemoOrderItem {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.productId === 'string' &&
    typeof value.productName === 'string' &&
    typeof value.unitPrice === 'number' &&
    Number.isInteger(value.unitPrice) &&
    value.unitPrice >= 0 &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    typeof value.lineTotal === 'number' &&
    Number.isInteger(value.lineTotal) &&
    value.lineTotal >= 0
  );
}

export function isValidDemoOrders(value: unknown): value is DemoOrder[] {
  if (!Array.isArray(value)) return false;
  return value.every((entry) => {
    if (!isPlainObject(entry)) return false;
    if (typeof entry.id !== 'string' || !entry.id.trim()) return false;
    if (entry.status !== 'demo') return false;
    if (typeof entry.createdAt !== 'string') return false;
    if (typeof entry.total !== 'number' || !Number.isInteger(entry.total) || entry.total < 0) {
      return false;
    }
    if (!Array.isArray(entry.items)) return false;
    const validRawItems = entry.items.every(
      (item) =>
        isPlainObject(item) &&
        typeof item.productId === 'string' &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1,
    );
    if (!validRawItems) return false;
    if (
      entry.orderItems !== undefined &&
      (!Array.isArray(entry.orderItems) || !entry.orderItems.every(isValidOrderItem))
    ) {
      return false;
    }
    if (entry.customer !== undefined && !isValidCustomerInfo(entry.customer)) {
      return false;
    }
    return true;
  });
}

export interface CartLineDetail {
  product: ShopProduct;
  quantity: number;
  lineTotal: VndAmount;
}

export interface CartSummary {
  itemCount: number;
  lineCount: number;
  subtotal: VndAmount;
  lines: CartLineDetail[];
}

export function calculateCartSummary(cart: Cart): CartSummary {
  const lines: CartLineDetail[] = [];
  let itemCount = 0;
  let subtotal = 0;

  for (const item of cart.items) {
    const product = PRODUCT_BY_ID[item.productId];
    if (!product || typeof product.price !== 'number') continue;
    const lineTotal = Math.round(product.price * item.quantity);
    itemCount += item.quantity;
    subtotal += lineTotal;
    lines.push({
      product,
      quantity: item.quantity,
      lineTotal,
    });
  }

  return {
    itemCount,
    lineCount: lines.length,
    subtotal,
    lines,
  };
}

export type ShopActionError =
  | StorageErrorCode
  | 'not-found'
  | 'out-of-stock'
  | 'exceeds-stock'
  | 'invalid-quantity'
  | 'empty-cart'
  | 'invalid-customer';

export interface ShopCartMutationResult {
  ok: boolean;
  error?: ShopActionError;
  availableToAdd?: number;
  maxStock?: number;
}

export interface ToggleFavoriteResult {
  ok: boolean;
  isFavorite?: boolean;
  error?: StorageErrorCode | 'not-found';
}

export interface PlaceDemoOrderResult {
  ok: boolean;
  order?: DemoOrder;
  error?: ShopActionError;
  validationMessage?: string;
}

function generateDemoOrderId(nowIso: string): string {
  const datePart = nowIso.slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `DEMO-ORD-${datePart}-${randomSuffix}`;
}

export function validateDemoCustomerInput(
  input: DemoOrderCustomerInfo,
): { ok: true; value: DemoOrderCustomerInfo } | { ok: false; message: string } {
  const recipientName = input.recipientName.trim();
  const phone = input.phone.trim();
  const digitsOnly = phone.replace(/[^\d]/g, '');
  const address = input.address.trim();
  const email = input.email?.trim() ?? '';
  const note = input.note?.trim() ?? '';
  const paymentMethod = input.paymentMethod.trim() || DEMO_PAYMENT_METHODS[0].value;

  if (recipientName.length < 2) {
    return { ok: false, message: 'Vui lòng nhập tên người nhận (tối thiểu 2 ký tự).' };
  }
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return {
      ok: false,
      message: 'Vui lòng nhập số điện thoại hợp lệ từ 8 đến 15 chữ số.',
    };
  }
  if (address.length < 5) {
    return { ok: false, message: 'Vui lòng nhập địa chỉ nhận hàng chi tiết hơn.' };
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return { ok: false, message: 'Email chưa đúng định dạng.' };
  }

  return {
    ok: true,
    value: {
      recipientName,
      phone,
      address,
      email: email || undefined,
      note: note || undefined,
      paymentMethod,
    },
  };
}

export interface ShopStoreState {
  cart: Cart;
  productFavorites: string[];
  orders: DemoOrder[];
  hydrated: boolean;
  lastStorageError: StorageErrorCode | null;
  hydrate: () => void;
  addToCart: (productId: string, quantity?: number) => ShopCartMutationResult;
  updateQuantity: (productId: string, quantity: number) => ShopCartMutationResult;
  removeFromCart: (productId: string) => ShopCartMutationResult;
  clearCart: () => ShopCartMutationResult;
  toggleProductFavorite: (productId: string) => ToggleFavoriteResult;
  placeDemoOrder: (customer: DemoOrderCustomerInfo) => PlaceDemoOrderResult;
  clearStorageError: () => void;
  resetShopForDemo: () => void;
}

export const useShopStore = create<ShopStoreState>((set, get) => ({
  cart: createEmptyCart(),
  productFavorites: [],
  orders: [],
  hydrated: false,
  lastStorageError: null,

  hydrate: () => {
    let migratedCart: Cart | null = null;
    let cartChanged = false;
    let cartParseError: StorageErrorCode | undefined;

    try {
      const rawCart =
        typeof globalThis !== 'undefined' && globalThis.localStorage
          ? globalThis.localStorage.getItem(STORAGE_KEYS.cart)
          : null;
      if (rawCart !== null) {
        const parsed: unknown = JSON.parse(rawCart);
        const payload = unwrapStoragePayload(parsed);
        const sanitized = payload !== null ? sanitizeCartShape(payload) : null;
        if (sanitized) {
          migratedCart = sanitized.cart;
          cartChanged = sanitized.changed;
        }
      }
    } catch {
      cartParseError = 'malformed-json';
    }

    const cartRes =
      migratedCart !== null
        ? { ok: true as const, value: migratedCart, error: undefined }
        : cartParseError
          ? { ok: false as const, value: createEmptyCart(), error: cartParseError }
          : readStorageSafe(STORAGE_KEYS.cart, {
              fallback: createEmptyCart(),
              validate: isValidCart,
            });

    if (cartRes.ok && cartChanged) {
      writeStorageSafe(STORAGE_KEYS.cart, cartRes.value);
    }

    let migratedFavs: string[] | null = null;
    let favChanged = false;
    let favParseError: StorageErrorCode | undefined;

    try {
      const rawFavs =
        typeof globalThis !== 'undefined' && globalThis.localStorage
          ? globalThis.localStorage.getItem(STORAGE_KEYS.productFavorites)
          : null;
      if (rawFavs !== null) {
        const parsed: unknown = JSON.parse(rawFavs);
        const payload = unwrapStoragePayload(parsed);
        const sanitized = payload !== null ? sanitizeFavoritesShape(payload) : null;
        if (sanitized) {
          migratedFavs = sanitized.favorites;
          favChanged = sanitized.changed;
        }
      }
    } catch {
      favParseError = 'malformed-json';
    }

    const favRes =
      migratedFavs !== null
        ? { ok: true as const, value: migratedFavs, error: undefined }
        : favParseError
          ? { ok: false as const, value: [] as string[], error: favParseError }
          : readStorageSafe(STORAGE_KEYS.productFavorites, {
              fallback: [] as string[],
              validate: isValidProductFavorites,
            });

    if (favRes.ok && favChanged) {
      writeStorageSafe(STORAGE_KEYS.productFavorites, favRes.value);
    }

    const ordersRes = readStorageSafe(STORAGE_KEYS.orders, {
      fallback: [] as DemoOrder[],
      validate: isValidDemoOrders,
    });

    const firstError =
      (!cartRes.ok ? cartRes.error : undefined) ??
      (!favRes.ok ? favRes.error : undefined) ??
      (!ordersRes.ok ? ordersRes.error : undefined) ??
      null;

    set({
      cart: cartRes.value,
      productFavorites: favRes.value,
      orders: ordersRes.value,
      hydrated: true,
      lastStorageError: firstError,
    });
  },

  addToCart: (productId, quantity = 1) => {
    const product = PRODUCT_BY_ID[productId];
    if (!product) {
      return { ok: false, error: 'not-found' };
    }
    if (!isPurchasableProduct(product)) {
      return { ok: false, error: 'out-of-stock', maxStock: 0, availableToAdd: 0 };
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { ok: false, error: 'invalid-quantity' };
    }

    const currentCart = get().cart;
    const existingItem = currentCart.items.find((item) => item.productId === productId);
    const currentQty = existingItem?.quantity ?? 0;
    const nextQty = currentQty + quantity;

    if (nextQty > product.stock) {
      return {
        ok: false,
        error: 'exceeds-stock',
        availableToAdd: Math.max(0, product.stock - currentQty),
        maxStock: product.stock,
      };
    }

    const nextItems: CartItem[] = existingItem
      ? currentCart.items.map((item) =>
          item.productId === productId ? { ...item, quantity: nextQty } : item,
        )
      : [...currentCart.items, { productId, quantity }];

    const nextCart: Cart = {
      items: nextItems,
      updatedAt: new Date().toISOString(),
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.cart, nextCart);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }

    set({ cart: nextCart, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  updateQuantity: (productId, quantity) => {
    const product = PRODUCT_BY_ID[productId];
    if (!product) {
      return { ok: false, error: 'not-found' };
    }
    if (!Number.isInteger(quantity)) {
      return { ok: false, error: 'invalid-quantity' };
    }
    if (quantity <= 0) {
      return get().removeFromCart(productId);
    }
    if (product.stock <= 0) {
      return { ok: false, error: 'out-of-stock', maxStock: 0 };
    }
    if (quantity > product.stock) {
      return { ok: false, error: 'exceeds-stock', maxStock: product.stock };
    }

    const currentCart = get().cart;
    const exists = currentCart.items.some((item) => item.productId === productId);
    const nextItems: CartItem[] = exists
      ? currentCart.items.map((item) =>
          item.productId === productId ? { ...item, quantity } : item,
        )
      : [...currentCart.items, { productId, quantity }];

    const nextCart: Cart = {
      items: nextItems,
      updatedAt: new Date().toISOString(),
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.cart, nextCart);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }

    set({ cart: nextCart, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  removeFromCart: (productId) => {
    const currentCart = get().cart;
    const nextCart: Cart = {
      items: currentCart.items.filter((item) => item.productId !== productId),
      updatedAt: new Date().toISOString(),
    };

    const writeRes = writeStorageSafe(STORAGE_KEYS.cart, nextCart);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }

    set({ cart: nextCart, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  clearCart: () => {
    const emptyCart: Cart = {
      items: [],
      updatedAt: new Date().toISOString(),
    };
    const writeRes = writeStorageSafe(STORAGE_KEYS.cart, emptyCart);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }
    set({ cart: emptyCart, hydrated: true, lastStorageError: null });
    return { ok: true };
  },

  toggleProductFavorite: (productId) => {
    if (!(productId in PRODUCT_BY_ID)) {
      return { ok: false, error: 'not-found' };
    }

    const current = get().productFavorites;
    const isCurrentlyFavorite = current.includes(productId);
    const nextFavorites = isCurrentlyFavorite
      ? current.filter((id) => id !== productId)
      : [...current, productId];

    const writeRes = writeStorageSafe(STORAGE_KEYS.productFavorites, nextFavorites);
    if (!writeRes.ok) {
      set({ lastStorageError: writeRes.error ?? 'write-failed' });
      return { ok: false, error: writeRes.error ?? 'write-failed' };
    }

    set({ productFavorites: nextFavorites, hydrated: true, lastStorageError: null });
    return { ok: true, isFavorite: !isCurrentlyFavorite };
  },

  placeDemoOrder: (customer) => {
    const currentCart = get().cart;
    if (currentCart.items.length === 0) {
      return { ok: false, error: 'empty-cart' };
    }

    const validatedCustomer = validateDemoCustomerInput(customer);
    if (!validatedCustomer.ok) {
      return {
        ok: false,
        error: 'invalid-customer',
        validationMessage: validatedCustomer.message,
      };
    }

    const orderItems: DemoOrderItem[] = [];
    for (const item of currentCart.items) {
      const product = PRODUCT_BY_ID[item.productId];
      if (!product) {
        return { ok: false, error: 'not-found' };
      }
      if (!product || !isPurchasableProduct(product) || typeof product.price !== 'number') {
        return { ok: false, error: 'out-of-stock', maxStock: 0 };
      }
      if (item.quantity > product.stock) {
        return { ok: false, error: 'exceeds-stock', maxStock: product.stock };
      }
      orderItems.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal: Math.round(product.price * item.quantity),
      });
    }

    const subtotal = orderItems.reduce((sum, line) => sum + line.lineTotal, 0);
    const nowIso = new Date().toISOString();
    const order: DemoOrder = {
      id: generateDemoOrderId(nowIso),
      items: currentCart.items.map((item) => ({ ...item })),
      orderItems,
      total: subtotal,
      customer: validatedCustomer.value,
      createdAt: nowIso,
      status: 'demo',
    };

    const previousOrders = get().orders;
    const nextOrders: DemoOrder[] = [order, ...previousOrders];

    const writeOrdersRes = writeStorageSafe(STORAGE_KEYS.orders, nextOrders);
    if (!writeOrdersRes.ok) {
      set({ lastStorageError: writeOrdersRes.error ?? 'write-failed' });
      return { ok: false, error: writeOrdersRes.error ?? 'write-failed' };
    }

    const emptyCart: Cart = {
      items: [],
      updatedAt: nowIso,
    };
    const clearCartRes = writeStorageSafe(STORAGE_KEYS.cart, emptyCart);
    if (!clearCartRes.ok) {
      try {
        writeStorageSafe(STORAGE_KEYS.orders, previousOrders);
      } catch {
        // Ignore secondary rollback error
      }
      set({ lastStorageError: clearCartRes.error ?? 'write-failed' });
      return { ok: false, error: clearCartRes.error ?? 'write-failed' };
    }

    set({
      cart: emptyCart,
      orders: nextOrders,
      hydrated: true,
      lastStorageError: null,
    });
    return { ok: true, order };
  },

  clearStorageError: () => set({ lastStorageError: null }),

  resetShopForDemo: () => {
    const emptyCart = createEmptyCart();
    writeStorageSafe(STORAGE_KEYS.cart, emptyCart);
    writeStorageSafe(STORAGE_KEYS.productFavorites, []);
    writeStorageSafe(STORAGE_KEYS.orders, []);
    set({
      cart: emptyCart,
      productFavorites: [],
      orders: [],
      hydrated: true,
      lastStorageError: null,
    });
  },
}));
