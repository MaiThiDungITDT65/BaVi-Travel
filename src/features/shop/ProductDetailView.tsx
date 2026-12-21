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
import { ASSET_REGISTRY } from '../../config/assets';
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
          description="Liên kết sản phẩm không khớp với danh mục sản vật hiện có."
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
            Vui lòng trở về danh mục Tinh hoa Ba Vì để chọn sản vật khác.
          </EmptyState>
        </Container>
      </>
    );
  }

  const isPurchasable = (product.availabilityMode ?? 'purchasable') === 'purchasable';
  const isShowcase = product.availabilityMode === 'showcase';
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
        description: 'Sản phẩm này hiện tạm hết hàng.',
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
        title: 'Đã đạt số lượng tối đa',
        description:
          inCartQuantity > 0
            ? `Giỏ hàng đã có ${inCartQuantity}/${product.stock} sản phẩm.`
            : `Hiện chỉ còn ${product.stock} sản phẩm.`,
      });
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể thêm vào giỏ hàng',
      description: 'Vui lòng kiểm tra bộ nhớ trên thiết bị.',
    });
  };

  const handleBuyNow = () => {
    if (product.stock <= 0) {
      showToast({
        variant: 'warning',
        title: 'Sản phẩm tạm hết hàng',
        description: 'Sản phẩm tạm hết hàng, chưa thể đặt mua.',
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
      description: 'Vui lòng kiểm tra lại số lượng sản phẩm.',
    });
  };

  const handleToggleFavorite = () => {
    const res = toggleProductFavorite(product.id);
    if (!res.ok) {
      showToast({
        variant: 'warning',
        title: 'Không thể lưu yêu thích',
        description: 'Không thể lưu yêu thích trên thiết bị này.',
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
        backgroundImage={ASSET_REGISTRY['shop.hero'].src}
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
                {isShowcase ? (
                  <Badge variant="ivory">Trưng bày giới thiệu</Badge>
                ) : !isPurchasable ? (
                  <Badge variant="sunflower">Liên hệ xác nhận</Badge>
                ) : product.stock > 0 ? (
                  <Badge variant="green">{`Còn ${product.stock} sản phẩm`}</Badge>
                ) : (
                  <Badge variant="outline">Tạm hết hàng</Badge>
                )}
                {isPurchasable && <Badge variant="ivory">Giá tham khảo</Badge>}
              </div>

              <div className="bv-shop-detail-price">
                {typeof product.price === 'number' ? formatVnd(product.price) : 'Liên hệ'}
              </div>

              <p className="bv-shop-detail-origin">{product.description}</p>
              <p className="bv-shop-detail-origin">{product.originNote}</p>

              <div className="bv-shop-panel bv-shop-panel--sm bv-shop-panel--muted bv-shop-supplier-box">
                <strong>{product.producer ?? supplier?.name ?? 'Cơ sở sản xuất Ba Vì'}</strong>
                <p>{supplier?.address ?? 'Khu vực Ba Vì, Hà Nội'}</p>
                {supplier?.contactNote ? <p>{supplier.contactNote}</p> : null}
              </div>

              {isPurchasable ? (
                <>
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
                        ? 'Sản phẩm tạm hết hàng.'
                        : inCartQuantity > 0
                          ? `Trong giỏ đã có ${inCartQuantity} · Có thể thêm tối đa ${remainingStock}`
                          : `Số lượng tham khảo: ${product.stock}`}
                    </span>
                  </div>

                  <div className="bv-shop-detail-actions">
                    <Button
                      variant="primary"
                      size="md"
                      disabled={product.stock <= 0}
                      onClick={handleBuyNow}
                    >
                      Đặt mua ngay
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
                </>
              ) : (
                <div className="bv-shop-detail-actions">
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
                    <span>{isFavorite ? 'Đã thích' : 'Lưu yêu thích'}</span>
                  </Button>
                  <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-ink-muted)', alignSelf: 'center' }}>
                    {isShowcase
                      ? 'Sản phẩm trưng bày giới thiệu - chưa mở đặt hàng trực tuyến.'
                      : 'Chưa xác nhận giá và tồn kho - vui lòng liên hệ cơ sở.'}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bv-shop-panel bv-shop-panel--lg bv-shop-panel--muted">
            <SectionHeading
              eyebrow="THÔNG TIN CHI TIẾT"
              title="Quy cách & gợi ý bảo quản"
              description="Thông số tham khảo dành cho du khách; thông tin chính thức sẽ được cập nhật khi đối tác xác nhận."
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
                <dd>{product.certification ?? 'Đang cập nhật thông tin từ đơn vị cung cấp.'}</dd>
              </div>
              <div className="bv-shop-spec-item">
                <dt>Hình thức đặt hàng</dt>
                <dd>Ghi nhận đơn đặt hàng trên thiết bị (chưa kết nối thanh toán trực tuyến).</dd>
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
                {relatedProducts.map((item) => {
                  const itemMode = item.availabilityMode ?? 'purchasable';
                  return (
                    <ProductCard
                      key={item.id}
                      name={item.name}
                      producer={item.producer ?? 'Cơ sở sản xuất Ba Vì'}
                      price={item.price}
                      priceLabel="Liên hệ"
                      category={PRODUCT_CATEGORY_LABELS[item.category]}
                      inStock={item.stock > 0}
                      availabilityMode={itemMode}
                      to={buildProductDetailRoute(item.slug)}
                      imagePath={item.image_url}
                      objectPosition={item.imageObjectPosition}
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
                      onAddToCart={
                        itemMode === 'purchasable'
                          ? () => {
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
                                      : 'Đã đạt số lượng tối đa',
                                });
                              }
                            }
                          : undefined
                      }
                      isSimulation={item.isSimulation}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </Container>
    </>
  );
}
