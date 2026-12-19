import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Badge, Container, PageHero, SectionHeading } from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import { ITINERARY_TEMPLATES } from '../../data/itineraries';
import type { JourneyQuestionStep, TravelPreferences, TripDurationPreset } from '../../types';
import { formatTripDuration, formatVnd } from '../../utils';
import { JourneyPlannerForm } from './components/JourneyPlannerForm';
import { JourneyResults } from './components/JourneyResults';
import { SavedJourneysSection } from './components/SavedJourneysSection';
import {
  createInitialJourneyPreferences,
  recommendJourneys,
  type JourneyCostEstimateOptions,
  type JourneyRecommendationResult,
} from './engine';
import { JourneyDetail } from './JourneyDetail';
import './Journey.css';

const DURATION_GROUPS: ReadonlyArray<{ preset: TripDurationPreset; label: string }> = [
  { preset: 'half-day', label: 'Nửa ngày (5 mẫu)' },
  { preset: 'one-day', label: '1 ngày (10 mẫu)' },
  { preset: 'two-days', label: '2 ngày 1 đêm (8 mẫu)' },
  { preset: 'three-days', label: '3 ngày 2 đêm (6 mẫu)' },
  { preset: 'four-days', label: '4 ngày 3 đêm (BV30)' },
];

function JourneyPlannerPage() {
  const [preferences, setPreferences] = useState<TravelPreferences>(() =>
    createInitialJourneyPreferences(),
  );
  const [costOptions, setCostOptions] = useState<JourneyCostEstimateOptions>({});
  const [activeStep, setActiveStep] = useState<JourneyQuestionStep>(1);
  const [result, setResult] = useState<JourneyRecommendationResult | null>(null);
  const [catalogFilter, setCatalogFilter] = useState<TripDurationPreset | 'all'>('all');

  const handleSubmit = (passportVisitedIds: string[]) => {
    const computed = recommendJourneys(preferences, {
      passportVisitedIds,
      costOptions,
    });
    setResult(computed);
    setTimeout(() => {
      document.getElementById('journey-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleJumpToStep = (step: JourneyQuestionStep) => {
    setActiveStep(step);
    document.getElementById('journey-planner')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredTemplates =
    catalogFilter === 'all'
      ? ITINERARY_TEMPLATES
      : ITINERARY_TEMPLATES.filter((t) => t.duration.preset === catalogFilter);

  return (
    <>
      <PageHero
        eyebrow="HÀNH TRÌNH BA VÌ"
        title="Gợi ý hành trình theo cách của riêng bạn"
        description="Hoàn thành bảng hỏi ngắn gồm 3 bước để nhận tối đa 3 gợi ý hành trình phù hợp, kèm lịch trình dự kiến, sơ đồ tuyến và dự toán tách khoản minh bạch."
        backgroundImage={ASSET_REGISTRY['journey.hero'].src}
        breadcrumbs={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Hành trình Ba Vì' },
        ]}
      />

      <section className="journey-section" id="journey-planner">
        <Container>
          <div className="journey-shell">
            <JourneyPlannerForm
              preferences={preferences}
              costOptions={costOptions}
              activeStep={activeStep}
              onChangePreferences={setPreferences}
              onChangeCostOptions={setCostOptions}
              onStepChange={setActiveStep}
              onSubmit={handleSubmit}
            />

            {result && (
              <JourneyResults
                result={result}
                preferences={preferences}
                costOptions={costOptions}
                onJumpToStep={handleJumpToStep}
              />
            )}
          </div>
        </Container>
      </section>

      <SavedJourneysSection />

      <section className="journey-section journey-section-tinted" id="journey-catalog">
        <Container>
          <div className="journey-shell">
            <SectionHeading
              eyebrow="BỘ SƯU TẬP MẪU"
              title="30 lịch trình tham khảo BV01–BV30"
              description="Tất cả giá, thời gian và lộ trình dưới đây là khung mẫu tham khảo; vui lòng xác thực với đối tác trước chuyến đi."
            />

            <div className="journey-stop-tags" role="group" aria-label="Lọc lịch trình mẫu theo thời lượng">
              <button
                type="button"
                className={`journey-pill ${catalogFilter === 'all' ? 'is-selected' : ''}`.trim()}
                aria-pressed={catalogFilter === 'all'}
                onClick={() => setCatalogFilter('all')}
              >
                Tất cả (30)
              </button>
              {DURATION_GROUPS.map((g) => (
                <button
                  key={g.preset}
                  type="button"
                  className={`journey-pill ${catalogFilter === g.preset ? 'is-selected' : ''}`.trim()}
                  aria-pressed={catalogFilter === g.preset}
                  onClick={() => setCatalogFilter(g.preset)}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="journey-catalog-grid">
              {filteredTemplates.map((template) => (
                <Link
                  key={template.id}
                  to={`/hanh-trinh/${template.slug ?? template.id}`}
                  className="journey-catalog-card"
                >
                  <div className="journey-catalog-top">
                    <span className="journey-catalog-id">{template.id}</span>
                    <Badge variant="ivory">{formatTripDuration(template.duration)}</Badge>
                  </div>
                  <h3>{template.title}</h3>
                  <span className="journey-catalog-meta">
                    Mẫu {template.sampleGroupSize} người · {formatVnd(template.samplePerPersonCost, 'đ')}/người
                  </span>
                  <span className="journey-catalog-meta" style={{ color: 'var(--color-forest)', fontWeight: 600 }}>
                    Xem chi tiết <ArrowUpRight size={13} aria-hidden style={{ verticalAlign: '-2px' }} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export function Journey() {
  return (
    <Routes>
      <Route index element={<JourneyPlannerPage />} />
      <Route path="thiet-ke" element={<JourneyPlannerPage />} />
      <Route path=":slugOrId" element={<JourneyDetail />} />
    </Routes>
  );
}
