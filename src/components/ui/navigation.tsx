import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { IconButton } from './primitives';

/* --------------------------------------------------------------------------
   Tabs (Accessible WAI-ARIA tablist with keyboard navigation)
   -------------------------------------------------------------------------- */
export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultValue?: string;
  value?: string;
  onChange?: (id: string) => void;
  variant?: 'underline' | 'editorial';
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  defaultValue,
  value,
  onChange,
  variant = 'underline',
  ariaLabel = 'Chuyển đổi nội dung',
  className = '',
}: TabsProps) {
  const baseId = useId();
  const [internalId, setInternalId] = useState(defaultValue ?? items[0]?.id ?? '');
  const activeId = value ?? internalId;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectTab = (id: string) => {
    if (value === undefined) setInternalId(id);
    onChange?.(id);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = items
      .map((item, idx) => (!item.disabled ? idx : -1))
      .filter((idx) => idx !== -1);
    if (!enabledIndices.length) return;

    const currentIdx = items.findIndex((i) => i.id === activeId);
    const pos = enabledIndices.indexOf(currentIdx);

    let targetIdx: number | null = null;
    if (e.key === 'ArrowRight') {
      targetIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (e.key === 'ArrowLeft') {
      targetIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === 'Home') {
      targetIdx = enabledIndices[0];
    } else if (e.key === 'End') {
      targetIdx = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIdx !== null) {
      e.preventDefault();
      const targetItem = items[targetIdx];
      selectTab(targetItem.id);
      tabRefs.current[targetIdx]?.focus();
    }
  };

  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  return (
    <div className={`bv-tabs bv-tabs-${variant} ${className}`.trim()}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="bv-tablist"
        onKeyDown={handleKeyDown}
      >
        {items.map((item, idx) => {
          const isSelected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              className={`bv-tab ${isSelected ? 'is-active' : ''}`}
              onClick={() => selectTab(item.id)}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && <span className="bv-tab-badge">{item.badge}</span>}
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="bv-tabpanel"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Carousel (Scroll-snap editorial horizontal showcase)
   -------------------------------------------------------------------------- */
export interface CarouselProps {
  items: ReactNode[];
  ariaLabel: string;
  itemWidth?: 'full' | 'editorial';
  className?: string;
}

export function Carousel({
  items,
  ariaLabel,
  itemWidth = 'editorial',
  className = '',
}: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  if (!items.length) return null;

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(index, items.length - 1));
    const child = track.children[clamped] as HTMLElement | undefined;
    if (!child) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({
      left: child.offsetLeft,
      behavior: reduced ? 'auto' : 'smooth',
    });
    setActiveSlide(clamped);
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || !track.children.length) return;
    let closestIdx = 0;
    let minDiff = Infinity;
    Array.from(track.children).forEach((child, idx) => {
      const diff = Math.abs((child as HTMLElement).offsetLeft - track.scrollLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = idx;
      }
    });
    setActiveSlide(closestIdx);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      className={`bv-carousel bv-carousel-${itemWidth} ${className}`.trim()}
    >
      <div className="bv-carousel-track" ref={trackRef} onScroll={handleScroll}>
        {items.map((item, idx) => (
          <div key={idx} className="bv-carousel-slide" aria-roledescription="slide">
            {item}
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="bv-carousel-bar">
          <div className="bv-carousel-dots" role="group" aria-label="Chọn mục hiển thị">
            {items.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Mục ${idx + 1} trên ${items.length}`}
                aria-current={idx === activeSlide ? 'true' : undefined}
                className={`bv-carousel-dot ${idx === activeSlide ? 'is-active' : ''}`}
                onClick={() => scrollToSlide(idx)}
              />
            ))}
          </div>
          <div className="bv-carousel-arrows">
            <IconButton
              aria-label="Mục trước"
              icon={<ChevronLeft size={18} />}
              variant="outline"
              disabled={activeSlide === 0}
              onClick={() => scrollToSlide(activeSlide - 1)}
            />
            <IconButton
              aria-label="Mục tiếp theo"
              icon={<ChevronRight size={18} />}
              variant="outline"
              disabled={activeSlide >= items.length - 1}
              onClick={() => scrollToSlide(activeSlide + 1)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
