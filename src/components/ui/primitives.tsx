import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Compass, Loader2 } from 'lucide-react';
import type { MediaMood } from '../../config/assets';
import { resolveAssetUrl } from '../../config/assets';

/* --------------------------------------------------------------------------
   Container
   -------------------------------------------------------------------------- */
export interface ContainerProps {
  children: ReactNode;
  size?: 'narrow' | 'default' | 'wide';
  as?: 'div' | 'section' | 'article';
  className?: string;
}

export function Container({
  children,
  size = 'default',
  as: Tag = 'div',
  className = '',
}: ContainerProps) {
  const sizeClass =
    size === 'narrow'
      ? 'container bv-container-narrow'
      : size === 'wide'
        ? 'container bv-container-wide'
        : 'container';
  return <Tag className={`${sizeClass} ${className}`.trim()}>{children}</Tag>;
}

/* --------------------------------------------------------------------------
   Button & ButtonLink & IconButton
   -------------------------------------------------------------------------- */
export type ButtonVariant = 'primary' | 'secondary' | 'light' | 'ghost' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  type = 'button',
  className = '',
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`button button-${variant} button-${size} ${fullWidth ? 'button-full' : ''} ${className}`.trim()}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="bv-spin" aria-hidden /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}

export interface ButtonLinkProps {
  to: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  showArrow?: boolean;
  className?: string;
  onClick?: () => void;
}

export function ButtonLink({
  to,
  children,
  variant = 'primary',
  size = 'md',
  showArrow = true,
  className = '',
  onClick,
}: ButtonLinkProps) {
  return (
    <Link
      className={`button button-${variant} button-${size} ${className}`.trim()}
      to={to}
      onClick={onClick}
    >
      <span>{children}</span>
      {showArrow && <ArrowUpRight size={17} className="button-arrow" aria-hidden />}
    </Link>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  'aria-label': string;
  icon: ReactNode;
  variant?: 'ghost' | 'outline' | 'solid' | 'light';
  size?: 'md' | 'lg';
  badgeCount?: number;
}

export function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  badgeCount,
  type = 'button',
  className = '',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={`bv-icon-btn bv-icon-btn-${variant} bv-icon-btn-${size} ${className}`.trim()}
      {...rest}
    >
      {icon}
      {typeof badgeCount === 'number' && badgeCount > 0 && (
        <span className="bv-icon-badge" aria-hidden="true">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      )}
    </button>
  );
}

/* --------------------------------------------------------------------------
   Badge
   -------------------------------------------------------------------------- */
export type BadgeVariant = 'forest' | 'green' | 'sunflower' | 'ivory' | 'outline' | 'simulation';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({
  children,
  variant = 'forest',
  size = 'sm',
  className = '',
}: BadgeProps) {
  return (
    <span className={`bv-badge bv-badge-${variant} bv-badge-${size} ${className}`.trim()}>
      {children}
    </span>
  );
}

/* --------------------------------------------------------------------------
   SectionHeading
   -------------------------------------------------------------------------- */
export interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  theme?: 'light' | 'dark';
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  theme = 'light',
  action,
  className = '',
}: SectionHeadingProps) {
  return (
    <div
      className={`section-heading bv-heading-${align} bv-heading-${theme} ${action ? 'bv-heading-has-action' : ''} ${className}`.trim()}
    >
      <div className="bv-heading-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {action && <div className="bv-heading-action">{action}</div>}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Breadcrumb
   -------------------------------------------------------------------------- */
export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  theme?: 'light' | 'dark';
  className?: string;
}

export function Breadcrumb({ items, theme = 'light', className = '' }: BreadcrumbProps) {
  if (!items.length) return null;
  return (
    <nav
      aria-label="Điều hướng phân cấp"
      className={`bv-breadcrumb bv-breadcrumb-${theme} ${className}`.trim()}
    >
      <ol>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`}>
              {item.to && !isLast ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
              )}
              {!isLast && <ChevronRight size={13} aria-hidden className="bv-breadcrumb-sep" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* --------------------------------------------------------------------------
   PageHero
   -------------------------------------------------------------------------- */
export interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  mood?: MediaMood;
  backgroundImage?: string | null;
}

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actions,
  mood = 'forest',
  backgroundImage,
}: PageHeroProps) {
  const resolvedBg = resolveAssetUrl(backgroundImage);

  return (
    <section className={`inner-hero inner-hero-${mood} ${resolvedBg ? 'inner-hero-has-image' : ''}`.trim()}>
      {resolvedBg ? (
        <>
          <div className="inner-hero-media" aria-hidden="true">
            <img className="media" src={resolvedBg} alt="" loading="eager" />
          </div>
          <div className="inner-hero-scrim" aria-hidden="true" />
        </>
      ) : (
        <div className="inner-hero-backdrop" aria-hidden="true">
          <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path
              d="M0 280 L190 190 L370 245 L580 120 L780 215 L1030 95 L1250 190 L1440 135 L1440 320 L0 320 Z"
              fill="currentColor"
              fillOpacity="0.06"
            />
            <path
              d="M0 300 L260 235 L490 270 L740 175 L980 250 L1210 165 L1440 225 L1440 320 L0 320 Z"
              fill="currentColor"
              fillOpacity="0.08"
            />
          </svg>
        </div>
      )}
      <Container className="inner-hero-content">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb items={breadcrumbs} theme="dark" className="inner-hero-breadcrumb" />
        )}
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="inner-hero-desc">{description}</p>
        {actions && <div className="inner-hero-actions">{actions}</div>}
      </Container>
    </section>
  );
}

/* --------------------------------------------------------------------------
   EmptyState
   -------------------------------------------------------------------------- */
export interface EmptyStateProps {
  title: string;
  children: ReactNode;
  eyebrow?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  children,
  eyebrow = 'TRẠNG THÁI MÔ PHỎNG / ĐANG PHÁT TRIỂN',
  icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`empty-state ${className}`.trim()}>
      <div className="empty-state-icon" aria-hidden="true">
        {icon ?? <Compass size={22} strokeWidth={1.5} />}
      </div>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p className="empty-state-body">{children}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Skeleton & LoadingState
   -------------------------------------------------------------------------- */
export interface SkeletonProps {
  variant?: 'text' | 'heading' | 'card' | 'media' | 'circle';
  width?: string;
  height?: string;
  lines?: number;
  className?: string;
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  className = '',
}: SkeletonProps) {
  if (variant === 'text' && lines > 1) {
    return (
      <div className={`bv-skeleton-group ${className}`.trim()} aria-hidden="true">
        {Array.from({ length: lines }).map((_, idx) => (
          <span
            key={idx}
            className="bv-skeleton bv-skeleton-text"
            style={{ width: idx === lines - 1 ? '72%' : width }}
          />
        ))}
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`bv-skeleton bv-skeleton-${variant} ${className}`.trim()}
      style={{ width, height }}
    />
  );
}

export interface LoadingStateProps {
  label?: string;
  steps?: string[];
  compact?: boolean;
  className?: string;
}

export function LoadingState({
  label = 'Đang chuẩn bị hành trình khám phá Ba Vì…',
  steps,
  compact = false,
  className = '',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`bv-loading ${compact ? 'bv-loading-compact' : ''} ${className}`.trim()}
    >
      <div className="bv-loading-emblem" aria-hidden="true">
        <span className="bv-loading-ring" />
        <Loader2 size={20} className="bv-spin" />
      </div>
      <div className="bv-loading-copy">
        <p className="bv-loading-label">{label}</p>
        {steps && steps.length > 0 && (
          <ul className="bv-loading-steps">
            {steps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
