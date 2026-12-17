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
import { buildProductDetailRoute, ROUTES } from '../../constants';
import { DEMO_PAYMENT_METHODS, PRODUCT_CATEGORY_LABELS } from '../../data/productsData';
import { useAuthStore } from '../../stores/useAuthStore';
import { calculateCartSummary, useShopStore } from '../../stores/useShopStore';
import type { DemoOrder } from '../../types';
import { formatDateVi, formatVnd } from '../../utils';
import { ShopSubNav } from './ShopSubNav';

const PAYMENT_OPTIONS = DEMO_PAYMENT_METHODS.map((item) => ({
  value: item.value,
  label: item.label,
}));

export function CartCheckoutView() {
  const { showToast } = useToast();
  const cloudUser = useAuthStore((s) => s.user);
  const isSupabaseConfigured = useAuthStore((s) => s.isConfigured);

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
        title: 'Đã đạt giới hạn tồn kho mô phỏng',
        description: `"${productName}" tối đa ${res.maxStock} sản phẩm.`,
      });
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể cập nhật số lượng',
      description: 'Lỗi lưu trữ LocalStorage.',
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
      showToast({ variant: 'info', title: 'Đã làm trống giỏ hàng mô phỏng.' });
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
          ? 'Giỏ hàng đang trống. Hãy chọn ít nhất 1 sản vật trước khi đặt đơn mô phỏng.'
          : 'Không thể tạo đơn hàng mô phỏng do lỗi kho hoặc LocalStorage.');
      setFormError(message);
      showToast({
        variant: 'warning',
        title: 'Chưa thể hoàn tất đơn mô phỏng',
        description: message,
      });
      return;
    }

    if (res.order) {
      setLatestOrder(res.order);
      setNote('');
      showToast({
        variant: 'success',
        title: `Đã tạo đơn mô phỏng ${res.order.id}`,
        description: `Tổng tiền sản phẩm: ${formatVnd(res.order.total)}`,
      });
    }
  };

  return (
    <>
      <PageHero
        eyebrow="GIỎ HÀNG & ĐẶT ĐƠN MÔ PHỎNG"
        title="Giỏ hàng Tinh hoa Ba Vì"
        description="Kiểm tra sản phẩm đã chọn, điều chỉnh số lượng theo tồn kho mẫu và hoàn tất đơn hàng demo lưu cục bộ trên trình duyệt."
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
                <Badge variant="green">Đơn hàng mô phỏng thành công</Badge>
                <strong>Mã đơn: {latestOrder.id}</strong>
              </div>
              <p style={{ margin: 0 }}>
                Đã lưu cục bộ trong lịch sử đơn hàng của thiết bị với trạng thái{' '}
                <strong>{latestOrder.status}</strong> và Tổng tiền sản phẩm{' '}
                <strong>{formatVnd(latestOrder.total)}</strong>. Không có giao dịch thanh toán hoặc
                vận chuyển thật nào được kích hoạt.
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
                  title={`Giỏ hàng mô phỏng (${summary.itemCount} sản phẩm)`}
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
                      title="Giỏ hàng mô phỏng đang trống"
                      action={
                        <ButtonLink to={ROUTES.SHOP} variant="primary">
                          Khám phá Tinh hoa Ba Vì
                        </ButtonLink>
                      }
                    >
                      Chọn một vài đặc sản, nông sản hoặc đồ thủ công ở Gian hàng để thử tính năng
                      giỏ hàng và đặt đơn demo.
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
                            {formatVnd(product.price)}
                          </div>
                          <div className="bv-shop-cart-meta">
                            Tồn kho mô phỏng: {product.stock}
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

              <section aria-label="Lịch sử đơn hàng mô phỏng">
                <SectionHeading
                  eyebrow="LƯU TRỮ TRÊN THIẾT BỊ"
                  title={`Lịch sử đơn hàng mô phỏng (${orders.length})`}
                  description="Các đơn đặt thử nghiệm được lưu cục bộ trên trình duyệt và giữ nguyên sau khi tải lại trang."
                />

                {orders.length === 0 ? (
                  <div
                    className="bv-shop-panel bv-shop-panel--muted"
                    style={{ marginTop: 'var(--space-3)' }}
                  >
                    <p style={{ margin: 0, color: 'var(--color-ink-muted)', fontSize: 'var(--text-caption)' }}>
                      Chưa có đơn hàng mô phỏng nào. Sau khi gửi biểu mẫu bên cạnh, mã đơn demo sẽ
                      hiển thị tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="bv-shop-order-list" style={{ marginTop: 'var(--space-4)' }}>
                    {orders.map((order) => (
                      <div key={order.id} className="bv-shop-panel">
                        <div className="bv-shop-order-header">
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                            <strong>{order.id}</strong>
                            <Badge variant="sunflower">Đơn mô phỏng (Demo)</Badge>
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
                              : 'Khách mô phỏng'}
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
                <Badge variant="sunflower">Chế độ đặt đơn mô phỏng</Badge>
                <h2
                  style={{
                    marginTop: '0.6rem',
                    marginBottom: '0.4rem',
                    fontFamily: 'var(--font-display)',
                    color: 'var(--color-forest)',
                    fontSize: '1.35rem',
                  }}
                >
                  Tóm tắt & Đặt hàng demo
                </h2>
                <p style={{ margin: 0, fontSize: 'var(--text-caption)', color: 'var(--color-ink-muted)', lineHeight: 1.55 }}>
                  Vui lòng nhập thông tin mẫu để thử nghiệm. Không thu tiền thật, không gửi dữ liệu
                  ra ngoài và chưa áp dụng phí vận chuyển hay thuế phát sinh.
                </p>
                {isSupabaseConfigured ? (
                  <p style={{ margin: '0.45rem 0 0', fontSize: 'var(--text-caption)', color: 'var(--color-forest)', lineHeight: 1.5 }}>
                    {cloudUser ? (
                      <>
                        Đang đồng bộ giỏ &amp; lịch sử đơn demo tới{' '}
                        <strong>{cloudUser.email}</strong>.
                      </>
                    ) : (
                      <>
                        Muốn lưu giỏ &amp; đơn sang máy khác?{' '}
                        <Link to={ROUTES.PASSPORT} style={{ fontWeight: 700, textDecoration: 'underline' }}>
                          Đăng nhập Supabase tại Dấu chân Ba Vì
                        </Link>
                        .
                      </>
                    )}
                  </p>
                ) : null}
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
                  label="Tên người nhận (mô phỏng) *"
                  placeholder="Ví dụ: Nguyễn Văn Demo"
                  hint="Có thể dùng tên gợi nhớ mẫu, không cần thông tin định danh thật."
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  required
                />
                <Input
                  label="Số điện thoại liên hệ (mô phỏng) *"
                  placeholder="Ví dụ: 0900000000"
                  hint="Nhập 8–15 chữ số mẫu để kiểm thử hợp lệ."
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Input
                  label="Địa chỉ nhận hàng (mô phỏng) *"
                  placeholder="Ví dụ: Khu vực Tản Lĩnh, Ba Vì (mẫu)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                <Input
                  label="Email nhận thông báo (mô phỏng)"
                  type="email"
                  placeholder="demo@example.com (không bắt buộc)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Select
                  label="Phương thức thanh toán mô phỏng"
                  options={PAYMENT_OPTIONS}
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <Input
                  label="Ghi chú đơn mô phỏng"
                  placeholder="Ví dụ: Giao thử khung giờ hành chính"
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
                  Hoàn tất đơn hàng mô phỏng
                </Button>
              </form>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
