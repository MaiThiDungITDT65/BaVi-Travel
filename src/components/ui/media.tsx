import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, Mountain, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { preservesImageFrame, resolveAssetUrl, type AssetAttribution, type MediaMood } from '../../config/assets';
import { IconButton } from './primitives';
import { Modal } from './overlays';

/* --------------------------------------------------------------------------
   Media (Centralized image / video + curated editorial fallback art)
   -------------------------------------------------------------------------- */
export type MediaAspectRatio = '16/9' | '16/10' | '4/3' | '4/5' | '3/4' | '21/9' | '1/1' | 'auto';

export interface MediaProps {
  label: string;
  path?: string | null;
  videoPath?: string | null;
  posterPath?: string | null;
  autoPlayOnView?: boolean;
  preferUnmuted?: boolean;
  variant?: MediaMood;
  aspectRatio?: MediaAspectRatio;
  objectPosition?: string;
  objectFit?: 'cover' | 'contain';
  imageSize?: { width: number; height: number };
  caption?: string;
  hoverZoom?: boolean;
  showPlaceholderBadge?: boolean;
  placeholderText?: string;
  className?: string;
}

const MOOD_PATTERNS: Record<MediaMood, 'mountain' | 'temple' | 'tea' | 'lake' | 'craft' | 'cloud'> = {
  forest: 'mountain',
  heritage: 'temple',
  tea: 'tea',
  lake: 'lake',
  craft: 'craft',
  news: 'cloud',
};

function EditorialArtwork({ mood }: { mood: MediaMood }) {
  const pattern = MOOD_PATTERNS[mood];
  return (
    <>
      <div className="bv-art-orb" aria-hidden="true" />
      <svg
        className="bv-art-svg"
        viewBox="0 0 800 540"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M-40 165 Q 190 95 410 155 T 840 120"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
        <path
          d="M-40 210 Q 240 140 480 205 T 840 170"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="1"
          strokeDasharray="6 8"
        />

        {pattern === 'mountain' && (
          <>
            <path d="M0 375 L155 210 L275 305 L435 135 L595 315 L715 205 L800 290 L800 540 L0 540 Z" fill="#1b4333" fillOpacity="0.58" />
            <path d="M0 425 L140 305 L295 390 L470 250 L645 365 L800 285 L800 540 L0 540 Z" fill="#123d30" fillOpacity="0.82" />
            <path d="M0 475 L195 395 L410 455 L615 375 L800 430 L800 540 L0 540 Z" fill="#0b261e" />
          </>
        )}

        {pattern === 'temple' && (
          <>
            <path d="M0 385 L180 245 L395 190 L610 245 L800 355 L800 540 L0 540 Z" fill="#3a4c3b" fillOpacity="0.55" />
            <path d="M270 345 Q400 315 530 345 L505 365 L295 365 Z" fill="#1b3428" fillOpacity="0.88" />
            <path d="M315 365 H485 V435 H315 Z" fill="#152b21" fillOpacity="0.92" />
            <path d="M0 440 L210 385 L430 430 L640 375 L800 420 L800 540 L0 540 Z" fill="#0f231a" />
          </>
        )}

        {pattern === 'tea' && (
          <>
            <path d="M0 350 Q220 265 440 330 T800 285 L800 540 L0 540 Z" fill="#466844" fillOpacity="0.55" />
            <path d="M0 400 Q200 330 420 390 T800 355 L800 540 L0 540 Z" fill="#2d5239" fillOpacity="0.78" />
            <path d="M0 455 Q230 400 490 450 T800 415 L800 540 L0 540 Z" fill="#173828" />
          </>
        )}

        {pattern === 'lake' && (
          <>
            <path d="M0 335 L160 220 L315 290 L495 195 L665 280 L800 230 L800 385 L0 385 Z" fill="#2a5243" fillOpacity="0.65" />
            <rect x="0" y="385" width="800" height="155" fill="#123a31" fillOpacity="0.9" />
            <path d="M90 430 H320 M440 455 H690 M180 485 H510" stroke="#e1b54b" strokeOpacity="0.45" strokeWidth="1.5" />
          </>
        )}

        {pattern === 'craft' && (
          <>
            <path d="M0 390 Q240 330 480 390 T800 365 L800 540 L0 540 Z" fill="#32503e" fillOpacity="0.7" />
            <g stroke="#e1b54b" strokeOpacity="0.32" strokeWidth="1.5" fill="none">
              <polygon points="400,210 445,255 400,300 355,255" />
              <polygon points="400,230 425,255 400,280 375,255" />
              <line x1="250" y1="255" x2="340" y2="255" />
              <line x1="460" y1="255" x2="550" y2="255" />
            </g>
            <path d="M0 455 L260 410 L540 445 L800 415 L800 540 L0 540 Z" fill="#143227" />
          </>
        )}

        {pattern === 'cloud' && (
          <>
            <path d="M0 340 L170 215 L335 280 L515 160 L690 265 L800 210 L800 540 L0 540 Z" fill="#20493a" fillOpacity="0.6" />
            <path d="M-40 385 Q 150 340 330 385 T 700 370 T 840 395 L840 540 L-40 540 Z" fill="#f8f5ed" fillOpacity="0.22" />
            <path d="M0 440 L230 390 L470 430 L680 380 L800 410 L800 540 L0 540 Z" fill="#103227" />
          </>
        )}
      </svg>
    </>
  );
}

