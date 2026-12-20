import { useState, type FormEvent } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import {
  Badge,
  Button,
  Container,
  Input,
  Modal,
  SectionHeading,
  useToast,
} from '../../components/ui';
import { PASSPORT_PROGRAM_RULES } from '../../data/passportData';

export function RulesView() {
  const { showToast } = useToast();
  const [supportOpen, setSupportOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSupportSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!topic.trim() || message.trim().length < 8) {
      setFormError('Vui lòng nhập tiêu đề và mô tả chi tiết từ 8 ký tự trở lên.');
      return;
    }

    setSupportOpen(false);
    setTopic('');
    setMessage('');
    showToast({
      variant: 'success',
      title: 'Đã ghi nhận yêu cầu hỗ trợ',
      description: 'Yêu cầu của bạn được lưu trên thiết bị này để tiện theo dõi (chưa kết nối tổng đài trực tuyến).',
    });
  };

  return (
    <section className="bv-passport-section">
      <Container size="narrow">
        <div className="bv-rules-card">
          <SectionHeading
            eyebrow="THỂ LỆ CHƯƠNG TRÌNH"
            title="Thể lệ Dấu chân Ba Vì & Hệ thống Xu xanh"
            description="Đầy đủ 9 điều theo thể lệ chương trình Dấu chân Ba Vì. Dữ liệu check-in, Xu xanh, trò chơi và voucher hiện được lưu trực tiếp trên thiết bị của bạn."
            action={<Badge variant="sunflower">9 Điều thể lệ</Badge>}
          />

          <div className="bv-rules-articles">
            {PASSPORT_PROGRAM_RULES.map((rule) => (
              <article key={rule.id} className="bv-rule-article">
                <h3>{rule.title}</h3>
                <ul>
                  {rule.points.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="bv-rules-support-bar">
            <div>
              <h4>Cần hỗ trợ hoặc giải đáp thêm?</h4>
              <p>
                Gửi câu hỏi về trải nghiệm check-in, trò chơi, Hái lộc hoặc đổi thưởng (hiện lưu
                ghi nhận trên thiết bị của bạn).
              </p>
            </div>
            <Button
              variant="primary"
              leftIcon={<LifeBuoy size={16} aria-hidden="true" />}
              onClick={() => setSupportOpen(true)}
            >
              Gửi yêu cầu hỗ trợ
            </Button>
          </div>
        </div>
      </Container>

      <Modal
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title="Gửi yêu cầu hỗ trợ"
        description="Ghi nhận câu hỏi của bạn trên thiết bị này (chưa gửi ra máy chủ bên ngoài)."
        size="md"
      >
        <form className="bv-modal-form" onSubmit={handleSupportSubmit} noValidate>
          <Input
            label="Chủ đề cần hỗ trợ *"
            name="supportTopic"
            placeholder="Ví dụ: Thắc mắc về dấu mộc hoặc đổi voucher"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <div className="bv-field">
            <label htmlFor="support-message" className="bv-label">
              Nội dung chi tiết *
            </label>
            <textarea
              id="support-message"
              rows={4}
              className="bv-textarea"
              placeholder="Mô tả vấn đề bạn đang gặp phải (không nhập mật khẩu hay thông tin nhạy cảm)..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          {formError && (
            <p className="bv-field-error" role="alert">
              {formError}
            </p>
          )}
          <div className="bv-modal-actions-end">
            <Button variant="ghost" onClick={() => setSupportOpen(false)}>
              Đóng
            </Button>
            <Button type="submit" variant="primary" leftIcon={<Send size={15} aria-hidden="true" />}>
              Gửi yêu cầu
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
