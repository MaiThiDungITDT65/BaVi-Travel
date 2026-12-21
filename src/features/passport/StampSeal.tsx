import { useState } from 'react';
import { Lock, Stamp as StampIcon } from 'lucide-react';
import { getPassportStampAssetSlot, resolveAssetUrl } from '../../config/assets';
import type { StampId } from '../../types';

export interface StampSealProps {
  stampId: StampId;
  name: string;
  unlocked: boolean;
  size?: 'grid' | 'modal';
  className?: string;
}

/**
 * Renders the clean client-approved SVG passport seal (`p01.svg`–`p12.svg`),
 * with automatic fallback to Lucide icons if an image fails to load.
 */
export function StampSeal({
  stampId,
  name,
  unlocked,
  size = 'grid',
  className = '',
}: StampSealProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const slot = getPassportStampAssetSlot(stampId);
  const src = slot?.src ? resolveAssetUrl(slot.src) : undefined;
  const showSvg = Boolean(src && failedSrc !== src);

  const baseClass = size === 'modal' ? 'bv-stamp-seal-circle' : 'bv-mini-seal';
  const stateClass = unlocked ? 'is-unlocked' : 'is-locked';

  if (showSvg && src) {
    return (
      <span className={`${baseClass} bv-stamp-seal-media ${stateClass} ${className}`.trim()}>
        <img
          src={src}
          alt={unlocked ? `Dấu mộc ${stampId} - ${name} (đã nhận)` : `Dấu mộc ${stampId} - ${name} (chưa nhận)`}
          loading="lazy"
          className="bv-stamp-seal-img"
          onError={() => setFailedSrc(src)}
        />
        {!unlocked && size === 'grid' && (
          <span className="bv-stamp-lock-dot" aria-hidden="true">
            <Lock size={10} strokeWidth={2.2} />
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={`${baseClass} ${stateClass} ${className}`.trim()} aria-hidden="true">
      {unlocked ? (
        <StampIcon size={size === 'modal' ? 28 : 20} strokeWidth={1.45} />
      ) : (
        <Lock size={size === 'modal' ? 26 : 16} />
      )}
    </span>
  );
}
