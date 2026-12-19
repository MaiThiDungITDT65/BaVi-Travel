import { useState } from 'react';
import { getDestinationAssetSlot, resolveAssetUrl } from '../../config/assets';
import type { LandmarkSceneId } from '../../data/gamesData';
import type { DestinationId } from '../../types';

interface LandmarkSceneSvgProps {
  destinationId?: DestinationId;
  sceneId: LandmarkSceneId;
  revealed: boolean;
  clueText: string;
}

const CROP_VIEWBOX: Record<LandmarkSceneId, string> = {
  church: '215 95 210 130',
  'tea-hill': '180 120 240 150',
  'pine-forest': '90 80 220 140',
  lake: '200 135 230 145',
  'herb-village': '210 115 220 140',
};

const PHOTO_CLUE_FOCUS: Record<LandmarkSceneId, string> = {
  church: '50% 42%',
  'tea-hill': '55% 48%',
  'pine-forest': '50% 50%',
  lake: '52% 56%',
  'herb-village': '48% 46%',
};

export function LandmarkSceneSvg({
  destinationId,
  sceneId,
  revealed,
  clueText,
}: LandmarkSceneSvgProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const viewBox = revealed ? '0 0 640 400' : CROP_VIEWBOX[sceneId];
  const slot = destinationId ? getDestinationAssetSlot(destinationId) : null;
  const resolvedPhoto = slot?.src ? resolveAssetUrl(slot.src) : undefined;
  const showRealPhoto = Boolean(resolvedPhoto && failedSrc !== resolvedPhoto);

  return (
    <figure className={`bv-scene-frame ${revealed ? 'is-revealed' : 'is-cropped'}`}>
      <div className="bv-scene-canvas">
        {showRealPhoto && resolvedPhoto ? (
          <img
            src={resolvedPhoto}
            alt={revealed ? `Toàn cảnh địa danh: ${clueText}` : `Góc ảnh gợi ý: ${clueText}`}
            loading="lazy"
            className={`bv-scene-photo ${revealed ? 'is-revealed' : 'is-cropped'}`}
            style={{ objectPosition: PHOTO_CLUE_FOCUS[sceneId] }}
            onError={() => setFailedSrc(resolvedPhoto)}
          />
        ) : (
          <svg
            viewBox={viewBox}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label={revealed ? `Hình minh họa địa danh: ${clueText}` : `Góc ảnh gợi ý: ${clueText}`}
            className="bv-scene-svg"
          >
            {sceneId === 'church' && (
              <>
                <rect width="640" height="400" fill="#DFDDD3" />
                <path d="M0 240 Q160 190 320 220 T640 205 L640 400 L0 400 Z" fill="#64845B" opacity="0.55" />
                <path d="M235 335 V165 L320 105 L405 165 V335 Z" fill="#8E8B80" stroke="#202820" strokeWidth="3" />
                <path d="M286 335 V230 A34 34 0 0 1 354 230 V335 Z" fill="#123D30" />
                <path d="M298 188 V152 A22 22 0 0 1 342 152 V188 Z" fill="#0B261E" />
                <path d="M245 215 Q265 205 275 235 M360 195 Q380 215 390 185" stroke="#64845B" strokeWidth="5" fill="none" opacity="0.85" />
                <circle cx="268" cy="285" r="14" fill="#64845B" opacity="0.7" />
                <circle cx="388" cy="295" r="18" fill="#123D30" opacity="0.65" />
              </>
            )}

            {sceneId === 'tea-hill' && (
              <>
                <rect width="640" height="400" fill="#F8F5ED" />
                <circle cx="520" cy="78" r="34" fill="#E1B54B" opacity="0.75" />
                <path d="M0 175 L180 120 L340 160 L510 105 L640 145 L640 400 L0 400 Z" fill="#8AA382" opacity="0.45" />
                <path d="M0 230 Q170 165 340 225 T640 210 L640 400 L0 400 Z" fill="#64845B" />
                <path d="M0 270 Q190 210 380 265 T640 250 L640 400 L0 400 Z" fill="#1B5241" />
                <path d="M0 320 Q200 265 400 315 T640 300 L640 400 L0 400 Z" fill="#123D30" />
                <path d="M20 245 Q180 195 340 245 T620 225" stroke="#DFE6D8" strokeWidth="3" fill="none" opacity="0.55" />
                <path d="M20 290 Q200 240 380 285 T620 270" stroke="#DFE6D8" strokeWidth="3" fill="none" opacity="0.45" />
              </>
            )}

            {sceneId === 'pine-forest' && (
              <>
                <rect width="640" height="400" fill="#EFEADF" />
                <rect y="305" width="640" height="95" fill="#9A7218" opacity="0.45" />
                <path d="M0 320 Q220 295 420 320 T640 310 L640 400 L0 400 Z" fill="#64845B" opacity="0.35" />
                {[110, 200, 310, 430, 540].map((x, idx) => (
                  <g key={x}>
                    <rect x={x - 7} y={145 + (idx % 2) * 20} width="14" height="175" fill="#4A554A" />
                    <polygon points={`${x},${55 + (idx % 2) * 18} ${x - 56},170 ${x + 56},170`} fill="#123D30" />
                    <polygon points={`${x},${95 + (idx % 2) * 18} ${x - 66},225 ${x + 66},225`} fill="#1B5241" />
                    <polygon points={`${x},${145 + (idx % 2) * 18} ${x - 72},268 ${x + 72},268`} fill="#64845B" />
                  </g>
                ))}
              </>
            )}

            {sceneId === 'lake' && (
              <>
                <rect width="640" height="400" fill="#F8F5ED" />
                <circle cx="485" cy="88" r="32" fill="#E1B54B" opacity="0.85" />
                <path d="M0 190 L150 115 L290 165 L450 95 L640 175 L640 230 L0 230 Z" fill="#64845B" opacity="0.65" />
                <rect y="220" width="640" height="180" fill="#1B5241" />
                <path d="M210 265 Q260 240 315 265 Z" fill="#123D30" />
                <path d="M360 285 Q420 250 485 285 Z" fill="#0B261E" />
                <path d="M80 310 H240 M330 335 H520 M150 360 H410" stroke="#F8F5ED" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
              </>
            )}

            {sceneId === 'herb-village' && (
              <>
                <rect width="640" height="400" fill="#EFEADF" />
                <path d="M0 185 L180 115 L370 170 L540 105 L640 155 L640 400 L0 400 Z" fill="#8AA382" opacity="0.4" />
                <path d="M0 275 H640 V400 H0 Z" fill="#64845B" opacity="0.85" />
                <polygon points="160,180 260,125 360,180" fill="#9A7218" />
                <rect x="180" y="180" width="160" height="95" fill="#123D30" />
                <rect x="242" y="215" width="36" height="60" fill="#E1B54B" />
                {[395, 445, 495, 545].map((x) => (
                  <g key={x}>
                    <path d={`M${x} 330 Q${x - 16} 290 ${x} 265 Q${x + 16} 290 ${x} 330 Z`} fill="#123D30" />
                    <circle cx={x} cy="260" r="7" fill="#E1B54B" />
                  </g>
                ))}
              </>
            )}
          </svg>
        )}

        {!revealed && <div className="bv-scene-crop-badge">Góc ảnh gợi ý (chưa mở toàn ảnh)</div>}
      </div>

      <figcaption className="bv-scene-caption">
        <span>
          {showRealPhoto
            ? 'ẢNH TƯ LIỆU ĐỊA DANH BA VÌ'
            : 'ẢNH MINH HỌA TẠM · CHỜ TƯ LIỆU KHÁCH HÀNG'}
        </span>
        <span>{revealed ? `Toàn cảnh: ${clueText}` : `Gợi ý: ${clueText}`}</span>
      </figcaption>
    </figure>
  );
}
