import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Container, PageHero } from '../../components/ui';
import { ASSET_REGISTRY } from '../../config/assets';
import type { JourneyQuestionStep, TravelPreferences } from '../../types';
import { JourneyCatalog, type JourneyCatalogFilter } from './components/JourneyCatalog';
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

function scrollToJourneySection(id: string) {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  // The page's scroll behavior respects prefers-reduced-motion and its IDs
  // already reserve space for the shared fixed header.
  target?.scrollIntoView({ block: 'start' });
}

export function Journey() {
  const [preferences, setPreferences] = useState<TravelPreferences>(() =>
    createInitialJourneyPreferences(),
  );
  const [costOptions, setCostOptions] = useState<JourneyCostEstimateOptions>({});
  const [activeStep, setActiveStep] = useState<JourneyQuestionStep>(1);
  const [result, setResult] = useState<JourneyRecommendationResult | null>(null);
  const [catalogFilter, setCatalogFilter] = useState<JourneyCatalogFilter>('all');

  useEffect(() => {
    if (!result) return;
    scrollToJourneySection(result.fallback ? 'journey-catalog-heading' : 'journey-results');
  }, [result]);

  const handleSubmit = (passportVisitedIds: string[]) => {
    const computed = recommendJourneys(preferences, {
      passportVisitedIds,
      costOptions,
    });
    if (computed.fallback) setCatalogFilter('all');
    setResult(computed);
  };

  const handleJumpToStep = (step: JourneyQuestionStep) => {
    setActiveStep(step);
    scrollToJourneySection('journey-planner');
  };

  const planner = (
    <>
      <PageHero
        eyebrow="HÀNH TRÌNH BA VÌ"
        title="Gợi ý hành trình theo cách của riêng bạn"
        description="Hoàn thành bảng hỏi ngắn gồm 3 bước để nhận tối đa 3 gợi ý hành trình phù hợp, kèm lịch trình dự kiến và dự toán tách khoản minh bạch."
        backgroundImage={ASSET_REGISTRY['journey.hero'].src}
        breadcrumbs={[
          { label: 'Trang chủ', to: '/' },
          { label: 'Hành trình Ba Vì' },
        ]}
      />

      <section className="journey-section" id="journey-planner" tabIndex={-1}>
        <Container>
          <div className="journey-shell">
            <JourneyPlannerForm
              preferences={preferences}
              costOptions={costOptions}
              activeStep={activeStep}
              onChangePreferences={(next) => {
                setPreferences(next);
                setResult(null);
              }}
              onChangeCostOptions={(next) => {
                setCostOptions(next);
                setResult(null);
              }}
              onStepChange={setActiveStep}
              onSubmit={handleSubmit}
            />

            {result && !result.fallback && (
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

      <JourneyCatalog
        fallback={result?.fallback ?? null}
        filter={catalogFilter}
        onFilterChange={setCatalogFilter}
        onAdjustCriteria={() => handleJumpToStep(1)}
      />
    </>
  );

  return (
    <Routes>
      <Route index element={planner} />
      <Route path="thiet-ke" element={planner} />
      <Route path=":slugOrId" element={<JourneyDetail />} />
    </Routes>
  );
}
