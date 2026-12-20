import type { AssetSlot } from '../../config/assets';

export function NewsPhotoCredit({
  slot,
  showCaption = false,
  compact = false,
}: {
  slot: AssetSlot;
  showCaption?: boolean;
  compact?: boolean;
}) {
  const { attribution, caption } = slot;
  if (!attribution) return null;

  if (compact) {
    const shortCredit = attribution.credit.split(' / ')[0];
    return (
      <p className="bv-news-photo-credit bv-news-photo-credit-compact">
        {'Ảnh: '}
        <a href={attribution.sourceUrl} target="_blank" rel="noopener noreferrer">
          {shortCredit}
        </a>
        {' · '}
        {'licenseUrl' in attribution ? (
          <a href={attribution.licenseUrl} target="_blank" rel="noopener noreferrer">
            {attribution.license}
          </a>
        ) : (
          'Chờ xác nhận quyền sử dụng công khai'
        )}
      </p>
    );
  }

  return (
    <div className="bv-news-photo-credit">
      {showCaption && caption && <span>{caption}</span>}
      <span>
        <a href={attribution.sourceUrl}>{attribution.credit}</a>
        {' · '}
        {'licenseUrl' in attribution ? (
          <a href={attribution.licenseUrl}>{attribution.license}</a>
        ) : 'Chờ xác nhận quyền sử dụng công khai'}
        {' · Bản ảnh không chỉnh sửa.'}
      </span>
    </div>
  );
}
