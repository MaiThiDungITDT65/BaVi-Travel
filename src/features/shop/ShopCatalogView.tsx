import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  EmptyState,
  ImageGallery,
  Input,
  Media,
  Modal,
  PageHero,
  ProductCard,
  SectionHeading,
  Select,
  useToast,
} from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import { buildProductDetailRoute, ROUTES } from '../../constants';
import {
  PRODUCT_CATEGORY_LABELS,
  PRODUCTS_CATALOG,
  SHOP_SHOWCASE_GROUPS,
  SHOP_SPECIALTY_SHOWCASE,
  type ShopProduct,
  type ShopShowcaseGroupId,
  type ShopSpecialtyShowcaseItem,
} from '../../data/productsData';
import { calculateCartSummary, useShopStore } from '../../stores/useShopStore';
import type { ProductCategory } from '../../types';
import { ShopSubNav } from './ShopSubNav';

type GroupFilter = 'all' | ShopShowcaseGroupId;
type CategoryFilter = 'all' | ProductCategory;
type AvailabilityFilter = 'all' | 'in-stock' | 'favorites';
type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

const CATEGORY_OPTIONS: Array<{ value: CategoryFilter; label: string }> = [
  { value: 'all', label: 'Tất cả danh mục' },
  { value: 'specialty', label: PRODUCT_CATEGORY_LABELS.specialty },
  { value: 'agriculture', label: PRODUCT_CATEGORY_LABELS.agriculture },
  { value: 'craft', label: PRODUCT_CATEGORY_LABELS.craft },
  { value: 'souvenir', label: PRODUCT_CATEGORY_LABELS.souvenir },
];

const AVAILABILITY_OPTIONS: Array<{ value: AvailabilityFilter; label: string }> = [
  { value: 'all', label: 'Tất cả sản vật' },
  { value: 'in-stock', label: 'Chỉ sản phẩm còn hàng' },
  { value: 'favorites', label: 'Đã yêu thích' },
];

const SORT_OPTIONS: Array<{ value: SortMode; label: string }> = [
  { value: 'featured', label: 'Gợi ý nổi bật' },
  { value: 'price-asc', label: 'Giá tham khảo tăng dần' },
  { value: 'price-desc', label: 'Giá tham khảo giảm dần' },
  { value: 'name-asc', label: 'Tên sản phẩm A–Z' },
];

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase();
}

function sortProducts(list: readonly ShopProduct[], mode: SortMode): ShopProduct[] {
  const copy = [...list];
  if (mode === 'price-asc') {
    return copy.sort((a, b) => {
      if (a.price === null && b.price === null) return a.name.localeCompare(b.name, 'vi');
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return a.price - b.price;
    });
  }
  if (mode === 'price-desc') {
    return copy.sort((a, b) => {
      if (a.price === null && b.price === null) return a.name.localeCompare(b.name, 'vi');
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return b.price - a.price;
    });
  }
  if (mode === 'name-asc') {
    return copy.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }
  return copy.sort((a, b) => {
    const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featDiff !== 0) return featDiff;
    const purchasableDiff =
      Number((b.availabilityMode ?? 'purchasable') === 'purchasable') -
      Number((a.availabilityMode ?? 'purchasable') === 'purchasable');
    if (purchasableDiff !== 0) return purchasableDiff;
    const stockDiff = Number(b.stock > 0) - Number(a.stock > 0);
    if (stockDiff !== 0) return stockDiff;
    return a.id.localeCompare(b.id);
  });
}

