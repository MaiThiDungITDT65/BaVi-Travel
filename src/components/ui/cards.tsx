import type { ReactNode } from 'react';
import { ArrowUpRight, Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { MediaMood } from '../../config/assets';
import { Badge, Button, IconButton } from './primitives';
import { Media } from './media';

/* --------------------------------------------------------------------------
   DestinationCard
   Per customer spec: large 4:3 image, uppercase title, 1 intro sentence,
   favorite heart icon, and Explore / View Experience CTA.
   -------------------------------------------------------------------------- */
export interface DestinationCardProps {
  title: string;
  categoryLabel: string;
  description: string;
  to: string;
  ctaLabel?: string;
  imagePath?: string | null;
  mood?: MediaMood;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  meta?: string;
  featured?: boolean;
  className?: string;
}

export function DestinationCard({
  title,
  categoryLabel,
  description,
  to,
  ctaLabel = 'Khám phá ngay',
  imagePath,
  mood = 'forest',
  isFavorite = false,
  onToggleFavorite,
  meta,
  featured = false,
  className = '',
}: DestinationCardProps) {
  return (
    <article className={`bv-card bv-dest-card ${featured ? 'is-featured' : ''} ${className}`.trim()}>
      <div className="bv-card-media-wrap">
        <Link to={to} className="bv-card-media-link" aria-label={title}>
          <Media
            label={title}
            path={imagePath}
            variant={mood}
            aspectRatio="4/3"
            hoverZoom
          />
        </Link>
        {onToggleFavorite && (
          <div className="bv-card-fav">
            <IconButton
              aria-label={isFavorite ? `Bỏ lưu ${title}` : `Lưu ${title} vào yêu thích`}
              aria-pressed={isFavorite}
              variant="light"
              icon={
                <Heart
                  size={17}
                  fill={isFavorite ? 'currentColor' : 'none'}
                  className={isFavorite ? 'bv-heart-active' : ''}
                />
              }
              onClick={onToggleFavorite}
            />
          </div>
        )}
      </div>

      <div className="bv-card-body">
        <div className="bv-card-meta-row">
          <span className="eyebrow">{categoryLabel}</span>
          {meta && <span className="bv-card-meta">{meta}</span>}
        </div>
        <h3 className="bv-dest-title">
          <Link to={to}>{title}</Link>
        </h3>
        <p className="bv-card-desc">{description}</p>
        <div className="bv-card-footer">
          <Link to={to} className="text-link">
            <span>{ctaLabel}</span>
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------------
   ArticleCard (Ba Vì News)
   -------------------------------------------------------------------------- */
export interface ArticleCardProps {
  title: string;
  excerpt: string;
  date?: string;
  category?: string;
  to: string;
  imagePath?: string | null;
  imageAlt?: string;
  imageCaption?: ReactNode;
  mood?: MediaMood;
  layout?: 'vertical' | 'featured' | 'compact';
  className?: string;
}

export function ArticleCard({
  title,
  excerpt,
  date,
  category = 'Ba Vì News',
  to,
  imagePath,
  imageAlt = title,
  imageCaption,
  mood = 'news',
  layout = 'vertical',
  className = '',
}: ArticleCardProps) {
  return (
    <article className={`bv-card bv-article-card bv-article-${layout} ${className}`.trim()}>
      {layout !== 'compact' && (
        <div className="bv-card-media-wrap">
          <Link to={to} className="bv-card-media-link" aria-label={title}>
            <Media
              label={imageAlt}
              path={imagePath}
              variant={mood}
              aspectRatio={layout === 'featured' ? '16/9' : '16/10'}
            />
          </Link>
        </div>
      )}
      <div className="bv-card-body">
        <div className="bv-card-meta-row">
          <span className="eyebrow">{category}</span>
          {date && <span className="bv-card-meta">{date}</span>}
        </div>
        <h3 className="bv-article-title">
          <Link to={to}>{title}</Link>
        </h3>
        <p className="bv-card-desc">{excerpt}</p>
        {imageCaption}
        <div className="bv-card-footer">
          <Link to={to} className="text-link">
            <span>Đọc bài viết</span>
            <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------------
   ProductCard (Tinh hoa Ba Vì — simulation-safe display)
   -------------------------------------------------------------------------- */
export interface ProductCardProps {
  name: string;
  producer: string;
  price?: number | null;
  priceLabel?: string;
  category: string;
  inStock?: boolean;
  availabilityMode?: 'purchasable' | 'contact' | 'showcase';
  to: string;
  imagePath?: string | null;
  objectPosition?: string;
  mood?: MediaMood;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onAddToCart?: () => void;
  isSimulation?: boolean;
  className?: string;
}

function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} VNĐ`;
}

export function ProductCard({
  name,
  producer,
  price,
  priceLabel = 'Liên hệ',
  category,
  inStock = true,
  availabilityMode = 'purchasable',
  to,
  imagePath,
  objectPosition,
  mood = 'craft',
  isFavorite = false,
  onToggleFavorite,
  onAddToCart,
  isSimulation = true,
  className = '',
}: ProductCardProps) {
  const isPurchasable = availabilityMode === 'purchasable';
  const badgeLabel =
    availabilityMode === 'showcase'
      ? 'Trưng bày'
      : availabilityMode === 'contact'
        ? 'Liên hệ'
        : inStock
          ? 'Còn hàng'
          : 'Hết hàng';
  const badgeVariant =
    availabilityMode === 'showcase'
      ? 'ivory'
      : availabilityMode === 'contact'
        ? 'sunflower'
        : inStock
          ? 'forest'
          : 'outline';

  return (
    <article className={`bv-card bv-product-card ${className}`.trim()}>
      <div className="bv-card-media-wrap">
        <Link to={to} className="bv-card-media-link" aria-label={name}>
          <Media
            label={name}
            path={imagePath}
            objectPosition={objectPosition}
            variant={mood}
            aspectRatio="1/1"
            hoverZoom
          />
        </Link>
        <div className="bv-card-badges">
          <Badge variant={badgeVariant}>{badgeLabel}</Badge>
          {isSimulation && isPurchasable && <Badge variant="ivory">Tham khảo</Badge>}
        </div>
        {onToggleFavorite && (
          <div className="bv-card-fav">
            <IconButton
              aria-label={isFavorite ? `Bỏ thích ${name}` : `Lưu ${name}`}
              aria-pressed={isFavorite}
              variant="light"
              icon={
                <Heart
                  size={17}
                  fill={isFavorite ? 'currentColor' : 'none'}
                  className={isFavorite ? 'bv-heart-active' : ''}
                />
              }
              onClick={onToggleFavorite}
            />
          </div>
        )}
      </div>

      <div className="bv-card-body">
        <div className="bv-card-meta-row">
          <span className="eyebrow">{category}</span>
        </div>
        <h3 className="bv-product-title">
          <Link to={to}>{name}</Link>
        </h3>
        <p className="bv-product-producer">{producer}</p>
        <p className="bv-product-price">
          {typeof price === 'number' ? formatVnd(price) : priceLabel}
        </p>
        <div className={`bv-product-actions ${!isPurchasable || !onAddToCart ? 'is-single' : ''}`}>
          <Link to={to} className="button button-secondary button-sm bv-product-detail-btn">
            <span>Xem chi tiết</span>
          </Link>
          {isPurchasable && onAddToCart && (
            <Button
              variant="primary"
              size="sm"
              disabled={!inStock}
              leftIcon={<ShoppingBag size={14} aria-hidden />}
              onClick={onAddToCart}
            >
              Thêm giỏ
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
