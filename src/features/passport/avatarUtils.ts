import type { SelectOption } from '../../components/ui';
import { MAX_AVATAR_DATA_URL_LENGTH } from '../../stores/useProfileStore';

const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024;
const AVATAR_SIZE_PX = 160;
const MEMORY_MAX_WIDTH_PX = 640;
export const MAX_MEMORY_PHOTO_DATA_URL_LENGTH = 140_000;

export const PROVINCE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Chưa chọn (tùy chọn)' },
  { value: 'Hà Nội', label: 'Hà Nội' },
  { value: 'Hải Phòng', label: 'Hải Phòng' },
  { value: 'Quảng Ninh', label: 'Quảng Ninh' },
  { value: 'Vĩnh Phúc / Phú Thọ', label: 'Vĩnh Phúc / Phú Thọ' },
  { value: 'Ninh Bình', label: 'Ninh Bình' },
  { value: 'Đà Nẵng', label: 'Đà Nẵng' },
  { value: 'TP. Hồ Chí Minh', label: 'TP. Hồ Chí Minh' },
  { value: 'Tỉnh/thành khác', label: 'Tỉnh/thành khác' },
];

export const INTEREST_OPTIONS: readonly string[] = [
  'Thiên nhiên và khám phá',
  'Văn hóa và di sản',
  'Ẩm thực và đặc sản',
  'Nghỉ dưỡng và thư giãn',
  'Trải nghiệm cộng đồng',
  'Chụp ảnh và check-in',
] as const;

export type ImageProcessResult =
  | { ok: true; dataUrl: string }
  | { ok: false; error: string };

async function processImageFile(
  file: File,
  options: {
    maxLength: number;
    qualities: readonly number[];
    sizeErrorMessage: string;
    draw: (ctx: CanvasRenderingContext2D, img: HTMLImageElement, canvas: HTMLCanvasElement) => void;
  },
): Promise<ImageProcessResult> {
  if (!file.type.startsWith('image/')) {
    return { ok: false, error: 'Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP).' };
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return {
      ok: false,
      error: 'Ảnh gốc quá lớn (tối đa 5 MB). Vui lòng chọn ảnh nhẹ hơn.',
    };
  }

  let objectUrl: string | null = null;
  try {
    objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Không đọc được ảnh đã chọn.'));
      image.src = objectUrl as string;
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { ok: false, error: 'Trình duyệt không hỗ trợ xử lý hình ảnh.' };
    }

    options.draw(ctx, img, canvas);

    for (const quality of options.qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (dataUrl.length <= options.maxLength) {
        return { ok: true, dataUrl };
      }
    }

    return { ok: false, error: options.sizeErrorMessage };
  } catch {
    return { ok: false, error: 'Không thể xử lý tệp ảnh đã chọn.' };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export async function resizeAvatarFileToDataUrl(file: File): Promise<ImageProcessResult> {
  return processImageFile(file, {
    maxLength: MAX_AVATAR_DATA_URL_LENGTH,
    qualities: [0.82, 0.72, 0.6],
    sizeErrorMessage: 'Ảnh sau khi tối ưu vẫn vượt giới hạn lưu trữ trên thiết bị.',
    draw: (ctx, img, canvas) => {
      canvas.width = AVATAR_SIZE_PX;
      canvas.height = AVATAR_SIZE_PX;
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const side = Math.min(w, h);
      const sx = Math.max(0, Math.floor((w - side) / 2));
      const sy = Math.max(0, Math.floor((h - side) / 2));
      ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_SIZE_PX, AVATAR_SIZE_PX);
    },
  });
}

export async function resizeMemoryPhotoToDataUrl(file: File): Promise<ImageProcessResult> {
  return processImageFile(file, {
    maxLength: MAX_MEMORY_PHOTO_DATA_URL_LENGTH,
    qualities: [0.78, 0.65, 0.55],
    sizeErrorMessage: 'Ảnh kỷ niệm sau khi nén vẫn vượt giới hạn lưu trữ cục bộ (140 KB).',
    draw: (ctx, img, canvas) => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const scale = w > MEMORY_MAX_WIDTH_PX ? MEMORY_MAX_WIDTH_PX / w : 1;
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    },
  });
}
