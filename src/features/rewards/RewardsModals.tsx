import { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, QrCode } from 'lucide-react';
import { Badge, Button, ButtonLink, Modal, useToast } from '../../components/ui';
import { ROUTES, VOUCHER_DEFAULT_VALIDITY_DAYS } from '../../constants';
import { getEffectiveVoucherStatus } from '../../stores/useRewardStore';
import type { UserVoucher, Voucher } from '../../types';
import { formatDateVi, formatPublicCode } from '../../utils';
import { DemoQrSvg } from './DemoQrSvg';

interface RedeemConfirmModalProps {
  open: boolean;
  onClose: () => void;
  voucher: Voucher | null;
  currentBalance: number;
  onConfirm: () => void;
}

export function RedeemConfirmModal({
  open,
  onClose,
  voucher,
  currentBalance,
  onConfirm,
}: RedeemConfirmModalProps) {
  if (!voucher) return null;
  const balanceAfter = Math.max(0, currentBalance - voucher.cost);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Xác nhận đổi thưởng"
      description="Kiểm tra số dư Xu xanh và điều kiện sử dụng trước khi đổi voucher."
      size="md"
    >
      <div className="bv-confirm-voucher-box">
        <Badge variant="ivory">Ưu đãi Ba Vì · {voucher.id}</Badge>
        <h4>{voucher.title}</h4>
        <p className="bv-confirm-discount">{voucher.discountLabel}</p>
        <p className="bv-confirm-terms">
          {voucher.conditionText} Thời hạn sử dụng:{' '}
          {voucher.validityDays ?? VOUCHER_DEFAULT_VALIDITY_DAYS} ngày kể từ ngày đổi.
        </p>

        <dl className="bv-confirm-balance-grid">
          <div>
            <dt>Số dư hiện tại</dt>
            <dd>{currentBalance} Xu</dd>
          </div>
          <div>
            <dt>Xu sử dụng</dt>
            <dd>-{voucher.cost} Xu</dd>
          </div>
          <div>
            <dt>Số dư sau khi đổi</dt>
            <dd>{balanceAfter} Xu</dd>
          </div>
        </dl>
      </div>

      <div className="bv-modal-actions-end">
        <Button variant="ghost" onClick={onClose}>
          Hủy
        </Button>
        <Button variant="primary" onClick={onConfirm}>
          Xác nhận đổi ({voucher.cost} Xu)
        </Button>
      </div>
    </Modal>
  );
}

interface InsufficientXuModalProps {
  open: boolean;
  onClose: () => void;
  voucher: Voucher | null;
  missingXu: number;
}

export function InsufficientXuModal({
  open,
  onClose,
  voucher,
  missingXu,
}: InsufficientXuModalProps) {
  if (!voucher) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chưa đủ Xu xanh"
      description={`Phần quà "${voucher.title}" cần ${voucher.cost} Xu xanh.`}
      size="sm"
    >
      <div className="bv-insufficient-box">
        <AlertTriangle size={28} aria-hidden="true" />
        <p>
          <strong>Bạn chỉ còn thiếu {missingXu} Xu xanh để nhận phần quà này!</strong>
        </p>
        <p className="bv-insufficient-sub">
          Hoàn thành thêm trò chơi, Hái lộc hoặc check-in điểm đến mới để tích lũy Xu nhé.
        </p>
      </div>

      <div className="bv-insufficient-links">
        <ButtonLink to={ROUTES.GAMES} variant="primary" size="sm" onClick={onClose}>
          Chơi 3 trò chơi kiếm Xu
        </ButtonLink>
        <ButtonLink to={ROUTES.LUCKY_TREE} variant="accent" size="sm" onClick={onClose}>
          Hái lộc Ba Vì
        </ButtonLink>
        <ButtonLink to={ROUTES.PASSPORT} variant="secondary" size="sm" onClick={onClose}>
          Check-in Hộ chiếu
        </ButtonLink>
      </div>
    </Modal>
  );
}

