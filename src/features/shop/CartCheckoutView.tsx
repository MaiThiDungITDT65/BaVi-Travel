import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  Input,
  Media,
  PageHero,
  SectionHeading,
  Select,
  useToast,
} from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import { buildProductDetailRoute, ROUTES } from '../../constants';
import { DEMO_PAYMENT_METHODS, PRODUCT_CATEGORY_LABELS } from '../../data/productsData';
import { calculateCartSummary, useShopStore } from '../../stores/useShopStore';
import type { DemoOrder } from '../../types';
import { formatDateVi, formatPublicCode, formatVnd } from '../../utils';
import { ShopSubNav } from './ShopSubNav';

const PAYMENT_OPTIONS = DEMO_PAYMENT_METHODS.map((item) => ({
  value: item.value,
  label: item.label,
}));

export function CartCheckoutView() {
  const { showToast } = useToast();

  const cart = useShopStore((state) => state.cart);
  const orders = useShopStore((state) => state.orders);
  const lastStorageError = useShopStore((state) => state.lastStorageError);
  const clearStorageError = useShopStore((state) => state.clearStorageError);
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const removeFromCart = useShopStore((state) => state.removeFromCart);
  const clearCart = useShopStore((state) => state.clearCart);
  const placeDemoOrder = useShopStore((state) => state.placeDemoOrder);

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>(DEMO_PAYMENT_METHODS[0].value);
  const [formError, setFormError] = useState<string | null>(null);
  const [latestOrder, setLatestOrder] = useState<DemoOrder | null>(null);

  const summary = calculateCartSummary(cart);

  const handleStepQuantity = (productId: string, productName: string, nextQuantity: number) => {
    const res = updateQuantity(productId, nextQuantity);
    if (res.ok) return;

    if (res.error === 'exceeds-stock') {
      showToast({
        variant: 'warning',
        title: 'Đã đạt số lượng tối đa',
        description: `"${productName}" tối đa ${res.maxStock} sản phẩm.`,
      });
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể cập nhật số lượng',
      description: 'Không thể lưu thay đổi trên thiết bị này.',
    });
  };

  const handleRemoveItem = (productId: string, productName: string) => {
    const res = removeFromCart(productId);
    if (res.ok) {
      showToast({ variant: 'info', title: `Đã xóa "${productName}" khỏi giỏ` });
    }
  };

  const handleClearCart = () => {
    const res = clearCart();
    if (res.ok) {
      showToast({ variant: 'info', title: 'Đã làm trống giỏ hàng.' });
    }
  };

  const handleSubmitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const res = placeDemoOrder({
      recipientName,
      phone,
      address,
      email,
      note,
      paymentMethod,
    });

    if (!res.ok) {
      const message =
        res.validationMessage ??
        (res.error === 'empty-cart'
          ? 'Giỏ hàng đang trống. Hãy chọn ít nhất 1 sản vật trước khi gửi đơn.'
          : 'Không thể tạo đơn hàng lúc này. Vui lòng kiểm tra số lượng hoặc bộ nhớ trình duyệt.');
      setFormError(message);
      showToast({
        variant: 'warning',
        title: 'Chưa thể hoàn tất đơn hàng',
        description: message,
      });
      return;
    }

    if (res.order) {
      setLatestOrder(res.order);
      setNote('');
      showToast({
        variant: 'success',
        title: `Đã ghi nhận đơn hàng ${formatPublicCode(res.order.id)}`,
        description: `Tổng tiền sản phẩm: ${formatVnd(res.order.total)}`,
      });
    }
  };

  return (
    <>
      <PageHero
        eyebrow="GIỎ HÀNG & ĐẶT HÀNG"
        title="Giỏ hàng Tinh hoa Ba Vì"
        description="Kiểm tra sản vật đã chọn, điều chỉnh số lượng và gửi ghi nhận đơn hàng tham khảo."
        backgroundImage={ASSET_REGISTRY['shop.hero'].src}
        mood="craft"
      />
      <ShopSubNav />

      <Container className="bv-shop-section">
        <div className="bv-shop-stack">
          {lastStorageError ? (
            <div className="bv-shop-error-banner" role="alert">
              <strong>Bộ nhớ trình duyệt gặp lỗi ({lastStorageError}).</strong> Giỏ hàng và đơn hàng
              được giữ nguyên trạng thái an toàn gần nhất.{' '}
              <button
                type="button"
                onClick={clearStorageError}
                style={{
                  background: 'transparent',
                  border: 0,
                  color: 'inherit',
                  fontWeight: 700,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                Đóng
              </button>
            </div>
          ) : null}

          {latestOrder ? (
            <div className="bv-shop-success-banner" role="status" aria-live="polite">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                <Badge variant="green">Đã ghi nhận đơn hàng</Badge>
                <strong>Mã đơn: {formatPublicCode(latestOrder.id)}</strong>
              </div>
              <p style={{ margin: 0 }}>
                Đơn hàng đã được lưu trên thiết bị của bạn với tổng tiền sản phẩm{' '}
                <strong>{formatVnd(latestOrder.total)}</strong>. Tính năng thanh toán và giao nhận
                trực tuyến đang được hoàn thiện nên chưa phát sinh giao dịch thật.
              </p>
              <div>
                <ButtonLink to={ROUTES.SHOP} variant="secondary" size="sm">
                  Tiếp tục khám phá Tinh hoa Ba Vì
                </ButtonLink>
              </div>
            </div>
          ) : null}

          <div className="bv-shop-cart-grid">
            <div className="bv-shop-stack">
              <section aria-label="Danh sách sản phẩm trong giỏ">
                <SectionHeading
                  eyebrow="SẢN PHẨM ĐÃ CHỌN"
                  title={`Giỏ hàng của bạn (${summary.itemCount} sản phẩm)`}
                  action={
                    summary.lines.length > 0 ? (
                      <Button variant="ghost" size="sm" onClick={handleClearCart}>
                        Xóa toàn bộ giỏ
                      </Button>
                    ) : undefined
                  }
                />

                {summary.lines.length === 0 ? (
                  <div style={{ marginTop: 'var(--space-4)' }}>
                    <EmptyState
                      title="Giỏ hàng đang trống"
                      action={
                        <ButtonLink to={ROUTES.SHOP} variant="primary">
                          Khám phá Tinh hoa Ba Vì
                        </ButtonLink>
                      }
                    >
                      Hãy lựa chọn những đặc sản, nông sản hoặc sản phẩm thủ công yêu thích tại
                      gian hàng Tinh hoa Ba Vì.
                    </EmptyState>
                  </div>
                ) : (
                  <div className="bv-shop-cart-list" style={{ marginTop: 'var(--space-4)' }}>
                    {summary.lines.map(({ product, quantity, lineTotal }) => (
                      <div key={product.id} className="bv-shop-panel bv-shop-cart-item">
                        <div className="bv-shop-cart-thumb">
                          <Media
                            aspectRatio="4/3"
                            path={product.image_url}
                            variant={product.mood}
                            label={product.name}
                            showPlaceholderBadge={false}
                          />
                        </div>

                        <div className="bv-shop-cart-info">
                          <Link
                            to={buildProductDetailRoute(product.slug)}
                            className="bv-shop-cart-title"
                          >
                            {product.name}
                          </Link>
                          <div className="bv-shop-cart-meta">
                            {PRODUCT_CATEGORY_LABELS[product.category]} · Đơn giá{' '}
                            {typeof product.price === 'number' ? formatVnd(product.price) : 'Liên hệ'}
                          </div>
                          <div className="bv-shop-cart-meta">
                            Số lượng tham khảo: {product.stock}
                          </div>
                        </div>

                        <div className="bv-shop-cart-actions">
                          <div className="bv-shop-cart-line-total">{formatVnd(lineTotal)}</div>
                          <div className="bv-shop-cart-controls-row">
                            <div
                              className="bv-shop-stepper"
                              role="group"
                              aria-label={`Điều chỉnh số lượng ${product.name}`}
                            >
                              <button
                                type="button"
                                className="bv-shop-stepper-btn"
                                aria-label={`Giảm ${product.name}`}
                                onClick={() =>
                                  handleStepQuantity(product.id, product.name, quantity - 1)
                                }
                              >
                                -
                              </button>
                              <span className="bv-shop-stepper-value">{quantity}</span>
                              <button
                                type="button"
                                className="bv-shop-stepper-btn"
                                aria-label={`Tăng ${product.name}`}
                                disabled={quantity >= product.stock}
                                onClick={() =>
                                  handleStepQuantity(product.id, product.name, quantity + 1)
                                }
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              className="bv-shop-remove-btn"
                              aria-label={`Xóa ${product.name} khỏi giỏ`}
                              onClick={() => handleRemoveItem(product.id, product.name)}
                            >
                              <Trash2 size={16} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section aria-label="Lịch sử đơn hàng đã ghi nhận">
                <SectionHeading
                  eyebrow="LỊCH SỬ ĐƠN HÀNG"
                  title={`Đơn hàng đã ghi nhận (${orders.length})`}
                  description="Các đơn đặt hàng được lưu trực tiếp trên thiết bị của bạn."
                />

                {orders.length === 0 ? (
                  <div
                    className="bv-shop-panel bv-shop-panel--muted"
                    style={{ marginTop: 'var(--space-3)' }}
                  >
                    <p style={{ margin: 0, color: 'var(--color-ink-muted)', fontSize: 'var(--text-caption)' }}>
                      Chưa có đơn hàng nào được ghi nhận. Sau khi hoàn tất biểu mẫu bên cạnh, mã đơn
                      sẽ hiển thị tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="bv-shop-order-list" style={{ marginTop: 'var(--space-4)' }}>
                    {orders.map((order) => (
                      <div key={order.id} className="bv-shop-panel">
                        <div className="bv-shop-order-header">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                            <strong>{formatPublicCode(order.id)}</strong>
                            <Badge variant="ivory">Đã ghi nhận trên thiết bị</Badge>
                          </div>
                          <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-ink-muted)' }}>
                            {formatDateVi(order.createdAt)}
                          </span>
                        </div>

                        <div className="bv-shop-order-lines">
                          {(order.orderItems ?? []).map((line) => (
                            <div key={line.productId} className="bv-shop-order-line">
                              <span>
                                {line.productName} × {line.quantity}
                              </span>
                              <strong>{formatVnd(line.lineTotal)}</strong>
                            </div>
                          ))}
                        </div>

                        <div className="bv-shop-order-footer">
                          <span>
                            {order.customer
                              ? `${order.customer.recipientName} · ${order.customer.paymentMethod}`
                              : 'Khách đặt hàng'}
                          </span>
                          <strong style={{ color: 'var(--color-forest)' }}>
                            Tổng tiền sản phẩm: {formatVnd(order.total)}
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="bv-shop-panel bv-shop-panel--lg bv-shop-summary-box">
              <div>
                <Badge variant="ivory">Ghi nhận trên thiết bị</Badge>
                <h2
                  style={{
                    marginTop: '0.6rem',
                    marginBottom: '0.4rem',
                    fontFamily: 'var(--font-display)',
                    color: 'var(--color-forest)',
                    fontSize: '1.35rem',
                  }}
                >
                  Tóm tắt &amp; Đặt hàng
                </h2>
                <p style={{ margin: 0, fontSize: 'var(--text-caption)', color: 'var(--color-ink-muted)', lineHeight: 1.55 }}>
                  Đơn hàng hiện được lưu trên thiết bị để bạn tham khảo. Hệ thống chưa thu tiền trực
                  tuyến và chưa bao gồm phí vận chuyển phát sinh.
                </p>
              </div>

              <div className="bv-shop-summary-rows">
                <div className="bv-shop-summary-row">
                  <span>Số lượng sản phẩm</span>
                  <strong>{summary.itemCount}</strong>
                </div>
                <div className="bv-shop-summary-row is-total">
                  <span>Tổng tiền sản phẩm</span>
                  <span>{formatVnd(summary.subtotal)}</span>
                </div>
              </div>

              <form className="bv-shop-checkout-form" onSubmit={handleSubmitOrder} noValidate>
                <Input
                  label="Tên người nhận *"
                  placeholder="Ví dụ: Nguyễn Minh An"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  required
                />
                <Input
                  label="Số điện thoại liên hệ *"
                  placeholder="Ví dụ: 0912345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Input
                  label="Địa chỉ nhận hàng *"
                  placeholder="Ví dụ: Xã Tản Lĩnh, Ba Vì, Hà Nội"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                <Input
                  label="Email nhận thông báo (không bắt buộc)"
                  type="email"
                  placeholder="ten@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Select
                  label="Phương thức thanh toán dự kiến"
                  options={PAYMENT_OPTIONS}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <Input
                  label="Ghi chú đơn hàng"
                  placeholder="Ví dụ: Giao trong giờ hành chính"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />

                {formError ? (
                  <div className="bv-shop-error-banner" role="alert">
                    {formError}
                  </div>
                ) : null}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={summary.itemCount === 0}
                >
                  Xác nhận ghi nhận đơn hàng
                </Button>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