export function Media({
  label,
  path,
  videoPath,
  posterPath,
  autoPlayOnView = false,
  preferUnmuted = false,
  variant = 'forest',
  aspectRatio = 'auto',
  objectPosition,
  objectFit,
  imageSize,
  caption,
  hoverZoom = false,
  showPlaceholderBadge = true,
  placeholderText = 'HÌNH ẢNH ĐANG CẬP NHẬT',
  className = '',
}: MediaProps) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [videoPaused, setVideoPaused] = useState(prefersReduced || autoPlayOnView);
  const [videoMuted, setVideoMuted] = useState(!preferUnmuted);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const imgFailed = Boolean(path && failedPath === path);
  const resolvedVideo = resolveAssetUrl(videoPath);
  const resolvedPoster = resolveAssetUrl(posterPath);
  const resolvedImg = !imgFailed ? resolveAssetUrl(path) : undefined;
  const keepFullFrame = Boolean(resolvedImg && preservesImageFrame(resolvedImg));
  const fit = keepFullFrame ? 'contain' : objectFit;
  const ratioClass = aspectRatio !== 'auto' ? `bv-media-ratio-${aspectRatio.replace('/', '-')}` : '';
  const naturalRatio = aspectRatio === 'auto' && imageSize
    ? `${imageSize.width} / ${imageSize.height}`
    : undefined;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !resolvedVideo) return;
    el.defaultMuted = !preferUnmuted;
    el.muted = videoMuted;
  }, [preferUnmuted, resolvedVideo, videoMuted]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !resolvedVideo || !preferUnmuted || prefersReduced) return;

    let cancelled = false;
    let cleanupUnlock: (() => void) | undefined;

    const unlockOnGesture = (event: Event) => {
      if (cancelled || userMutedRef.current) return;
      if (event.target instanceof Element && event.target.closest('.bv-video-control')) {
        return;
      }
      el.defaultMuted = false;
      el.muted = false;
      setVideoMuted(false);
      if (el.paused && !userPausedRef.current) {
        void Promise.resolve(el.play())
          .then(() => {
            if (!cancelled) setVideoPaused(false);
          })
          .catch(() => {});
      }
      cleanupUnlock?.();
      cleanupUnlock = undefined;
    };

    const startPlayback = async () => {
      try {
        el.defaultMuted = false;
        el.muted = false;
        await el.play();
        if (!cancelled) {
          setVideoMuted(false);
          setVideoPaused(false);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        // Browser autoplay policy blocked unmuted start; play muted and unlock on first gesture
        el.defaultMuted = true;
        el.muted = true;
        setVideoMuted(true);
        try {
          await el.play();
          if (!cancelled) setVideoPaused(false);
        } catch {
          if (!cancelled) setVideoPaused(true);
        }
        window.addEventListener('click', unlockOnGesture, { passive: true });
        window.addEventListener('touchend', unlockOnGesture, { passive: true });
        window.addEventListener('keydown', unlockOnGesture, { passive: true });
        cleanupUnlock = () => {
          window.removeEventListener('click', unlockOnGesture);
          window.removeEventListener('touchend', unlockOnGesture);
          window.removeEventListener('keydown', unlockOnGesture);
        };
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
      cleanupUnlock?.();
    };
  }, [preferUnmuted, prefersReduced, resolvedVideo]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !resolvedVideo || !autoPlayOnView || prefersReduced) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!userPausedRef.current) {
              el.muted = videoMuted;
              void Promise.resolve(el.play())
                .then(() => setVideoPaused(false))
                .catch(() => setVideoPaused(true));
            }
          } else {
            el.pause();
            setVideoPaused(true);
          }
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [autoPlayOnView, prefersReduced, resolvedVideo, videoMuted]);

  const toggleVideoPlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPausedRef.current = false;
      void el.play();
      setVideoPaused(false);
    } else {
      userPausedRef.current = true;
      el.pause();
      setVideoPaused(true);
    }
  };

  const toggleVideoMute = () => {
    const el = videoRef.current;
    const nextMuted = el ? !el.muted : !videoMuted;
    userMutedRef.current = nextMuted;
    setVideoMuted(nextMuted);
    if (el) {
      el.defaultMuted = nextMuted;
      el.muted = nextMuted;
      if (!nextMuted && el.paused && !userPausedRef.current) {
        void Promise.resolve(el.play())
          .then(() => setVideoPaused(false))
          .catch(() => {});
      }
    }
  };

  const frame = (
    <div
      className={`bv-media-frame ${ratioClass} ${hoverZoom && !keepFullFrame ? 'bv-media-zoom' : ''} ${!caption ? className : ''}`.trim()}
      style={naturalRatio ? { aspectRatio: naturalRatio } : undefined}
    >
      {resolvedVideo ? (
        <>
          <video
            ref={videoRef}
            className="media"
            autoPlay={!prefersReduced && !autoPlayOnView && !preferUnmuted}
            muted={videoMuted}
            loop
            playsInline
            preload={preferUnmuted ? 'auto' : 'metadata'}
            poster={resolvedPoster ?? resolvedImg}
            aria-label={label}
          >
            <source src={resolvedVideo} type="video/mp4" />
          </video>
          <div className="bv-video-control">
            <IconButton
              aria-label={videoPaused ? `Phát video ${label}` : `Tạm dừng video ${label}`}
              icon={videoPaused ? <Play size={16} /> : <Pause size={16} />}
              variant="light"
              onClick={toggleVideoPlayback}
            />
            <IconButton
              aria-label={videoMuted ? `Bật tiếng video ${label}` : `Tắt tiếng video ${label}`}
              icon={videoMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              variant="light"
              onClick={toggleVideoMute}
            />
          </div>
        </>
      ) : resolvedImg ? (
        <img
          className="media"
          src={resolvedImg}
          alt={label}
          width={imageSize?.width}
          height={imageSize?.height}
          loading="lazy"
          style={objectPosition || fit ? { objectPosition, objectFit: fit } : undefined}
          onError={() => setFailedPath(path ?? null)}
        />
      ) : (
        <div
          className={`media landscape landscape-${variant}`}
          role="img"
          aria-label={`Hình ảnh đang cập nhật: ${label}`}
        >
          <EditorialArtwork mood={variant} />
          {showPlaceholderBadge && (
            <span className="placeholder-label">
              <Mountain size={12} aria-hidden="true" />
              <span>{placeholderText}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (!caption) return frame;

  return (
    <figure className={`bv-media-figure ${className}`.trim()}>
      {frame}
      <figcaption className="bv-media-figcaption">{caption}</figcaption>
    </figure>
  );
}

/* --------------------------------------------------------------------------
   ImageGallery - Clean editorial bar below stage so controls/captions never overlap
   -------------------------------------------------------------------------- */
export interface GalleryItem {
  id: string;
  label: string;
  path?: string | null;
  objectPosition?: string;
  mood?: MediaMood;
  caption?: string;
  imageSize?: MediaProps['imageSize'];
  attribution?: AssetAttribution;
}

export interface ImageGalleryProps {
  items: GalleryItem[];
  aspectRatio?: MediaAspectRatio;
  allowLightbox?: boolean;
  className?: string;
}

export function ImageGallery({
  items,
  aspectRatio = '16/9',
  allowLightbox = true,
  className = '',
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  if (!items.length) return null;
  const current = items[Math.min(activeIndex, items.length - 1)];
  const naturalSize = aspectRatio === 'auto' ? current.imageSize : undefined;
  const attribution = current.attribution;
  const rightsLabel = attribution && ('license' in attribution ? attribution.license : 'Chờ xác nhận quyền sử dụng công khai');

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % items.length);

  return (
    <div
      className={`bv-gallery ${naturalSize ? 'bv-gallery-natural' : ''} ${className}`.trim()}
      style={naturalSize ? { maxWidth: naturalSize.width } : undefined}
      onKeyDown={(e) => {
        if (items.length < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
        e.preventDefault();
        if (e.key === 'ArrowLeft') goPrev();
        else goNext();
      }}
    >
      <div className="bv-gallery-stage">
        <Media
          label={current.label}
          path={current.path}
          objectPosition={current.objectPosition}
          variant={current.mood ?? 'forest'}
          aspectRatio={aspectRatio}
          imageSize={naturalSize}
          objectFit={aspectRatio === 'auto' ? 'contain' : undefined}
        />
        {allowLightbox && resolveAssetUrl(current.path) && (
          <div className="bv-gallery-expand">
            <IconButton
              aria-label={`Phóng to: ${current.label}`}
              icon={<Expand size={17} />}
              variant="light"
              onClick={() => setLightboxOpen(true)}
            />
          </div>
        )}
      </div>

      <div className="bv-gallery-bar">
        <div className="bv-gallery-meta">
          <strong className="bv-gallery-title">{current.label}</strong>
          {(current.caption || attribution) && (
            <span className="bv-gallery-caption">
              {current.caption}
              {attribution && (
                <>
                  {current.caption && ' · '}
                  <a className="underline" href={attribution.sourceUrl}>{attribution.credit}</a>
                  {' · '}
                  {'licenseUrl' in attribution ? (
                    <a className="underline" href={attribution.licenseUrl}>{rightsLabel}</a>
                  ) : rightsLabel}
                </>
              )}
            </span>
          )}
        </div>
        {items.length > 1 && (
          <div className="bv-gallery-controls">
            <IconButton
              aria-label="Ảnh trước"
              icon={<ChevronLeft size={18} />}
              variant="outline"
              onClick={goPrev}
            />
            <span className="bv-gallery-counter" aria-live="polite">
              {activeIndex + 1} / {items.length}
            </span>
            <IconButton
              aria-label="Ảnh tiếp theo"
              icon={<ChevronRight size={18} />}
              variant="outline"
              onClick={goNext}
            />
          </div>
        )}
      </div>

      {items.length > 1 && (
        <div className="bv-gallery-thumbs" role="tablist" aria-label="Chọn ảnh trong thư viện">
          {items.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={item.label}
                className={`bv-gallery-thumb ${isSelected ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <Media
                  label={item.label}
                  path={item.path}
                  objectPosition={item.objectPosition}
                  variant={item.mood ?? 'forest'}
                  aspectRatio="4/3"
                  showPlaceholderBadge={false}
                />
              </button>
            );
          })}
        </div>
      )}

      {allowLightbox && typeof document !== 'undefined' && createPortal(
        <Modal
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={current.label}
          description={[current.caption, attribution?.credit, rightsLabel].filter(Boolean).join(' · ') || undefined}
          size="lg"
        >
          <Media
            label={current.label}
            path={current.path}
            objectFit="contain"
            variant={current.mood ?? 'forest'}
            aspectRatio="16/9"
          />
        </Modal>,
        document.body,
      )}
    </div>
  );
}
