import { useEffect, useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  ImageGallery,
  PageHero,
  ProductCard,
  SectionHeading,
  useToast,
} from '../../components/ui';
import { buildProductDetailRoute, ROUTES } from '../../constants';
import {
  getRelatedProducts,
  PRODUCT_BY_SLUG,
  PRODUCT_CATEGORY_LABELS,
  SUPPLIER_BY_ID,
} from '../../data/productsData';
import { useShopStore } from '../../stores/useShopStore';
import { formatVnd } from '../../utils';
import { ShopSubNav } from './ShopSubNav';

export function ProductDetailView() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const cart = useShopStore((state) => state.cart);
  const productFavorites = useShopStore((state) => state.productFavorites);
  const addToCart = useShopStore((state) => state.addToCart);
  const toggleProductFavorite = useShopStore((state) => state.toggleProductFavorite);

  const product = slug ? PRODUCT_BY_SLUG[decodeURIComponent(slug)] : undefined;
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [slug]);

  if (!product) {
    return (
      <>
        <PageHero
          eyebrow="TINH HOA BA VÌ"
          title="Không tìm thấy sản vật"
          description="Liên kết sản phẩm không khớp với danh mục mô phỏng hiện có."
          mood="craft"
        />
        <ShopSubNav />
        <Container className="bv-shop-section">
          <EmptyState
            title="Sản vật này không có trong danh mục"
            action={
              <ButtonLink to={ROUTES.SHOP} variant="primary">
                Quay lại Gian hàng Tinh hoa
              </ButtonLink>
            }
          >
            Vui lòng trở về danh mục Tinh hoa Ba Vì để chọn sản phẩm mô phỏng khác.
          </EmptyState>
        </Container>
      </>
    );
  }

  const supplier = product.supplierId ? SUPPLIER_BY_ID[product.supplierId] : undefined;
  const inCartQuantity =
    cart.items.find((item) => item.productId === product.id)?.quantity ?? 0;
  const remainingStock = Math.max(0, product.stock - inCartQuantity);
  const maxStepQuantity = Math.max(1, remainingStock);
  const effectiveQuantity = remainingStock > 0 ? Math.min(quantity, maxStepQuantity) : 0;
  const isFavorite = productFavorites.includes(product.id);
  const relatedProducts = getRelatedProducts(product, 3);

  const handleAddCurrent = () => {
    if (product.stock <= 0) {
      showToast({
        variant: 'warning',
        title: 'Sản phẩm tạm hết hàng',
        description: 'Tồn kho mô phỏng của mặt hàng này đang bằng 0.',
      });
      return;
    }

    const res = addToCart(product.id, effectiveQuantity || 1);
    if (res.ok) {
      showToast({
        variant: 'success',
        title: `Đã thêm ${effectiveQuantity} sản phẩm vào giỏ`,
        description: product.name,
      });
      setQuantity(1);
      return;
    }

    if (res.error === 'exceeds-stock') {
      showToast({
        variant: 'warning',
        title: 'Vượt quá tồn kho mô phỏng',
        description:
          inCartQuantity > 0
            ? `Giỏ hàng đã có ${inCartQuantity}/${product.stock} sản phẩm.`
            : `Kho mô phỏng chỉ còn ${product.stock} sản phẩm.`,
      });
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể thêm vào giỏ hàng',
      description: 'Vui lòng kiểm tra bộ nhớ LocalStorage.',
    });
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      showToast({
        variant: 'warning',
        title: 'Sản phẩm tạm hết hàng',
        description: 'Không thể đặt đơn mô phỏng với mặt hàng có tồn kho bằng 0.',
      });
      return;
    }

    if (remainingStock === 0 && inCartQuantity > 0) {
      navigate(ROUTES.CART);
      return;
    }

    const res = addToCart(product.id, effectiveQuantity || 1);
    if (res.ok) {
      navigate(ROUTES.CART);
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể chuyển tới giỏ hàng',
      description: 'Vui lòng kiểm tra lại số lượng tồn kho mô phỏng.',
    });
  };

  const handleToggleFavorite = () => {
    const res = toggleProductFavorite(product.id);
    if (!res.ok) {
      showToast({
        variant: 'warning',
        title: 'Không thể lưu yêu thích',
        description: 'Lỗi ghi nhận LocalStorage.',
      });
      return;
    }
    showToast({
      variant: 'info',
      title: res.isFavorite ? 'Đã thêm vào danh sách yêu thích' : 'Đã bỏ khỏi yêu thích',
    });
  };

  return (
    <>
      <PageHero
        eyebrow={PRODUCT_CATEGORY_LABELS[product.category]}
        title={product.name}
        description={product.subtitle}
        mood={product.mood}
      />
      <ShopSubNav />

      <Container className="bv-shop-section">
        <div className="bv-shop-stack">
          <nav className="bv-shop-breadcrumb" aria-label="Đường dẫn sản phẩm">
            <Link to={ROUTES.SHOP}>Tinh hoa Ba Vì</Link>
            <span aria-hidden="true">/</span>
            <span>{PRODUCT_CATEGORY_LABELS[product.category]}</span>
            <span aria-hidden="true">/</span>
            <span>{product.name}</span>
          </nav>

          <div className="bv-shop-detail-grid">
            <div className="bv-shop-detail-panel">
              <ImageGallery
                key={product.id}
                items={product.galleryItems}
                aspectRatio="4/3"
                allowLightbox
              />
            </div>

            <div className="bv-shop-panel bv-shop-panel--lg bv-shop-detail-panel">
              <div className="bv-shop-badges">
                <Badge variant="forest">{PRODUCT_CATEGORY_LABELS[product.category]}</Badge>
                {product.stock > 0 ? (
                  <Badge variant="green">{`Còn ${product.stock} (mô phỏng)`}</Badge>
                ) : (
                  <Badge variant="outline">Hết hàng tạm thời</Badge>
                )}
                <Badge variant="sunflower">Dữ liệu mô phỏng</Badge>
              </div>

              <div className="bv-shop-detail-price">{formatVnd(product.price)}</div>

              <p className="bv-shop-detail-origin">{product.description}</p>
              <p className="bv-shop-detail-origin">{product.originNote}</p>

              <div className="bv-shop-panel bv-shop-panel--sm bv-shop-panel--muted bv-shop-supplier-box">
                <strong>{supplier?.name ?? product.producer ?? 'Đơn vị cung cấp mô phỏng'}</strong>
                <p>{supplier?.address ?? 'Huyện Ba Vì (dữ liệu mô phỏng)'}</p>
                {supplier?.contactNote ? <p>{supplier.contactNote}</p> : null}
              </div>

              <div className="bv-shop-qty-row">
                <div className="bv-shop-stepper" role="group" aria-label="Chọn số lượng sản phẩm">
                  <button
                    type="button"
                    className="bv-shop-stepper-btn"
                    aria-label="Giảm số lượng"
                    disabled={remainingStock <= 0 || effectiveQuantity <= 1}
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  >
                    -
                  </button>
                  <span className="bv-shop-stepper-value" aria-live="polite">
                    {remainingStock > 0 ? effectiveQuantity : 0}
                  </span>
                  <button
                    type="button"
                    className="bv-shop-stepper-btn"
                    aria-label="Tăng số lượng"
                    disabled={remainingStock <= 0 || effectiveQuantity >= maxStepQuantity}
                    onClick={() => setQuantity((prev) => Math.min(maxStepQuantity, prev + 1))}
                  >
                    +
                  </button>
                </div>

                <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-ink-muted)' }}>
                  {product.stock <= 0
                    ? 'Sản phẩm tạm hết trong kho mô phỏng.'
                    : inCartQuantity > 0
                      ? `Trong giỏ đã có ${inCartQuantity} · Có thể thêm tối đa ${remainingStock}`
                      : `Tồn kho mô phỏng: ${product.stock}`}
                </span>
              </div>

              <div className="bv-shop-detail-actions">
                <Button
                  variant="primary"
                  size="md"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                >
                  Mua ngay (mô phỏng)
                </Button>
                <Button
                  variant="accent"
                  size="md"
                  disabled={product.stock <= 0 || remainingStock <= 0}
                  onClick={handleAddCurrent}
                >
                  <ShoppingBag size={16} aria-hidden="true" />
                  <span>Thêm vào giỏ hàng</span>
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  aria-pressed={isFavorite}
                  onClick={handleToggleFavorite}
                >
                  <Heart
                    size={16}
                    aria-hidden="true"
                    fill={isFavorite ? 'currentColor' : 'none'}
                  />
                  <span>{isFavorite ? 'Đã thích' : 'Yêu thích'}</span>
                </Button>
              </div>
            </div>
          </div>

          <div className="bv-shop-panel bv-shop-panel--lg bv-shop-panel--muted">
            <SectionHeading
              eyebrow="THÔNG TIN CHI TIẾT MÔ PHỎNG"
              title="Quy cách & gợi ý bảo quản"
              description="Thông số bên dưới dùng cho mục đích trình diễn; dữ liệu chính thức sẽ được cập nhật khi khách hàng cung cấp."
            />
            <dl className="bv-shop-specs-grid" style={{ marginTop: 'var(--space-4)' }}>
              <div className="bv-shop-spec-item">
                <dt>Thành phần / Chất liệu</dt>
                <dd>{product.ingredients ?? 'Đang cập nhật từ đơn vị cung cấp.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Quy cách đóng gói</dt>
                <dd>{product.packaging ?? 'Đang cập nhật quy cách.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Khối lượng / Kích thước</dt>
                <dd>{product.weight ?? 'Đang cập nhật.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Hướng dẫn bảo quản</dt>
                <dd>{product.storageGuide ?? 'Bảo quản nơi khô thoáng.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Ghi chú chứng nhận</dt>
                <dd>{product.certification ?? 'Dữ liệu mô phỏng demo.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Trạng thái giao dịch</dt>
                <dd>Chỉ hỗ trợ giỏ hàng và đặt đơn mô phỏng trên trình duyệt (status: demo).</dd>
              </div>
            </dl>
          </div>

          {relatedProducts.length > 0 ? (
            <section className="bv-shop-group-section" aria-label="Sản vật liên quan">
              <SectionHeading
                eyebrow="GỢI Ý CÙNG NHÓM"
                title="Sản vật Ba Vì liên quan"
                description="Khám phá thêm đặc sản, nông sản hoặc đồ thủ công cùng nhóm."
              />
              <div className="bv-shop-related-grid">
                {relatedProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    name={item.name}
                    producer={item.producer ?? 'Đơn vị Ba Vì (mô phỏng)'}
                    price={item.price}
                    category={PRODUCT_CATEGORY_LABELS[item.category]}
                    inStock={item.stock > 0}
                    to={buildProductDetailRoute(item.slug)}
                    imagePath={item.image_url}
                    mood={item.mood}
                    isFavorite={productFavorites.includes(item.id)}
                    onToggleFavorite={() => {
                      const res = toggleProductFavorite(item.id);
                      if (res.ok) {
                        showToast({
                          variant: 'info',
                          title: res.isFavorite
                            ? `Đã thích "${item.name}"`
                            : `Đã bỏ thích "${item.name}"`,
                        });
                      }
                    }}
                    onAddToCart={() => {
                      const res = addToCart(item.id, 1);
                      if (res.ok) {
                        showToast({
                          variant: 'success',
                          title: `Đã thêm "${item.name}" vào giỏ`,
                        });
                      } else {
                        showToast({
                          variant: 'warning',
                          title:
                            res.error === 'out-of-stock'
                              ? 'Sản phẩm tạm hết hàng'
                              : 'Đã đạt giới hạn tồn kho mô phỏng',
                        });
                      }
                    }}
                    isSimulation={item.isSimulation}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </Container>
    </>
  );
}
