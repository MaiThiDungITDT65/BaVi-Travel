import { useState } from 'react';
import { Compass, Mail, Search, Sparkles } from 'lucide-react';
import {
  ArticleCard,
  Badge,
  Breadcrumb,
  Button,
  ButtonLink,
  Carousel,
  Container,
  DestinationCard,
  Drawer,
  EmptyState,
  IconButton,
  ImageGallery,
  Input,
  LoadingState,
  Media,
  Modal,
  PageHero,
  ProductCard,
  SectionHeading,
  Select,
  Skeleton,
  Tabs,
  useToast,
} from '../../components/ui';
import './ComponentShowcase.css';

const COLOR_TOKENS = [
  { name: 'Deep Forest', varName: '--color-forest', hex: '#123D30' },
  { name: 'Natural Green', varName: '--color-green', hex: '#64845B' },
  { name: 'Warm Ivory', varName: '--color-ivory', hex: '#F8F5ED' },
  { name: 'Wild Sunflower', varName: '--color-sunflower', hex: '#E1B54B' },
  { name: 'Mountain Black', varName: '--color-ink', hex: '#202820' },
  { name: 'Pure White', varName: '--color-white', hex: '#FFFFFF' },
];

export function ComponentShowcase() {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [favDest, setFavDest] = useState(false);
  const [favProduct, setFavProduct] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [categorySelect, setCategorySelect] = useState('nature');

  return (
    <div className="bv-showcase">
      <PageHero
        eyebrow="DEV ONLY · DESIGN SYSTEM & SHARED UI"
        title="Component Showcase"
        description="Thư viện component chuẩn hóa dành cho Developer A và Developer B kiểm tra biến thể, tương tác và khả năng tái sử dụng."
        breadcrumbs={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Dev Showcase' },
        ]}
        actions={<Badge variant="sunflower">Chỉ hiển thị ở môi trường Development</Badge>}
      />

      <Container className="bv-showcase-sections">
        {/* 1. Color & Typography Tokens */}
        <section className="bv-showcase-block">
          <SectionHeading
            eyebrow="01 / TOKENS"
            title="Bảng màu & Typography tiếng Việt"
            description="Bộ màu thương hiệu và thang chữ Montserrat Variable kết hợp Playfair Display Variable."
          />
          <div className="bv-swatch-grid">
            {COLOR_TOKENS.map((c) => (
              <div key={c.hex} className="bv-swatch">
                <div className="bv-swatch-chip" style={{ background: c.hex }} />
                <strong>{c.name}</strong>
                <code>{c.hex}</code>
                <small>{c.varName}</small>
              </div>
            ))}
          </div>
          <div className="bv-type-specimen">
            <p className="eyebrow">PLAYFAIR DISPLAY VARIABLE · TIÊU ĐỀ NGHỆ THUẬT</p>
            <p className="bv-specimen-display">
              Đỉnh Tản Viên giữa biển mây đại ngàn xứ Đoài — Ă Â Đ Ê Ô Ơ Ư.
            </p>
            <p className="eyebrow">MONTSERRAT VARIABLE · BODY &amp; ĐIỀU HƯỚNG</p>
            <p>
              Nằm cách trung tâm Hà Nội khoảng 60km về phía Tây, Ba Vì kết nối thiên nhiên rừng núi,
              giá trị di sản và cộng đồng Kinh, Mường, Dao.
            </p>
          </div>
        </section>

        {/* 2. Buttons, IconButtons, Badges, Breadcrumbs */}
        <section className="bv-showcase-block">
          <SectionHeading eyebrow="02 / ACTIONS & BADGES" title="Button, IconButton, Badge & Breadcrumb" />
          <div className="bv-showcase-row">
            <Button variant="primary">Primary Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="accent" leftIcon={<Sparkles size={15} />}>
              Accent Sunflower
            </Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="primary" loading>
              Đang xử lý
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <ButtonLink to="/kham-pha" variant="secondary">
              ButtonLink
            </ButtonLink>
            <IconButton aria-label="Tìm kiếm mẫu" icon={<Search size={18} />} variant="outline" />
            <IconButton
              aria-label="Hành trình mẫu"
              icon={<Compass size={18} />}
              variant="solid"
              badgeCount={3}
            />
          </div>
          <div className="bv-showcase-row" style={{ marginTop: '1.25rem' }}>
            <Badge variant="forest">Thiên nhiên</Badge>
            <Badge variant="green">Du lịch xanh</Badge>
            <Badge variant="sunflower">Mùa săn mây</Badge>
            <Badge variant="ivory">Hành trình mẫu</Badge>
            <Badge variant="outline">Hết hàng</Badge>
            <Badge variant="simulation">Mô phỏng LocalStorage</Badge>
          </div>
          <div style={{ marginTop: '1.25rem' }}>
            <Breadcrumb
              items={[
                { label: 'Trang chủ', to: '/' },
                { label: 'Khám phá Ba Vì', to: '/kham-pha' },
                { label: 'Vườn quốc gia Ba Vì' },
              ]}
            />
          </div>
        </section>

        {/* 3. Cards */}
        <section className="bv-showcase-block">
          <SectionHeading
            eyebrow="03 / DOMAIN CARDS"
            title="DestinationCard, ArticleCard & ProductCard"
          />
          <div className="bv-card-demo-grid">
            <DestinationCard
              title="Vườn quốc gia Ba Vì"
              categoryLabel="Thiên nhiên"
              description="Khám phá cung đường xuyên rừng, săn mây trên đỉnh núi Tản và sắc vàng mùa hoa dã quỳ."
              to="/kham-pha"
              mood="forest"
              meta="3–5 giờ"
              isFavorite={favDest}
              onToggleFavorite={() => setFavDest((v) => !v)}
            />
            <ArticleCard
              title="Ba Vì vào mùa săn mây, hàng nghìn du khách đón bình minh trên đỉnh Tản Viên"
              excerpt="Ở độ cao 1.227 m, biển mây trắng bồng bềnh phủ kín núi rừng Ba Vì tạo nên khung cảnh kỳ thú."
              date="04/10/2026"
              category="Ba Vì News"
              to="/tin-tuc"
            />
            <ProductCard
              name="Chè xanh Ba Trại (Hộp mẫu)"
              producer="Hợp tác xã vùng chè Ba Trại"
              category="Đặc sản"
              price={120000}
              to="/tinh-hoa"
              mood="tea"
              isFavorite={favProduct}
              onToggleFavorite={() => setFavProduct((v) => !v)}
              onAddToCart={() =>
                showToast({
                  title: 'Đã thử thao tác thêm giỏ (Showcase)',
                  description: 'Giỏ hàng thực tế sẽ được Developer B kết nối.',
                  variant: 'success',
                })
              }
            />
          </div>
        </section>

        {/* 4. Media, ImageGallery & Carousel */}
        <section className="bv-showcase-block">
          <SectionHeading eyebrow="04 / MEDIA & NAVIGATION" title="ImageGallery, Tabs & Carousel" />
          <div className="bv-two-col">
            <ImageGallery
              items={[
                { id: '1', label: 'Đại ngàn Tản Viên', mood: 'forest', caption: 'Cung đường rừng thông' },
                { id: '2', label: 'Cụm Đền Thượng - Trung - Hạ', mood: 'heritage', caption: 'Di sản tâm linh' },
                { id: '3', label: 'Đồi chè Ba Trại', mood: 'tea', caption: 'Nông nghiệp bản địa' },
              ]}
            />
            <Tabs
              variant="editorial"
              items={[
                {
                  id: 'tab-1',
                  label: 'Tổng quan',
                  badge: 3,
                  content: <p>Nội dung tab Tổng quan hỗ trợ điều hướng bàn phím Left/Right/Home/End.</p>,
                },
                {
                  id: 'tab-2',
                  label: 'Ghi chú xanh',
                  content: <p>Mang theo bình nước cá nhân và tôn trọng hệ sinh thái Vườn quốc gia.</p>,
                },
                {
                  id: 'tab-3',
                  label: 'Đã khóa',
                  disabled: true,
                  content: <p>Tab bị khóa.</p>,
                },
              ]}
            />
          </div>

          <div style={{ marginTop: '2rem' }}>
            <Carousel
              ariaLabel="Carousel mẫu"
              items={[
                <Media key="c1" label="Slide 1 — Rừng thông" variant="forest" aspectRatio="16/9" />,
                <Media key="c2" label="Slide 2 — Di sản xứ Đoài" variant="heritage" aspectRatio="16/9" />,
                <Media key="c3" label="Slide 3 — Hồ Suối Hai" variant="lake" aspectRatio="16/9" />,
                <Media key="c4" label="Slide 4 — Tinh hoa thủ công" variant="craft" aspectRatio="16/9" />,
              ]}
            />
          </div>
        </section>

        {/* 5. Forms, Overlays & Feedback */}
        <section className="bv-showcase-block">
          <SectionHeading eyebrow="05 / FORMS, OVERLAYS & STATES" title="Input, Select, Modal, Drawer, Toast, Skeleton" />
          <div className="bv-two-col">
            <div className="bv-stack">
              <Input
                label="Tìm kiếm điểm đến"
                placeholder="Nhập tên địa danh..."
                leftIcon={<Mail size={16} />}
                hint="Gợi ý: Đền Thượng, Khoang Xanh, Bản Miền"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              <Select
                label="Nhóm chủ đề"
                value={categorySelect}
                onChange={(e) => setCategorySelect(e.target.value)}
                options={[
                  { value: 'nature', label: 'Thiên nhiên & Cảnh quan' },
                  { value: 'heritage', label: 'Văn hóa & Di sản' },
                  { value: 'experience', label: 'Trải nghiệm & Nghỉ dưỡng' },
                ]}
              />
              <div className="bv-showcase-row">
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  Mở Modal
                </Button>
                <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                  Mở Drawer
                </Button>
                <Button
                  variant="accent"
                  onClick={() =>
                    showToast({
                      title: 'Thông báo mẫu từ ToastProvider',
                      description: 'Tự động đóng sau 4.2 giây và hỗ trợ aria-live.',
                      variant: 'info',
                    })
                  }
                >
                  Hiển thị Toast
                </Button>
              </div>
            </div>

            <div className="bv-stack">
              <LoadingState
                label="Đang lựa chọn hành trình phù hợp…"
                steps={[
                  'Đang tìm kiếm những điểm đến phù hợp…',
                  'Đang sắp xếp tuyến đường di chuyển…',
                ]}
              />
              <Skeleton variant="text" lines={3} />
            </div>
          </div>

          <EmptyState title="Ví dụ EmptyState chuẩn">
            Dùng cho danh sách trống hoặc trang đang phát triển theo đặc tả khách hàng.
          </EmptyState>
        </section>
      </Container>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Modal chuẩn Design System"
        description="Hỗ trợ phím Escape, khóa cuộn nền và khôi phục focus khi đóng."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Đóng
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Xác nhận
            </Button>
          </>
        }
      >
        <p>Nội dung hộp thoại tuân thủ bảng màu Warm Ivory × Deep Forest.</p>
      </Modal>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Drawer mẫu">
        <p>Ngăn kéo bên phải sử dụng hiệu ứng chuyển động mượt từ Motion system.</p>
      </Drawer>
    </div>
  );
}
