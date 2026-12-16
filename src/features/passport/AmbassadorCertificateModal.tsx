import { Award, Printer, Sparkles } from 'lucide-react';
import { Badge, Button, ButtonLink, Modal, TanVienDivider } from '../../components/ui';
import { ROUTES } from '../../constants';
import type { LocalUserProfile } from '../../stores/useProfileStore';
import { formatDateVi } from '../../utils';

interface AmbassadorCertificateModalProps {
  open: boolean;
  onClose: () => void;
  profile: LocalUserProfile;
  totalXu: number;
}

export function AmbassadorCertificateModal({
  open,
  onClose,
  profile,
  totalXu,
}: AmbassadorCertificateModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chứng nhận Đại sứ Ba Vì"
      description="Phần thưởng mở khóa khi sưu tập trọn vẹn 12/12 dấu mộc Dấu chân Ba Vì."
      size="lg"
    >
      <div className="bv-certificate-sheet">
        <div className="bv-certificate-head">
          <Badge variant="sunflower" size="md">
            Huy hiệu điện tử · Đại sứ xanh Ba Vì
          </Badge>
          <Award size={32} className="bv-certificate-icon" aria-hidden="true" />
        </div>

        <p className="eyebrow">CHỨNG NHẬN HOÀN THÀNH HÀNH TRÌNH (MÔ PHỎNG)</p>
        <h3 className="bv-certificate-name">{profile.displayName}</h3>
        <p className="bv-certificate-code">
          Mã hộ chiếu: {profile.passportCode ?? 'BV-000001'} · Ngày tham gia:{' '}
          {formatDateVi(profile.createdAt)}
        </p>

        <TanVienDivider className="bv-cover-divider" />

        <p className="bv-certificate-body">
          Đã hoàn thành bộ sưu tập <strong>12/12 dấu mộc địa danh Ba Vì</strong>, mở khóa phiên bản
          Hộ chiếu Vàng và tích lũy <strong>{totalXu} Xu xanh</strong> trong chương trình Dấu chân Ba
          Vì.
        </p>

        <ul className="bv-certificate-perks">
          <li>Mở khóa giao diện Hộ chiếu phiên bản màu vàng đặc biệt</li>
          <li>Huy hiệu điện tử Đại sứ xanh Ba Vì &amp; Chứng nhận hoàn thành</li>
          <li>Quyền in / lưu hộ chiếu kỷ niệm dưới dạng PDF qua trình duyệt</li>
          <li>Quyền tiếp cận danh mục quà tặng đặc biệt (mô phỏng ở Đổi thưởng)</li>
        </ul>

        <p className="bv-certificate-disclaimer">
          Lưu ý: Danh hiệu Đại sứ là danh hiệu trong chương trình trò chơi mô phỏng của website,
          không thay thế giấy tờ tùy thân hay chứng nhận pháp lý.
        </p>
      </div>

      <div className="bv-modal-actions-end">
        <ButtonLink to={ROUTES.REWARDS} variant="secondary" size="sm" onClick={onClose}>
          <Sparkles size={15} aria-hidden="true" />
          <span>Khám phá quà tặng</span>
        </ButtonLink>
        <Button
          variant="primary"
          leftIcon={<Printer size={16} aria-hidden="true" />}
          onClick={() => window.print()}
        >
          In / Tải PDF hộ chiếu kỷ niệm
        </Button>
      </div>
    </Modal>
  );
}
