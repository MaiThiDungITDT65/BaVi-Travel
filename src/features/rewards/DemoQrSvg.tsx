import { formatPublicCode } from '../../utils';

interface DemoQrSvgProps {
  code: string;
  size?: number;
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function isFinderZone(row: number, col: number, gridSize: number): boolean {
  const topLeft = row < 5 && col < 5;
  const topRight = row < 5 && col >= gridSize - 5;
  const bottomLeft = row >= gridSize - 5 && col < 5;
  return topLeft || topRight || bottomLeft;
}

export function DemoQrSvg({ code, size = 148 }: DemoQrSvgProps) {
  const gridSize = 15;
  const seed = hashSeed(code);
  const cells: Array<{ r: number; c: number }> = [];

  for (let r = 0; r < gridSize; r += 1) {
    for (let c = 0; c < gridSize; c += 1) {
      if (isFinderZone(r, c, gridSize)) continue;
      const bit = ((seed >>> ((r * gridSize + c) % 24)) ^ (r * 7 + c * 13)) & 1;
      if (bit === 1) {
        cells.push({ r, c });
      }
    }
  }

  const displayCode = formatPublicCode(code);

  return (
    <div className="bv-demo-qr-box">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${gridSize + 2} ${gridSize + 2}`}
        role="img"
        aria-label={`Mã QR minh họa cho voucher ${displayCode}`}
        className="bv-demo-qr-svg"
      >
        <rect width={gridSize + 2} height={gridSize + 2} fill="#FFFFFF" />
        {/* Three deterministic finder squares */}
        {[
          { x: 1, y: 1 },
          { x: gridSize - 4, y: 1 },
          { x: 1, y: gridSize - 4 },
        ].map((pos, idx) => (
          <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
            <rect width="5" height="5" fill="#123D30" />
            <rect x="1" y="1" width="3" height="3" fill="#FFFFFF" />
            <rect x="2" y="2" width="1" height="1" fill="#123D30" />
          </g>
        ))}

        {cells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c + 1}
            y={cell.r + 1}
            width="1"
            height="1"
            fill="#123D30"
          />
        ))}
      </svg>
      <p className="bv-demo-qr-label">MÃ QR THAM KHẢO · ÁP DỤNG KHI ĐỐI TÁC XÁC NHẬN</p>
    </div>
  );
}
