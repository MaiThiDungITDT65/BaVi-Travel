/* ==========================================================================
   BA VÌ TRAVEL - RESTRAINED VISUAL IDENTITY MOTIFS
   Subtle topographic contours, Wild Sunflower (hoa dã quỳ), and Tản Viên ridge
   ========================================================================== */

export interface TopographicBackdropProps {
  className?: string;
}

export function TopographicBackdrop({ className = '' }: TopographicBackdropProps) {
  return (
    <svg
      className={`bv-topo-backdrop ${className}`.trim()}
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path
          d="M-40 360 C180 280, 320 420, 560 310 C780 210, 960 330, 1240 240"
          strokeOpacity="0.09"
        />
        <path
          d="M-40 320 C210 230, 350 370, 580 265 C790 170, 980 285, 1240 195"
          strokeOpacity="0.08"
        />
        <path
          d="M-40 280 C240 185, 380 320, 600 220 C800 130, 1000 240, 1240 155"
          strokeOpacity="0.06"
          strokeDasharray="6 8"
        />
        <ellipse cx="920" cy="185" rx="220" ry="95" strokeOpacity="0.06" />
        <ellipse cx="920" cy="185" rx="150" ry="62" strokeOpacity="0.07" />
        <ellipse cx="920" cy="185" rx="80" ry="30" strokeOpacity="0.08" />
      </g>
    </svg>
  );
}

export interface WildSunflowerOrnamentProps {
  size?: number;
  className?: string;
}

export function WildSunflowerOrnament({
  size = 28,
  className = '',
}: WildSunflowerOrnamentProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={`bv-sunflower-ornament ${className}`.trim()}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="4.2" stroke="currentColor" strokeWidth="1.25" />
      <g stroke="currentColor" strokeWidth="1.15" strokeLinecap="round">
        <path d="M18 3.5V9.5" />
        <path d="M18 26.5V32.5" />
        <path d="M3.5 18H9.5" />
        <path d="M26.5 18H32.5" />
        <path d="M7.7 7.7L12 12" />
        <path d="M24 24L28.3 28.3" />
        <path d="M28.3 7.7L24 12" />
        <path d="M12 24L7.7 28.3" />
      </g>
    </svg>
  );
}

export interface TanVienDividerProps {
  className?: string;
}

export function TanVienDivider({ className = '' }: TanVienDividerProps) {
  return (
    <div className={`bv-ridge-divider ${className}`.trim()} aria-hidden="true">
      <span className="bv-ridge-line" />
      <svg width="72" height="22" viewBox="0 0 72 22" fill="none">
        <path
          d="M2 19L19 7L30 15L41 3L54 15L62 10L70 19"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="bv-ridge-line" />
    </div>
  );
}
