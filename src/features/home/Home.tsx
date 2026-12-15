import { ArrowDown, ArrowUpRight, Compass, Mountain, Sparkles, Stamp } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  ButtonLink,
  Container,
  Media,
  SectionHeading,
  TanVienDivider,
  TopographicBackdrop,
  WildSunflowerOrnament,
} from '../../components/ui';
import {
  ParallaxFrame,
  Reveal,
  StaggerGroup,
  StaggerItem,
  TextReveal,
} from '../../components/motion';
import { ASSET_REGISTRY, media } from '../../config/assets';
import './Home.css';

const EXPLORE_CHAPTERS = [
  {
    category: 'nature',
    title: 'Thiên nhiên & Cảnh quan',
    subtitle: 'Một miền xanh – Muôn điều khám phá',
    highlights: 'Vườn quốc gia Ba Vì · Thiên Sơn - Suối Ngà · Khoang Xanh · Hồ Suối Hai · Đồi chè Ba Trại',
    slot: ASSET_REGISTRY['home.nature'],
  },
  {
    category: 'heritage',
    title: 'Văn hóa & Di sản',
    subtitle: 'Chạm vào những giá trị di sản xứ Đoài',
    highlights: 'Khu di tích K9 - Đá Chông · Đền Thượng, Trung, Hạ · Nhà thờ cổ · Bản Miền · Văn hóa Mường',
    slot: ASSET_REGISTRY['home.heritage'],
  },
  {
    category: 'experience',
    title: 'Trải nghiệm & Nghỉ dưỡng',
    subtitle: 'Kết nối với thiên nhiên và cộng đồng',
    highlights: 'Ao Vua · Trang trại bò sữa · Hái chè Ba Trại · Tắm lá thuốc Dao · Cắm trại & Resort',
    slot: ASSET_REGISTRY['home.experience'],
  },
] as const;

const PASSPORT_LINKS = [
  { label: 'Hộ chiếu Ba Vì (12 dấu mộc)', to: '/dau-chan/ho-chieu' },
  { label: 'Trò chơi khám phá Ba Vì', to: '/dau-chan/tro-choi' },
  { label: 'Hái lộc Ba Vì (Xu xanh)', to: '/dau-chan/hai-loc' },
  { label: 'Đổi thưởng & Ví Voucher', to: '/dau-chan/doi-thuong' },
] as const;

const SPECIALTY_GROUPS = [
  {
    code: 'A',
    title: 'Đặc sản Ba Vì',
    items: 'Bánh sữa Ba Vì · Sữa tươi Ba Vì · Chè Ba Trại · Mật ong Ba Vì',
  },
  {
    code: 'B',
    title: 'Nông sản địa phương',
    items: 'Nông sản theo mùa · Sản phẩm chế biến OCOP · Dược liệu & thảo mộc bản địa',
  },
  {
    code: 'C',
    title: 'Tinh hoa thủ công',
    items: 'Thổ cẩm dệt tay người Mường · Thủ công tự nhiên · Tri thức dân gian người Dao',
  },
] as const;

const NEWS_TEASERS = [
  {
    id: 'bai-1',
    date: '04/10/2026',
    category: 'Thiên nhiên & Trải nghiệm',
    title: 'Ba Vì vào mùa săn mây, hàng nghìn du khách đổ về đón bình minh trên đỉnh Tản Viên',
    excerpt:
      'Ở độ cao 1.227 m, biển mây trắng bồng bềnh phủ kín sườn núi biến bình minh trên đỉnh Tản Viên thành điểm hẹn đáng nhớ mỗi dịp cuối năm.',
  },
  {
    id: 'bai-2',
    date: '19/10/2026',
    category: 'Tin tức du lịch',
    title: 'Ba Vì hướng tới trở thành khu du lịch quốc gia vào năm 2030',
    excerpt:
      'Định hướng phát triển du lịch sinh thái, bảo tồn di sản Tản Viên Sơn Thánh và gắn kết cộng đồng bản địa phía Tây Thủ đô.',
  },
  {
    id: 'bai-5',
    date: '13/12/2026',
    category: 'Văn hóa & Lễ hội',
    title: 'Ba Vì tổ chức lễ dâng hương tưởng niệm Đức Thánh Tản Viên Sơn năm 2026',
    excerpt:
      'Nghi thức rước kiệu truyền thống và không gian văn hóa tâm linh tại di tích Đền Thượng giữ gìn mạch nguồn di sản phi vật thể quốc gia.',
  },
] as const;