interface RedeemSuccessModalProps {
  open: boolean;
  onClose: () => void;
  userVoucher: UserVoucher | null;
  onViewWallet: () => void;
}

export function RedeemSuccessModal({
  open,
  onClose,
  userVoucher,
  onViewWallet,
}: RedeemSuccessModalProps) {
  if (!userVoucher) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Đổi thưởng thành công!"
      description={`Voucher ${userVoucher.title} đã được lưu vào ví voucher cá nhân của bạn.`}
      size="md"
    >
      <div className="bv-redeem-success-sheet">
        <DemoQrSvg code={userVoucher.code} />
        <h4>{userVoucher.title}</h4>
        <p className="bv-voucher-code-pill">{formatPublicCode(userVoucher.code)}</p>
        <p className="bv-confirm-terms">
          Hạn sử dụng: <strong>{formatDateVi(userVoucher.expiresAt)}</strong> · Giá trị:{' '}
          {userVoucher.discountLabel}
        </p>
      </div>

      <div className="bv-modal-actions-end">
        <Button variant="ghost" onClick={onClose}>
          Tiếp tục đổi thưởng
        </Button>
        <Button
          variant="primary"
          leftIcon={<QrCode size={16} aria-hidden="true" />}
          onClick={onViewWallet}
        >
          Xem voucher trong ví
        </Button>
      </div>
    </Modal>
  );
}

interface VoucherQrModalProps {
  open: boolean;
  onClose: () => void;
  userVoucher: UserVoucher | null;
  onMarkUsed: (userVoucherId: string) => void;
}

export function VoucherQrModal({
  open,
  onClose,
  userVoucher,
  onMarkUsed,
}: VoucherQrModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!userVoucher) return null;

  const effectiveStatus = getEffectiveVoucherStatus(userVoucher);
  const statusLabel =
    effectiveStatus === 'active'
      ? 'Còn hiệu lực'
      : effectiveStatus === 'used'
        ? 'Đã sử dụng'
        : 'Đã hết hạn';

  const displayCode = formatPublicCode(userVoucher.code);

  const handleCopyCode = async () => {
    let copiedOk = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(displayCode);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }
    if (copiedOk) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      showToast({ variant: 'success', title: `Đã sao chép mã ${displayCode}` });
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={userVoucher.title}
      description={`${userVoucher.discountLabel ?? ''} · Trạng thái: ${statusLabel}`}
      size="md"
    >
      <div className="bv-redeem-success-sheet">
        <DemoQrSvg code={userVoucher.code} />
        <div className="bv-code-copy-row">
          <span className="bv-voucher-code-pill">{displayCode}</span>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={copied ? <Check size={14} /> : <Copy size={14} />}
            onClick={handleCopyCode}
          >
            {copied ? 'Đã sao chép' : 'Sao chép mã'}
          </Button>
        </div>

        <dl className="bv-voucher-detail-dl">
          <div>
            <dt>Ngày nhận</dt>
            <dd>{formatDateVi(userVoucher.redeemedAt)}</dd>
          </div>
          <div>
            <dt>Hạn sử dụng</dt>
            <dd>{formatDateVi(userVoucher.expiresAt)}</dd>
          </div>
          <div>
            <dt>Đơn vị áp dụng</dt>
            <dd>{userVoucher.partnerNote || 'Đối tác chương trình Ba Vì (tham khảo)'}</dd>
          </div>
          <div>
            <dt>Điều kiện</dt>
            <dd>{userVoucher.conditionText || 'Áp dụng 1 lần mỗi hóa đơn.'}</dd>
          </div>
        </dl>
      </div>

      <div className="bv-modal-actions-end">
        <Button variant="ghost" onClick={onClose}>
          Đóng
        </Button>
        {effectiveStatus === 'active' && (
          <Button
            variant="primary"
            leftIcon={<CheckCircle2 size={16} aria-hidden="true" />}
            onClick={() => onMarkUsed(userVoucher.id)}
          >
            Xác nhận đã sử dụng tại quầy
          </Button>
        )}
      </div>
    </Modal>
  );
}
