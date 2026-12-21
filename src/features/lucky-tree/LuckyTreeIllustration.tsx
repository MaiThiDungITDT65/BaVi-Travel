import { Flower2, Heart, Leaf, Sparkles, Sprout } from 'lucide-react';
import { LUCKY_BLESSINGS } from '../../constants';
import type { LuckyBlessingId } from '../../types';

interface LuckyTreeIllustrationProps {
  disabled: boolean;
  lastPickedId?: LuckyBlessingId | null;
  onPickBlessing: (blessingId: LuckyBlessingId) => void;
}

const LEAF_POSITIONS: Readonly<Record<LuckyBlessingId, { left: string; top: string }>> = {
  'loc-binh-an': { left: '24%', top: '34%' },
  'loc-may-man': { left: '46%', top: '20%' },
  'loc-suc-khoe': { left: '70%', top: '32%' },
  'loc-khoi-dau': { left: '34%', top: '50%' },
  'loc-yeu-thuong': { left: '54%', top: '44%' },
  'loc-nhu-y': { left: '76%', top: '52%' },
  'loc-hanh-phuc': { left: '22%', top: '58%' },
  'loc-tu-do': { left: '62%', top: '24%' },
};

function renderBlessingIcon(id: LuckyBlessingId) {
  switch (id) {
    case 'loc-may-man':
    case 'loc-hanh-phuc':
      return <Flower2 size={18} aria-hidden="true" />;
    case 'loc-yeu-thuong':
      return <Heart size={17} aria-hidden="true" />;
    case 'loc-khoi-dau':
      return <Sprout size={18} aria-hidden="true" />;
    case 'loc-tu-do':
      return <Sparkles size={17} aria-hidden="true" />;
    default:
      return <Leaf size={18} aria-hidden="true" />;
  }
}

export function LuckyTreeIllustration({
  disabled,
  lastPickedId,
  onPickBlessing,
}: LuckyTreeIllustrationProps) {
  return (
    <div className="bv-tree-stage-box">
      <div className="bv-tree-canvas">
        <svg
          viewBox="0 0 560 420"
          className="bv-tree-svg"
          role="img"
          aria-label="Minh họa cây cổ thụ Ba Vì với 8 biểu tượng lộc may mắn"
        >
          <rect width="560" height="420" fill="#F8F5ED" />
          <path
            d="M0 330 Q140 285 280 315 T560 300 L560 420 L0 420 Z"
            fill="#DFE6D8"
          />
          <path
            d="M0 365 Q180 340 360 365 T560 355 L560 420 L0 420 Z"
            fill="#64845B"
            opacity="0.45"
          />
          {/* Ancient tree trunk & roots */}
          <path
            d="M248 372 Q256 290 250 225 L234 185 L252 180 L272 225 L292 175 L312 182 L296 230 Q296 300 316 372 Z"
            fill="#4A3A28"
          />
          <path
            d="M258 242 Q205 208 174 176 M292 232 Q348 198 388 172"
            stroke="#4A3A28"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          {/* Layered forest canopy */}
          <ellipse cx="176" cy="186" rx="108" ry="74" fill="#1B5241" />
          <ellipse cx="384" cy="184" rx="108" ry="74" fill="#1B5241" />
          <ellipse cx="280" cy="126" rx="134" ry="86" fill="#123D30" />
          <ellipse cx="222" cy="158" rx="92" ry="62" fill="#64845B" opacity="0.45" />
          <ellipse cx="342" cy="156" rx="88" ry="58" fill="#64845B" opacity="0.4" />
        </svg>

        <div className="bv-tree-leaves-layer" role="group" aria-label="Chọn biểu tượng lộc trên cây">
          {LUCKY_BLESSINGS.map((blessing) => {
            const pos = LEAF_POSITIONS[blessing.id];
            const isPicked = lastPickedId === blessing.id;
            return (
              <button
                key={blessing.id}
                type="button"
                disabled={disabled}
                style={{ left: pos.left, top: pos.top }}
                className={`bv-tree-leaf-btn ${isPicked ? 'is-picked' : ''}`}
                aria-label={`Hái ${blessing.symbolName} - ${blessing.title}`}
                onClick={() => onPickBlessing(blessing.id)}
              >
                <span className="bv-leaf-orb">{renderBlessingIcon(blessing.id)}</span>
                <span className="bv-leaf-label">{blessing.symbolName}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="bv-tree-caption">
        HÌNH MINH HỌA CÂY CỔ THỤ BA VÌ · Nhấn vào một biểu tượng trên tán cây hoặc nút bên dưới để
        hái lộc
      </p>
    </div>
  );
}