export function Home() {
  const heroSlot = ASSET_REGISTRY['home.hero'];
  const introSlot = ASSET_REGISTRY['home.intro'];
  const shopSlot = ASSET_REGISTRY['home.shop'];
  const newsSlot = ASSET_REGISTRY['home.news'];
  const hasRealHeroMedia = Boolean(
    media.heroVideo || media.heroPoster || heroSlot.src || heroSlot.videoSrc,
  );

  const scrollToIntro = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById('intro')
      ?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="bv-home">
      {/* =====================================================================
          HERO — Cinematic TVC Stage (generous visual space for official media)
         ===================================================================== */}
      <section className="bv-hero">
        <div className="bv-hero-media">
          <Media
            label={heroSlot.alt}
            path={media.heroPoster ?? heroSlot.src}
            videoPath={media.heroVideo ?? heroSlot.videoSrc}
            posterPath={media.heroPoster ?? heroSlot.posterSrc}
            variant="forest"
            showPlaceholderBadge={false}
          />
        </div>
        <div className="bv-hero-scrim" aria-hidden="true" />

        <Container className="bv-hero-inner">
          <div className="bv-hero-content">
            <p className="eyebrow bv-hero-eyebrow">
              <span className="bv-hero-rule" aria-hidden="true" />
              <span>BA VÌ (HÀ NỘI)</span>
            </p>

            <TextReveal>
              <h1 className="bv-hero-title">
                <span className="bv-hero-wordmark" translate="no">
                  BA VÌ
                </span>
                <em className="bv-hero-subtitle-serif">Điểm đến du lịch xanh</em>
              </h1>
            </TextReveal>

            <p className="bv-hero-tagline">Kết nối di sản và cộng đồng</p>

            <div className="bv-hero-actions">
              <ButtonLink to="/kham-pha" variant="light" size="lg">
                Khám phá Ba Vì
              </ButtonLink>
              <ButtonLink to="/hanh-trinh/thiet-ke" variant="secondary" size="lg">
                Thiết kế hành trình
              </ButtonLink>
            </div>
          </div>
        </Container>

        <div className="bv-hero-bottom">
          <a className="bv-scroll-cue" href="#intro" onClick={scrollToIntro}>
            <span className="bv-scroll-line" aria-hidden="true" />
            <ArrowDown size={15} aria-hidden="true" />
            <span>Cuộn để khám phá</span>
          </a>
          <span className="bv-hero-credit">
            {hasRealHeroMedia ? 'BA VÌ · HÀ NỘI' : 'MINH HỌA TẠM · CHỜ TVC KHÁCH HÀNG'}
          </span>
        </div>
      </section>

      {/* =====================================================================
          VỀ BA VÌ — Two-Beat Editorial Magazine Spread
         ===================================================================== */}
      <section id="intro" className="section bv-intro-section">
        <TopographicBackdrop className="bv-intro-topo" />

        <Container className="bv-intro-container">
          {/* Beat 1: Geography & Identity + Wide Editorial Frame */}
          <Reveal className="bv-intro-beat-one">
            <div className="bv-intro-lead-col">
              <p className="eyebrow">VỀ BA VÌ</p>
              <h2 className="bv-intro-heading">Một miền xanh, muôn điều khám phá.</h2>
              <p className="bv-intro-lead">
                Nằm cách trung tâm Hà Nội khoảng 60km về phía Tây, Ba Vì là điểm đến du lịch xanh
                kết hợp nghỉ dưỡng, khám phá thiên nhiên và trải nghiệm văn hóa bản địa. Được thiên
                nhiên ưu ái với địa hình đa dạng, khí hậu trong lành cùng hệ sinh thái phong phú, Ba
                Vì nổi bật với dãy núi Tản Viên hùng vĩ, Vườn quốc gia Ba Vì, Khoang Xanh - Ao Vua
                mát mẻ và những đồi chè xanh trải dài. Đây cũng là vùng đất lưu giữ nhiều giá trị
                lịch sử, tín ngưỡng như đền thờ Đức Thánh Tản Viên và văn hóa truyền thống của cộng
                đồng các dân tộc Kinh, Mường, Dao.
              </p>

              <dl className="bv-fact-plate" aria-label="Dấu ấn miền núi Tản">
                <div>
                  <dt>Vị trí</dt>
                  <dd>~60km phía Tây Hà Nội</dd>
                </div>
                <div>
                  <dt>Cộng đồng</dt>
                  <dd>Kinh · Mường · Dao</dd>
                </div>
                <div>
                  <dt>Biểu tượng</dt>
                  <dd>Núi Tản Viên · Sông Đà</dd>
                </div>
              </dl>
            </div>

            <div className="bv-intro-visual">
              <ParallaxFrame className="bv-intro-frame">
                <Media
                  label={introSlot.alt}
                  path={introSlot.src}
                  variant={introSlot.mood}
                  aspectRatio="4/3"
                  caption="DÃY NÚI TẢN VIÊN · KHÔNG GIAN SINH THÁI PHÍA TÂY HÀ NỘI"
                />
              </ParallaxFrame>
            </div>
          </Reveal>

          {/* Beat 2: Inverted Spread — Pull-Quote + Experience Narrative & CTA */}
          <Reveal className="bv-intro-beat-two">
            <div className="bv-quote-column">
              <WildSunflowerOrnament size={28} className="bv-quote-ornament" />
              <blockquote className="bv-manifesto-quote">
                Mỗi bước chân trên mảnh đất Ba Vì là một cơ hội để trở về với thiên nhiên, chạm vào
                những giá trị di sản và kết nối với những con người đang từng ngày gìn giữ bản sắc
                quê hương.
              </blockquote>
            </div>

            <div className="bv-narrative-column">
              <p className="bv-pillar-line" aria-label="Ba trụ cột trải nghiệm">
                <span>Du lịch sinh thái</span>
                <span aria-hidden="true">·</span>
                <span>Du lịch văn hóa – tâm linh</span>
                <span aria-hidden="true">·</span>
                <span>Du lịch cộng đồng</span>
              </p>

              <p>
                Với những lợi thế riêng có, Ba Vì mang đến cho du khách đa dạng loại hình trải
                nghiệm. Tại đây, du khách có thể trekking xuyên rừng, săn mây trên đỉnh núi,
                check-in, ngắm hoa dã quỳ, khám phá những di tích cổ kính, trải nghiệm hái chè,
                tham quan trang trại bò sữa hay tìm hiểu nghề thuốc Nam truyền thống của người Dao…,
                qua đó cảm nhận trọn vẹn vẻ đẹp thiên nhiên và đời sống bình dị của người dân miền
                núi Tản.
              </p>

              <p className="bv-intro-close">
                Hãy để hành trình khám phá Ba Vì của bạn bắt đầu từ đây.
              </p>
              <ButtonLink to="/kham-pha" variant="primary">
                Bắt đầu khám phá
              </ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* =====================================================================
          KHÁM PHÁ BA VÌ — Asymmetric 1 + 2 Magazine Grid
         ===================================================================== */}
      <section className="section section-tint bv-explore-section">
        <Container>
          <SectionHeading
            eyebrow="KHÁM PHÁ BA VÌ"
            title="Một miền xanh – Muôn điều khám phá."
            description="Từ những cánh rừng đại ngàn, những dòng suối len lỏi dưới chân núi Tản đến những mái đền cổ kính và bản làng bình dị, Ba Vì luôn có những điều thú vị đang chờ bạn khám phá."
            action={
              <ButtonLink to="/kham-pha" variant="secondary">
                Xem tất cả điểm đến
              </ButtonLink>
            }
          />

          <Reveal className="bv-magazine-grid">
            {EXPLORE_CHAPTERS.map((item, idx) => (
              <div
                key={item.category}
                className={idx === 0 ? 'bv-mag-lead' : 'bv-mag-secondary'}
              >
                <Link to={`/kham-pha?category=${item.category}`} className="bv-mag-card">
                  <div className="bv-mag-media">
                    <Media
                      label={item.title}
                      path={item.slot.src}
                      variant={item.slot.mood}
                      aspectRatio={idx === 0 ? '4/5' : '16/9'}
                      hoverZoom
                    />
                  </div>
                  <div className="bv-mag-copy">
                    <span className="eyebrow">{item.title}</span>
                    <h3>{item.subtitle}</h3>
                    <p>{item.highlights}</p>
                    <span className="text-link">
                      <span>Khám phá ngay</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* =====================================================================
          HÀNH TRÌNH BA VÌ — Deep Forest Band + Artistic Illustrated Travel Map
         ===================================================================== */}
      <section className="section feature-band bv-journey-band bv-dark-surface">
        <Container className="bv-journey-grid">
          <div className="bv-journey-copy">
            <Reveal>
              <p className="eyebrow bv-journey-eyebrow">HÀNH TRÌNH BA VÌ</p>
              <h2 className="bv-journey-title">
                Ba Vì theo cách của riêng bạn.
                <em>Chỉ với 6 câu hỏi.</em>
              </h2>
              <p className="bv-journey-desc">
                Bạn muốn thức dậy giữa rừng thông, khám phá những miền di sản hay tận hưởng một kỳ
                nghỉ dưỡng bên người thân yêu? Hãy chia sẻ người đồng hành, thời gian, ngân sách và
                sở thích để gợi ý tối đa ba hành trình phù hợp nhất.
              </p>
            </Reveal>

            <StaggerGroup className="bv-journey-steps">
              <StaggerItem className="bv-journey-step">
                <span>01</span>
                <div>
                  <strong>6 câu hỏi cá nhân hóa</strong>
                  <p>Người đồng hành, thời gian, ngân sách, sở thích, phương tiện và nhịp đi.</p>
                </div>
              </StaggerItem>
              <StaggerItem className="bv-journey-step">
                <span>02</span>
                <div>
                  <strong>Đối chiếu lịch mở cửa &amp; dự toán</strong>
                  <p>Tách riêng chi phí cá nhân, chi phí chung và phần cần xác nhận trước.</p>
                </div>
              </StaggerItem>
              <StaggerItem className="bv-journey-step">
                <span>03</span>
                <div>
                  <strong>So sánh &amp; lưu giữ hành trình</strong>
                  <p>Lịch trình chi tiết theo giờ, tuyến đường gợi ý và ghi chú du lịch xanh.</p>
                </div>
              </StaggerItem>
            </StaggerGroup>

            <div className="bv-journey-cta">
              <ButtonLink to="/hanh-trinh/thiet-ke" variant="light" size="lg">
                Thiết kế hành trình
              </ButtonLink>
              <ButtonLink to="/hanh-trinh" variant="secondary" size="lg">
                Xem khung lịch trình
              </ButtonLink>
            </div>
            <p className="bv-section-status">
              <Badge variant="sunflower">30 lịch trình BV01–BV30 · Đang phát triển</Badge>
            </p>
          </div>

          <Reveal className="bv-route-board">
            <figure className="bv-route-card">
              <div className="bv-route-card-top">
                <span className="eyebrow">BẢN ĐỒ KHÔNG GIAN DU LỊCH BA VÌ</span>
                <Compass size={18} aria-hidden="true" />
              </div>

              <svg
                className="bv-travel-map"
                viewBox="0 0 520 350"
                role="img"
                aria-label="Bản đồ minh họa không gian du lịch Ba Vì gồm Sông Đà, Hồ Suối Hai, Vườn quốc gia, Đền Thượng và Đồi chè Ba Trại"
              >
                {/* Topographic contour rings around Mount Tản Viên */}
                <g fill="none" stroke="rgba(248, 245, 237, 0.14)" strokeWidth="1">
                  <ellipse cx="255" cy="182" rx="185" ry="128" />
                  <ellipse cx="255" cy="182" rx="135" ry="92" />
                  <ellipse cx="255" cy="182" rx="88" ry="58" strokeDasharray="4 6" />
                  <ellipse cx="255" cy="182" rx="46" ry="30" stroke="rgba(225, 181, 75, 0.35)" />
                </g>

                {/* Sông Đà River (West) */}
                <path
                  d="M28 18 C52 92, 24 166, 62 238 C86 284, 72 318, 94 342"
                  fill="none"
                  stroke="rgba(138, 184, 168, 0.38)"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
                <text x="20" y="132" className="bv-map-water-label" transform="rotate(-76 20 132)">
                  SÔNG ĐÀ
                </text>

                {/* Hồ Suối Hai (East) */}
                <path
                  d="M362 195 C388 180, 434 190, 444 216 C454 242, 412 260, 382 244 C356 230, 344 208, 362 195 Z"
                  fill="rgba(138, 184, 168, 0.24)"
                  stroke="rgba(138, 184, 168, 0.5)"
                  strokeWidth="1.2"
                />
                <text x="398" y="224" textAnchor="middle" className="bv-map-water-label">
                  Hồ Suối Hai
                </text>

                {/* Subtle 3-Peak Tản Viên Ridge Silhouette */}
                <path
                  d="M150 202 L205 148 L235 170 L262 130 L292 168 L322 152 L364 202"
                  fill="none"
                  stroke="rgba(248, 245, 237, 0.28)"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />

                {/* Compass Rose (North) */}
                <g transform="translate(468 46)" stroke="rgba(225, 181, 75, 0.72)" fill="none">
                  <circle cx="0" cy="0" r="18" strokeWidth="1" strokeOpacity="0.45" />
                  <path d="M0 -14 L3.5 -3 L0 0 L-3.5 -3 Z" fill="#E1B54B" stroke="none" />
                  <path d="M0 14 L3.5 3 L0 0 L-3.5 3 Z" strokeWidth="1" />
                  <path d="M-12 0 H12" strokeWidth="0.9" strokeOpacity="0.5" />
                  <text
                    x="0"
                    y="-22"
                    textAnchor="middle"
                    fill="#E1B54B"
                    stroke="none"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="1.5"
                  >
                    B
                  </text>
                </g>

                {/* Illustrated Expedition Route */}
                <path
                  d="M462 308 C390 296, 355 268, 315 245 C270 218, 286 172, 260 156 C228 136, 178 158, 148 118 C126 88, 138 66, 178 58"
                  fill="none"
                  stroke="#E1B54B"
                  strokeWidth="2.2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Landmark 1: Hà Nội gateway */}
                <g transform="translate(462 308)">
                  <circle r="5" fill="#F8F5ED" />
                  <text x="-12" y="-12" textAnchor="end" className="bv-map-label">
                    Hướng Hà Nội (~60km)
                  </text>
                </g>

                {/* Landmark 2: Vườn quốc gia Ba Vì */}
                <g transform="translate(315 245)">
                  <circle r="11" fill="rgba(225, 181, 75, 0.16)" />
                  <circle r="5.5" fill="#E1B54B" />
                  <text x="0" y="22" textAnchor="middle" className="bv-map-label">
                    Vườn quốc gia Ba Vì
                  </text>
                </g>

                {/* Landmark 3: Đền Thượng · Đỉnh Tản Viên */}
                <g transform="translate(260 156)">
                  <polygon points="0,-9 8,6 -8,6" fill="#E1B54B" />
                  <text x="14" y="-6" className="bv-map-label-strong">
                    Đỉnh Tản Viên · Đền Thượng
                  </text>
                </g>

                {/* Landmark 4: Nhà thờ cổ & Rừng thông */}
                <g transform="translate(148 118)">
                  <circle r="5.5" fill="#E1B54B" />
                  <text x="-10" y="-12" textAnchor="start" className="bv-map-label">
                    Nhà thờ cổ · Rừng thông
                  </text>
                </g>

                {/* Landmark 5: Đồi chè Ba Trại */}
                <g transform="translate(178 58)">
                  <circle r="10" fill="rgba(225, 181, 75, 0.18)" />
                  <circle r="5.5" fill="#F8F5ED" stroke="#E1B54B" strokeWidth="2" />
                  <text x="14" y="4" className="bv-map-label-strong">
                    Đồi chè Ba Trại
                  </text>
                </g>
              </svg>

              <figcaption className="bv-map-disclaimer">
                Bản đồ minh họa không gian du lịch — không phải tuyến đường hay tỷ lệ thực tế.
              </figcaption>
            </figure>
          </Reveal>
        </Container>
      </section>

      {/* =====================================================================
          DẤU CHÂN BA VÌ — Tactile E-Passport Artifact Split
         ===================================================================== */}
      <section className="section bv-passport-section">
        <Container className="bv-passport-grid">
          <Reveal className="bv-passport-artifact-wrap">
            <div className="bv-passport-book">
              <div className="bv-passport-spine" aria-hidden="true" />
              <div className="bv-passport-cover">
                <div className="bv-passport-head">
                  <span>BA VÌ TRAVEL PASSPORT</span>
                  <Badge variant="simulation">Mô phỏng LocalStorage</Badge>
                </div>
                <div className="bv-passport-crest">
                  <Mountain size={34} strokeWidth={1.25} aria-hidden="true" />
                  <p className="bv-passport-cover-title">
                    HỘ CHIẾU
                    <br />
                    DU LỊCH BA VÌ
                  </p>
                  <small>Điểm đến du lịch xanh · Kết nối di sản và cộng đồng</small>
                </div>
                <div className="bv-passport-stamps-bar">
                  <span className="bv-stamp-pill">
                    <Stamp size={13} aria-hidden="true" /> 12 dấu mộc P01–P12
                  </span>
                  <span className="bv-stamp-pill">
                    <Sparkles size={13} aria-hidden="true" /> Xu xanh &amp; Hái lộc
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="bv-passport-copy">
            <p className="eyebrow">DẤU CHÂN BA VÌ</p>
            <h2>Một cuốn hộ chiếu, trăm miền ký ức.</h2>
            <p>
              Mỗi chuyến đi đều để lại những câu chuyện đáng nhớ. Với Dấu chân Ba Vì, mỗi địa điểm
              bạn ghé thăm, mỗi thử thách kiến thức bạn vượt qua đều trở thành dấu ấn trên cuốn hộ
              chiếu điện tử cá nhân.
            </p>

            <ul className="bv-index-list">
              {PASSPORT_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>
                    <span>{item.label}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>

            <ButtonLink to="/dau-chan" variant="primary">
              Khám phá Dấu chân Ba Vì
            </ButtonLink>
          </Reveal>
        </Container>
      </section>

      {/* =====================================================================
          TINH HOA BA VÌ — Botanical Specialty Split
         ===================================================================== */}
      <section className="section section-botanical bv-shop-section">
        <Container className="bv-shop-grid">
          <Reveal className="bv-shop-copy">
            <p className="eyebrow">TINH HOA BA VÌ</p>
            <h2>Hương vị quê hương – Tinh hoa đất Tản.</h2>
            <p>
              Từ những trang trại bò sữa dưới chân núi Tản, những đồi chè xanh trải dài ở Ba Trại
              đến nghề thủ công truyền thống của cộng đồng địa phương — không gian quảng bá sản vật
              gắn với du lịch xanh và sinh kế bản địa.
            </p>

            <dl className="bv-specialty-list">
              {SPECIALTY_GROUPS.map((group) => (
                <div key={group.code} className="bv-specialty-row">
                  <dt>
                    <span>{group.code}.</span> {group.title}
                  </dt>
                  <dd>{group.items}</dd>
                </div>
              ))}
            </dl>

            <div className="bv-shop-actions">
              <ButtonLink to="/tinh-hoa" variant="primary">
                Khám phá sản vật
              </ButtonLink>
              <Badge variant="simulation">Gian hàng mô phỏng</Badge>
            </div>
          </Reveal>

          <Reveal className="bv-shop-visual">
            <Media
              label={shopSlot.alt}
              path={shopSlot.src}
              variant={shopSlot.mood}
              aspectRatio="4/3"
              caption="SẢN VẬT · NÔNG SẢN · THỦ CÔNG BA VÌ"
            />
          </Reveal>
        </Container>
      </section>

      <Container>
        <TanVienDivider />
      </Container>

      {/* =====================================================================
          BA VÌ NEWS — Editorial Journal Strip
         ===================================================================== */}
      <section className="section bv-news-section">
        <Container>
          <SectionHeading
            eyebrow="BA VÌ NEWS"
            title="Câu chuyện từ miền núi Tản."
            description="Cập nhật mùa săn mây, định hướng phát triển khu du lịch quốc gia và đời sống văn hóa cộng đồng Ba Vì."
            action={
              <ButtonLink to="/tin-tuc" variant="secondary">
                Xem tất cả bài viết
              </ButtonLink>
            }
          />

          <Reveal className="bv-news-editorial">
            <div className="bv-news-lead">
              <Link to="/tin-tuc" className="bv-news-lead-card">
                <Media
                  label={NEWS_TEASERS[0].title}
                  path={newsSlot.src}
                  variant="news"
                  aspectRatio="16/9"
                  hoverZoom
                />
                <div className="bv-news-lead-body">
                  <div className="bv-news-meta">
                    <span className="eyebrow">{NEWS_TEASERS[0].category}</span>
                    <span>{NEWS_TEASERS[0].date}</span>
                  </div>
                  <h3>{NEWS_TEASERS[0].title}</h3>
                  <p>{NEWS_TEASERS[0].excerpt}</p>
                  <span className="text-link">
                    <span>Đọc bài viết</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>

            <div className="bv-news-stack">
              {NEWS_TEASERS.slice(1).map((article) => (
                <Link key={article.id} to="/tin-tuc" className="bv-news-row">
                  <div className="bv-news-meta">
                    <span className="eyebrow">{article.category}</span>
                    <span>{article.date}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt}</p>
                  <span className="text-link">
                    <span>Xem tại Ba Vì News</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
