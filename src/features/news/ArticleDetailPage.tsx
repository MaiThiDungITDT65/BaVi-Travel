import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, Film, MapPin } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  ArticleCard,
  Badge,
  Breadcrumb,
  ButtonLink,
  Container,
  EmptyState,
  ImageGallery,
  Media,
  PageHero,
  SectionHeading,
} from '../../components/ui';
import { getArticleAssetSlot } from '../../config/assets';
import { buildArticleDetailRoute, buildDestinationDetailRoute, ROUTES } from '../../constants';
import {
  findArticleBySlugOrId,
  getArticleHeadings,
  getRelatedArticles,
} from '../../data/articles';
import { CATEGORY_LABELS, EXPLORE_DESTINATION_BY_ID } from '../../data/destinations';
import type { ArticleBlock } from '../../types';
import { NewsPhotoCredit } from './NewsPhotoCredit';

export function ArticleDetailPage() {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const article = findArticleBySlugOrId(slugOrId);

  useEffect(() => {
    const previousTitle = document.title;
    if (article) {
      document.title = `${article.title} - Ba Vì News | BaVi-Travel`;
    } else {
      document.title = 'Không tìm thấy bài viết - Ba Vì News | BaVi-Travel';
    }
    return () => {
      document.title = previousTitle;
    };
  }, [article]);

  if (!article) {
    return (
      <div className="bv-article-not-found">
        <PageHero
          eyebrow="BA VÌ NEWS · 404"
          title="Chưa tìm thấy bài viết này"
          description="Đường dẫn bài báo không tồn tại trong chuyên mục Ba Vì News."
          breadcrumbs={[
            { label: 'Trang chủ', to: ROUTES.HOME },
            { label: 'Ba Vì News', to: ROUTES.NEWS },
            { label: 'Không tìm thấy' },
          ]}
        />
        <Container className="section">
          <EmptyState
            eyebrow="BÀI VIẾT KHÔNG TỒN TẠI"
            title="Mời bạn quay lại tuyển tập 5 bài viết Ba Vì News"
            icon={<BookOpen size={22} strokeWidth={1.5} />}
            action={
              <div className="bv-article-empty-actions">
                <ButtonLink to={ROUTES.NEWS} variant="primary">
                  Về trang Ba Vì News
                </ButtonLink>
                <ButtonLink to={ROUTES.EXPLORE} variant="secondary">
                  Khám phá Ba Vì
                </ButtonLink>
              </div>
            }
          >
            Chuyên mục Ba Vì News hiện giới thiệu đầy đủ 5 bài báo về thiên nhiên, định hướng du
            lịch xanh, đời sống cộng đồng và văn hóa lễ hội tại Ba Vì.
          </EmptyState>
        </Container>
      </div>
    );
  }

  const coverSlot = getArticleAssetSlot(article.coverSlotId);
  const firstBlock = article.blocks?.[0];
  const dedupeLeadFigure = Boolean(
    firstBlock &&
      firstBlock.type === 'figure' &&
      coverSlot.src &&
      getArticleAssetSlot(firstBlock.slotId).src === coverSlot.src,
  );
  const coverCaption =
    dedupeLeadFigure && firstBlock?.type === 'figure'
      ? firstBlock.caption
      : (coverSlot.caption ?? coverSlot.alt);
  const visibleBlocks = dedupeLeadFigure ? article.blocks?.slice(1) : article.blocks;
  const headings = getArticleHeadings(article);
  const relatedArticles = getRelatedArticles(article.id, 3);
  const relatedDestinations = (article.relatedDestinationIds ?? [])
    .map((id) => EXPLORE_DESTINATION_BY_ID[id])
    .filter(Boolean);

  const scrollToHeading = (id: string) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const renderBlock = (block: ArticleBlock, index: number) => {
    switch (block.type) {
      case 'heading':
        return (
          <h2 key={`${block.id}-${index}`} id={block.id} className="bv-article-subheading">
            {block.text}
          </h2>
        );

      case 'paragraph':
        return (
          <p key={`p-${index}`} className="bv-article-paragraph">
            {block.text}
          </p>
        );

      case 'list':
        return (
          <ul key={`list-${index}`} className="bv-article-list">
            {block.items.map((item, idx) => (
              <li key={idx}>
                {item.label ? <strong>{item.label}: </strong> : null}
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        );

      case 'figure': {
        const slot = getArticleAssetSlot(block.slotId);
        if (!slot.src) return null;
        return (
          <figure
            key={`${block.slotId}-${index}`}
            className="bv-article-figure"
            style={{ maxWidth: slot.imageSize?.width }}
          >
            <Media
              label={block.alt}
              path={slot.src}
              variant={block.mood ?? slot.mood}
              aspectRatio={slot.imageSize ? 'auto' : '16/9'}
              imageSize={slot.imageSize}
              objectFit="contain"
            />
            <figcaption>
              {block.caption}
              <NewsPhotoCredit slot={slot} />
            </figcaption>
          </figure>
        );
      }

      case 'video': {
        const videoSlot = getArticleAssetSlot(block.slotId);
        const hasVideo = Boolean(videoSlot.videoSrc);
        return (
          <section
            key={`${block.slotId}-${index}`}
            className="bv-article-video-box"
            aria-label={block.title}
          >
            <div className="bv-article-video-head">
              {hasVideo ? (
                <>
                  <Badge variant="forest">Video Flycam</Badge>
                  <span className="bv-article-video-tag">
                    <Film size={15} aria-hidden />
                    <span>{block.title}</span>
                  </span>
                </>
              ) : (
                <>
                  <Badge variant="simulation">Vị trí nhúng video phim tài liệu</Badge>
                  <span className="bv-article-video-tag">
                    <Film size={15} aria-hidden />
                    <span>Chờ tư liệu video chính thức</span>
                  </span>
                </>
              )}
            </div>
            <Media
              label={block.title}
              path={videoSlot.posterSrc ?? videoSlot.src}
              videoPath={videoSlot.videoSrc}
              posterPath={videoSlot.posterSrc}
              autoPlayOnView
              variant={videoSlot.mood}
              aspectRatio="16/9"
            />
            <div className="bv-article-video-foot">
              <p className="bv-article-video-caption">{block.caption}</p>
              {block.actionLabel && (
                <span className="bv-article-video-label">{block.actionLabel}</span>
              )}
            </div>
          </section>
        );
      }

      case 'quote':
        return (
          <blockquote key={`q-${index}`} className="bv-article-quote">
            <p>{block.text}</p>
            {block.attribution && <cite>- {block.attribution}</cite>}
          </blockquote>
        );

      default:
        return null;
    }
  };

  return (
    <article className="bv-article-page">
      {/* =====================================================================
          1. ARTICLE HEADER & COVER STAGE
         ===================================================================== */}
      <header className="bv-article-header">
        <Container className="bv-article-reading">
          <Breadcrumb
            items={[
              { label: 'Trang chủ', to: ROUTES.HOME },
              { label: 'Ba Vì News', to: ROUTES.NEWS },
              { label: article.category ?? 'Bài viết' },
            ]}
            className="bv-article-breadcrumb"
          />

          <div className="bv-article-meta">
            {article.category && <Badge variant="forest">{article.category}</Badge>}
            {article.date && (
              <span className="bv-article-date">
                <Calendar size={14} aria-hidden />
                <time>{article.date}</time>
              </span>
            )}
          </div>

          <h1 className="bv-article-headline">{article.title}</h1>

          {article.lead && article.lead.length > 0 && (
            <div className="bv-article-lead-group">
              {article.lead.map((paragraph, idx) => (
                <p key={idx} className={idx === 0 ? 'bv-article-lead' : 'bv-article-paragraph'}>
                  {paragraph}
                </p>
              ))}
            </div>
          )}
          <ImageGallery
            key={article.id}
            className="bv-article-cover"
            items={[{
              id: coverSlot.id,
              label: coverSlot.alt,
              path: coverSlot.src,
              mood: coverSlot.mood,
              caption: coverCaption,
              imageSize: coverSlot.imageSize,
            }]}
            aspectRatio={coverSlot.imageSize ? 'auto' : '16/9'}
          />
          <NewsPhotoCredit slot={coverSlot} />
        </Container>
      </header>

      {/* =====================================================================
          2. READING COLUMN & OPTIONAL TABLE OF CONTENTS
         ===================================================================== */}
      <section className="bv-article-body-section">
        <Container className="bv-article-reading">
          <div className="bv-article-column">
            {headings.length >= 3 && (
              <nav aria-label="Mục lục bài viết" className="bv-article-toc">
                <p className="eyebrow">NỘI DUNG BÀI VIẾT</p>
                <ol>
                  {headings.map((heading, idx) => (
                    <li key={heading.id}>
                      <button
                        type="button"
                        className="bv-article-toc-btn"
                        onClick={() => scrollToHeading(heading.id)}
                      >
                        <span>0{idx + 1}</span>
                        <span>{heading.text}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <div className="bv-article-prose">
              {visibleBlocks && visibleBlocks.length > 0
                ? visibleBlocks.map((block, index) => renderBlock(block, index))
                : article.body.map((paragraph, index) => (
                    <p key={index} className="bv-article-paragraph">
                      {paragraph}
                    </p>
                  ))}
            </div>

            {article.sourceNote && (
              <p className="bv-article-source">
                <strong>Nguồn tham khảo trong bản thảo:</strong> {article.sourceNote}
              </p>
            )}

            {/* Cross-module Related Destinations */}
            {relatedDestinations.length > 0 && (
              <aside className="bv-article-destinations" aria-label="Điểm đến liên quan">
                <div className="bv-article-destinations-head">
                  <div>
                    <p className="eyebrow">ĐIỂM ĐẾN NHẮC TỚI TRONG BÀI</p>
                    <h2>Khám phá trực tiếp địa danh Ba Vì</h2>
                  </div>
                  <ButtonLink to={ROUTES.JOURNEY_DESIGN} variant="primary" size="sm">
                    Thiết kế hành trình
                  </ButtonLink>
                </div>

                <div className="bv-article-dest-grid">
                  {relatedDestinations.map((dest) => (
                    <Link
                      key={dest.id}
                      to={buildDestinationDetailRoute(dest.slug)}
                      className="bv-article-dest-pill"
                    >
                      <MapPin size={15} aria-hidden />
                      <span>
                        <strong>{dest.name}</strong>
                        <small>{CATEGORY_LABELS[dest.category]}</small>
                      </span>
                      <ArrowUpRight size={14} aria-hidden />
                    </Link>
                  ))}
                </div>
              </aside>
            )}

            <div className="bv-article-back-bar">
              <Link to={ROUTES.NEWS} className="button button-secondary button-md">
                <ArrowLeft size={16} aria-hidden />
                <span>Quay lại Ba Vì News</span>
              </Link>
              <ButtonLink to={ROUTES.EXPLORE} variant="primary" size="md">
                Khám phá Ba Vì
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* =====================================================================
          3. RELATED STORIES
         ===================================================================== */}
      {relatedArticles.length > 0 && (
        <section className="section section-tint bv-article-related">
          <Container>
            <SectionHeading
              eyebrow="ĐỌC TIẾP TRÊN BA VÌ NEWS"
              title="Các bài viết khác từ miền núi Tản"
              action={
                <ButtonLink to={ROUTES.NEWS} variant="secondary" size="sm">
                  Xem cả 5 bài viết
                </ButtonLink>
              }
            />

            <div className="bv-article-related-grid">
              {relatedArticles.map((item) => {
                const slot = getArticleAssetSlot(item.coverSlotId);
                return (
                  <ArticleCard
                    key={item.id}
                    title={item.title}
                    excerpt={item.excerpt ?? item.body[0] ?? ''}
                    date={item.date}
                    category={item.category}
                    to={buildArticleDetailRoute(item.slug)}
                    imagePath={slot.src}
                    imageAlt={slot.attribution ? slot.alt : undefined}
                    imageCaption={<NewsPhotoCredit slot={slot} compact />}
                    mood={slot.mood}
                  />
                );
              })}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}
