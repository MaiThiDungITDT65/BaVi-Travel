import { useState, type FormEvent } from 'react';
import { Cloud, CloudOff, LogIn, LogOut, MailPlus, RefreshCw, Sparkles, UserPlus } from 'lucide-react';
import { Badge, Button, Input, useToast } from '../../components/ui';
import { useAuthStore } from '../../stores/useAuthStore';

export function CloudSyncPanel() {
  const { showToast } = useToast();

  const isConfigured = useAuthStore((s) => s.isConfigured);
  const loading = useAuthStore((s) => s.loading);
  const syncing = useAuthStore((s) => s.syncing);
  const user = useAuthStore((s) => s.user);
  const isAnonymous = useAuthStore((s) => s.isAnonymous);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const error = useAuthStore((s) => s.error);
  const notice = useAuthStore((s) => s.notice);
  const signInAnonymously = useAuthStore((s) => s.signInAnonymously);
  const signInWithEmail = useAuthStore((s) => s.signInWithEmail);
  const signUpWithEmail = useAuthStore((s) => s.signUpWithEmail);
  const linkEmailToAnonymous = useAuthStore((s) => s.linkEmailToAnonymous);
  const signOut = useAuthStore((s) => s.signOut);
  const syncNow = useAuthStore((s) => s.syncNow);
  const clearMessages = useAuthStore((s) => s.clearMessages);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [expanded, setExpanded] = useState(false);

  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeEmail, setUpgradeEmail] = useState('');

  if (!isConfigured) {
    return (
      <div className="bv-cloud-sync-card is-offline">
        <div className="bv-cloud-sync-head">
          <div className="bv-cloud-sync-title-wrap">
            <CloudOff size={18} aria-hidden="true" />
            <div>
              <strong>Chế độ LocalStorage cục bộ</strong>
              <p>Chưa cấu hình khóa Supabase nên dữ liệu chỉ lưu trên trình duyệt hiện tại.</p>
            </div>
          </div>
          <Badge variant="outline">Offline / LocalStorage</Badge>
        </div>
      </div>
    );
  }

  const handleAnonymousSync = async () => {
    clearMessages();
    const res = await signInAnonymously();
    if (res.ok) {
      setExpanded(false);
      showToast({
        variant: 'success',
        title: 'Đã kích hoạt đồng bộ ẩn danh Supabase',
        description: 'Bạn có thể gắn Email bất kỳ lúc nào để đăng nhập trên thiết bị khác.',
      });
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();
    const res =
      mode === 'signin'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password);

    if (res.ok) {
      setPassword('');
      if (!res.requiresEmailConfirmation) {
        setExpanded(false);
        showToast({
          variant: 'success',
          title:
            mode === 'signin'
              ? 'Đã đăng nhập & đồng bộ Supabase'
              : 'Đã tạo tài khoản & kết nối Supabase',
        });
      }
    }
  };

  const handleUpgradeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    clearMessages();
    const res = await linkEmailToAnonymous(upgradeEmail);
    if (res.ok) {
      setUpgradeOpen(false);
      setUpgradeEmail('');
      showToast({
        variant: 'success',
        title: 'Đã gửi liên kết nâng cấp tài khoản',
      });
    }
  };

  const handleManualSync = async () => {
    const res = await syncNow();
    if (res.ok) {
      showToast({
        variant: 'success',
        title: 'Đã đồng bộ dữ liệu lên Supabase',
      });
    } else {
      showToast({
        variant: 'warning',
        title: 'Không thể đồng bộ',
        description: res.error,
      });
    }
  };

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  if (user) {
    return (
      <section className="bv-cloud-sync-card is-connected" aria-label="Đồng bộ đám mây Supabase">
        <div className="bv-cloud-sync-head">
          <div className="bv-cloud-sync-title-wrap">
            <Cloud size={18} aria-hidden="true" />
            <div>
              <strong>
                {isAnonymous
                  ? 'Phiên đồng bộ ẩn danh Supabase đang bật'
                  : `Đồng bộ Supabase đang bật · ${user.email}`}
              </strong>
              <p>
                {syncing
                  ? 'Đang đồng bộ hộ chiếu, Xu xanh, ví voucher và giỏ hàng...'
                  : isAnonymous
                    ? formattedSyncTime
                      ? `Đã lưu trên cloud lúc ${formattedSyncTime}. Gắn Email nếu bạn muốn chuyển dữ liệu sang thiết bị khác.`
                      : 'Dữ liệu đang được lưu tự động trên PostgreSQL Supabase dưới phiên ẩn danh.'
                    : formattedSyncTime
                      ? `Lần đồng bộ gần nhất lúc ${formattedSyncTime}. Tự động lưu khi bạn thao tác.`
                      : 'Mọi thay đổi hộ chiếu, Xu xanh, giỏ hàng được lưu lên PostgreSQL Supabase.'}
              </p>
            </div>
          </div>

          <div className="bv-cloud-sync-actions">
            <Badge variant={isAnonymous ? 'sunflower' : 'green'}>
              {isAnonymous ? 'Phiên ẩn danh · Supabase' : 'Đã kết nối Cloud'}
            </Badge>
            {isAnonymous && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<MailPlus size={14} aria-hidden="true" />}
                onClick={() => {
                  clearMessages();
                  setUpgradeOpen((prev) => !prev);
                }}
              >
                {upgradeOpen ? 'Đóng gắn Email' : 'Gắn Email giữ tài khoản'}
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              disabled={syncing}
              leftIcon={<RefreshCw size={14} aria-hidden="true" />}
              onClick={handleManualSync}
            >
              {syncing ? 'Đang đồng bộ' : 'Đồng bộ ngay'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={loading}
              leftIcon={<LogOut size={14} aria-hidden="true" />}
              onClick={() => {
                void signOut();
              }}
            >
              Đăng xuất
            </Button>
          </div>
        </div>

        {isAnonymous && upgradeOpen && (
          <form className="bv-cloud-sync-form" onSubmit={(e) => void handleUpgradeSubmit(e)}>
            <div className="bv-cloud-sync-fields">
              <Input
                label="Email muốn gắn vào phiên ẩn danh"
                type="email"
                placeholder="ban@example.com"
                value={upgradeEmail}
                onChange={(e) => setUpgradeEmail(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="md" disabled={loading}>
                {loading ? 'Đang gửi...' : 'Gửi xác thực gắn Email'}
              </Button>
            </div>
          </form>
        )}

        {notice && (
          <p className="bv-cloud-sync-msg is-notice" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="bv-cloud-sync-msg is-error" role="alert">
            {error}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="bv-cloud-sync-card" aria-label="Kết nối tài khoản Supabase">
      <div className="bv-cloud-sync-head">
        <div className="bv-cloud-sync-title-wrap">
          <Cloud size={18} aria-hidden="true" />
          <div>
            <strong>Đồng bộ đám mây Supabase (1 chạm ẩn danh hoặc Email)</strong>
            <p>
              Bấm đồng bộ ẩn danh ngay mà không cần tạo mật khẩu, hoặc đăng nhập bằng Email để
              đồng bộ sang máy khác.
            </p>
          </div>
        </div>

        <div className="bv-cloud-sync-actions">
          <Badge variant="sunflower">Hybrid · Sẵn sàng Supabase</Badge>
          <Button
            variant="primary"
            size="sm"
            disabled={loading}
            leftIcon={<Sparkles size={14} aria-hidden="true" />}
            onClick={() => void handleAnonymousSync()}
          >
            {loading ? 'Đang kết nối...' : 'Đồng bộ ngay (Ẩn danh)'}
          </Button>
          <Button
            variant={expanded ? 'ghost' : 'secondary'}
            size="sm"
            onClick={() => {
              clearMessages();
              setExpanded((prev) => !prev);
            }}
          >
            {expanded ? 'Thu gọn' : 'Đăng nhập / Đăng ký Email'}
          </Button>
        </div>
      </div>

      {notice && (
        <p className="bv-cloud-sync-msg is-notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="bv-cloud-sync-msg is-error" role="alert">
          {error}
        </p>
      )}

      {expanded && (
        <form className="bv-cloud-sync-form" onSubmit={(e) => void handleSubmit(e)}>
          <div className="bv-cloud-sync-mode-tabs" role="tablist" aria-label="Chọn hình thức">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`bv-filter-btn ${mode === 'signin' ? 'is-active' : ''}`}
              onClick={() => {
                clearMessages();
                setMode('signin');
              }}
            >
              <LogIn size={14} aria-hidden="true" />
              <span>Đăng nhập</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`bv-filter-btn ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => {
                clearMessages();
                setMode('signup');
              }}
            >
              <UserPlus size={14} aria-hidden="true" />
              <span>Đăng ký mới</span>
            </button>
          </div>

          <div className="bv-cloud-sync-fields">
            <Input
              label="Email"
              type="email"
              placeholder="ban@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Mật khẩu (tối thiểu 6 ký tự)"
              type="password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="md" disabled={loading}>
              {loading
                ? 'Đang xử lý...'
                : mode === 'signin'
                  ? 'Đăng nhập & Đồng bộ'
                  : 'Tạo tài khoản Supabase'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