export function ShopCatalogView() {
  const { showToast } = useToast();
  const cart = useShopStore((state) => state.cart);
  const productFavorites = useShopStore((state) => state.productFavorites);
  const lastStorageError = useShopStore((state) => state.lastStorageError);
  const clearStorageError = useShopStore((state) => state.clearStorageError);
  const addToCart = useShopStore((state) => state.addToCart);
  const toggleProductFavorite = useShopStore((state) => state.toggleProductFavorite);

  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeSpecialty, setActiveSpecialty] = useState<ShopSpecialtyShowcaseItem | null>(null);

  const cartSummary = calculateCartSummary(cart);
  const favoriteSet = useMemo(() => new Set(productFavorites), [productFavorites]);

  const isDefaultBrowseView =
    groupFilter === 'all' &&
    categoryFilter === 'all' &&
    availabilityFilter === 'all' &&
    sortMode === 'featured' &&
    !searchQuery.trim();

  const filteredProducts = useMemo(() => {
    const query = normalizeSearch(searchQuery);
    const matching = PRODUCTS_CATALOG.filter((product) => {
      if (groupFilter !== 'all' && product.showcaseGroup !== groupFilter) return false;
      if (categoryFilter !== 'all' && product.category !== categoryFilter) return false;
      if (availabilityFilter === 'in-stock' && (product.stock <= 0 || (product.availabilityMode ?? 'purchasable') !== 'purchasable')) {
        return false;
      }
      if (availabilityFilter === 'favorites' && !favoriteSet.has(product.id)) return false;

      if (query) {
        const haystack = [
          product.name,
          product.subtitle,
          product.producer ?? '',
          product.originNote,
          PRODUCT_CATEGORY_LABELS[product.category],
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return sortProducts(matching, sortMode);
  }, [availabilityFilter, categoryFilter, favoriteSet, groupFilter, searchQuery, sortMode]);

  const handleResetFilters = () => {
    setGroupFilter('all');
    setCategoryFilter('all');
    setAvailabilityFilter('all');
    setSortMode('featured');
    setSearchQuery('');
  };

  const handleQuickAdd = (product: ShopProduct) => {
    const res = addToCart(product.id, 1);
    if (res.ok) {
      showToast({
        variant: 'success',
        title: `Đã thêm "${product.name}" vào giỏ`,
        description: 'Vào giỏ hàng để chỉnh số lượng hoặc gửi yêu cầu đặt hàng tham khảo.',
      });
      return;
    }

    if (res.error === 'out-of-stock') {
      showToast({
        variant: 'warning',
        title: 'Sản phẩm tạm hết hàng',
        description: `"${product.name}" hiện tạm hết hàng.`,
      });
      return;
    }

    if (res.error === 'exceeds-stock') {
      showToast({
        variant: 'warning',
        title: 'Đã đạt số lượng tối đa',
        description: `"${product.name}" hiện còn tối đa ${res.maxStock ?? product.stock} sản phẩm.`,
      });
      return;
    }

    showToast({
      variant: 'warning',
      title: 'Không thể cập nhật giỏ hàng',
      description: 'Bộ nhớ trình duyệt không ghi nhận được thay đổi.',
    });
  };

  const handleToggleFavorite = (product: ShopProduct) => {
    const res = toggleProductFavorite(product.id);
    if (!res.ok) {
      showToast({
        variant: 'warning',
        title: 'Không thể lưu yêu thích',
        description: 'Vui lòng kiểm tra dung lượng bộ nhớ trên thiết bị.',
      });
      return;
    }
    showToast({
      variant: 'info',
      title: res.isFavorite ? `Đã thích "${product.name}"` : `Đã bỏ thích "${product.name}"`,
    });
  };

  const renderProductCard = (product: ShopProduct) => {
    const mode = product.availabilityMode ?? 'purchasable';
    return (
      <ProductCard
        key={product.id}
        name={product.name}
        producer={product.producer ?? 'Cơ sở sản xuất Ba Vì'}
        price={product.price}
        priceLabel="Liên hệ"
        category={PRODUCT_CATEGORY_LABELS[product.category]}
        inStock={product.stock > 0}
        availabilityMode={mode}
        to={buildProductDetailRoute(product.slug)}
        imagePath={product.image_url}
        objectPosition={product.imageObjectPosition}
        mood={product.mood}
        isFavorite={favoriteSet.has(product.id)}
        onToggleFavorite={() => handleToggleFavorite(product)}
        onAddToCart={mode === 'purchasable' ? () => handleQuickAdd(product) : undefined}
        isSimulation={product.isSimulation}
      />
    );
  };

  return (
    <>
      <PageHero
        eyebrow="TINH HOA BA VÌ"
        title="Sản vật địa phương & Gian hàng xanh"
        description="Khám phá đặc sản sữa Ba Vì, nông sản Ba Trại và tinh hoa thủ công bản địa. Giá bán hiển thị mang tính tham khảo."
        backgroundImage={ASSET_REGISTRY['shop.hero'].src}
        mood="craft"
      />
      <ShopSubNav />

      <Container className="bv-shop-section">
        <div className="bv-shop-stack">
          <div className="bv-shop-panel bv-shop-panel--muted bv-shop-notice">
            <div className="bv-shop-notice-copy">
              <strong>Gian hàng trưng bày sản vật Ba Vì</strong>
              <p>
                Giá bán và số lượng hiển thị mang tính tham khảo. Tính năng thanh toán trực tuyến
                đang được hoàn thiện; đơn đặt hàng hiện chỉ được ghi nhận trên thiết bị của bạn.
              </p>
            </div>
            <div className="bv-shop-detail-actions">
              <Badge variant="sunflower" size="md">
                {PRODUCTS_CATALOG.length} sản vật giới thiệu
              </Badge>
              {cartSummary.itemCount > 0 ? (
                <ButtonLink to={ROUTES.CART} variant="primary" size="sm">
                  {`Vào giỏ hàng (${cartSummary.itemCount})`}
                </ButtonLink>
              ) : null}
            </div>
          </div>

          {lastStorageError ? (
            <div className="bv-shop-error-banner" role="alert">
              <strong>Bộ nhớ trình duyệt đang bị giới hạn ({lastStorageError}).</strong> Một số thao
              tác lưu giỏ hàng hoặc yêu thích chưa được ghi nhận.{' '}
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
                Đóng thông báo
              </button>
            </div>
          ) : null}

          <section aria-label="Ba nhóm trưng bày Tinh hoa Ba Vì">
            <div className="bv-shop-showcase-tabs">
              <button
                type="button"
                className={`bv-shop-group-tab ${groupFilter === 'all' ? 'is-active' : ''}`}
                aria-pressed={groupFilter === 'all'}
                onClick={() => setGroupFilter('all')}
              >
                <span className="bv-shop-group-tab-eyebrow">TOÀN BỘ GIAN HÀNG</span>
                <span className="bv-shop-group-tab-title">Tất cả 3 nhóm sản vật</span>
                <span className="bv-shop-group-tab-meta">
                  {PRODUCTS_CATALOG.length} sản vật
                </span>
              </button>

              {SHOP_SHOWCASE_GROUPS.map((group) => {
                const count = PRODUCTS_CATALOG.filter((p) => p.showcaseGroup === group.id).length;
                const active = groupFilter === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    className={`bv-shop-group-tab ${active ? 'is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setGroupFilter(group.id)}
                  >
                    <span className="bv-shop-group-tab-eyebrow">{group.eyebrow}</span>
                    <span className="bv-shop-group-tab-title">{group.title}</span>
                    <span className="bv-shop-group-tab-meta">{count} sản vật</span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="bv-shop-panel">
            <div className="bv-shop-mobile-search-row">
              <div className="bv-shop-search-wrap">
                <Input
                  label="Tìm kiếm sản vật"
                  placeholder="Bánh sữa, chè Ba Trại, miến dong..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                type="button"
                className={`bv-mobile-filter-toggle ${mobileFiltersOpen ? 'is-open' : ''}`}
                aria-expanded={mobileFiltersOpen}
                aria-controls="shop-filter-collapsible"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                <SlidersHorizontal size={16} aria-hidden />
                <span>Bộ lọc</span>
                {(categoryFilter !== 'all' || availabilityFilter !== 'all' || sortMode !== 'featured') && (
                  <span className="bv-mobile-filter-count">
                    {[categoryFilter !== 'all', availabilityFilter !== 'all', sortMode !== 'featured'].filter(Boolean).length}
                  </span>
                )}
              </button>
            </div>

            <div
              id="shop-filter-collapsible"
              className={`bv-shop-controls bv-shop-filter-collapsible ${mobileFiltersOpen ? 'is-open' : ''}`}
            >
              <Select
                label="Phân loại"
                options={CATEGORY_OPTIONS}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
              />
              <Select
                label="Trạng thái"
                options={AVAILABILITY_OPTIONS}
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
              />
              <Select
                label="Sắp xếp"
                options={SORT_OPTIONS}
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
              />
              <Button
                variant="secondary"
                size="md"
                onClick={handleResetFilters}
                disabled={isDefaultBrowseView}
              >
                Đặt lại
              </Button>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <EmptyState
              title="Chưa tìm thấy sản vật phù hợp"
              action={
                <Button variant="primary" onClick={handleResetFilters}>
                  Hiển thị toàn bộ sản vật
                </Button>
              }
            >
              Thử xóa bớt từ khóa tìm kiếm hoặc chuyển bộ lọc về Tất cả sản vật để xem đầy đủ 12 sản
              vật Ba Vì.
            </EmptyState>
          ) : isDefaultBrowseView ? (
            SHOP_SHOWCASE_GROUPS.map((group) => {
              const items = PRODUCTS_CATALOG.filter((p) => p.showcaseGroup === group.id);
              return (
                <section key={group.id} className="bv-shop-group-section" aria-label={group.title}>
                  <SectionHeading
                    eyebrow={group.eyebrow}
                    title={group.title}
                    description={group.description}
                  />
                  <div className="bv-catalog-grid">{items.map(renderProductCard)}</div>
                </section>
              );
            })
          ) : (
            <section className="bv-shop-group-section" aria-label="Kết quả lọc sản vật">
              <div className="bv-shop-results-bar">
                <p className="bv-shop-results-count">
                  Đang hiển thị <strong>{filteredProducts.length}</strong> /{' '}
                  {PRODUCTS_CATALOG.length} sản vật
                </p>
                <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                  Quay lại 3 nhóm trưng bày
                </Button>
              </div>
              <div className="bv-catalog-grid">{filteredProducts.map(renderProductCard)}</div>
            </section>
          )}

          <section className="bv-shop-group-section bv-shop-specialty-strip" aria-label="Khám phá sản vật bản địa">
            <SectionHeading
              eyebrow="TƯ LIỆU SẢN VẬT ĐỊA PHƯƠNG"
              title="Khám phá sản vật bản địa"
              description="Bộ ảnh tư liệu giới thiệu thêm đặc sản, nông sản và văn hóa thủ công truyền thống vùng núi Tản."
            />
            <div className="bv-specialty-showcase-grid">
              {SHOP_SPECIALTY_SHOWCASE.map((item) => {
                const leadPhoto = item.galleryItems[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="bv-specialty-tile"
                    onClick={() => setActiveSpecialty(item)}
                  >
                    <div className="bv-specialty-tile-media">
                      <Media
                        label={leadPhoto?.label ?? item.title}
                        path={leadPhoto?.path}
                        variant={item.mood}
                        aspectRatio="4/3"
                        hoverZoom
                      />
                      {item.galleryItems.length > 1 && (
                        <span className="bv-specialty-count">
                          {item.galleryItems.length} ảnh
                        </span>
                      )}
                    </div>
                    <div className="bv-specialty-tile-body">
                      <span className="eyebrow">{item.groupLabel}</span>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                      <small>{item.note}</small>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </Container>

      <Modal
        open={Boolean(activeSpecialty)}
        onClose={() => setActiveSpecialty(null)}
        title={activeSpecialty?.title ?? 'Sản vật địa phương'}
        description={activeSpecialty?.description}
        size="lg"
      >
        {activeSpecialty && (
          <ImageGallery
            items={activeSpecialty.galleryItems}
            aspectRatio="16/9"
            allowLightbox={false}
          />
        )}
      </Modal>
    </>
  );
}
