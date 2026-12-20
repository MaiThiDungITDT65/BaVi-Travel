import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { JOURNEY_COST_DISCLAIMER } from '../src/constants';
import { ITINERARY_BY_ID } from '../src/data/itineraries';
import { JourneyCatalog } from '../src/features/journey/components/JourneyCatalog';
import { createInitialJourneyPreferences, recommendJourneys, type JourneyFallback } from '../src/features/journey/engine';

function renderCatalog(fallback: JourneyFallback | null) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <JourneyCatalog fallback={fallback} filter="all" onFilterChange={() => {}} onAdjustCriteria={() => {}} />
    </MemoryRouter>,
  );
}

describe('Phase 08.8 — Journey fallback catalog', () => {
  const preferences = {
    ...createInitialJourneyPreferences(),
    companion: 'family',
    adults: 4,
    budgetPerPerson: 1,
  };

  it('renders all 30 reference cards in engine order with honest copy and no match percentages', () => {
    const { fallback } = recommendJourneys(preferences);
    const html = renderCatalog(fallback);
    const renderedIds = [...html.matchAll(/class="journey-catalog-id">(BV\d+)</g)].map((match) => match[1]);
    expect(renderedIds).toHaveLength(30);
    expect(renderedIds).toEqual(fallback?.ranked.map(({ template }) => template.id));
    expect(html).toContain('id="journey-catalog-heading" tabindex="-1"');
    expect(html).toContain('Những hành trình dành cho bạn');
    expect(html).toContain('Chưa tìm thấy hành trình đủ gần');
    expect(html).toContain('Điều kiện chưa đáp ứng');
    expect(html).toContain(JOURNEY_COST_DISCLAIMER);
    expect(html).not.toMatch(/\d+\s*%/);
  });

  it('uses the customer copy when a reference itinerary has only a small difference', () => {
    const { fallback } = recommendJourneys(
      { ...preferences, budgetPerPerson: 500000 },
      { templates: [ITINERARY_BY_ID.BV05] },
    );
    const html = renderCatalog(fallback);
    expect(html).toContain('Dựa trên những lựa chọn của bạn, chúng tôi đã tìm thấy một số hành trình tương đối phù hợp');
    expect(html).toContain('Điều chỉnh tiêu chí');
    expect(html).toContain('Lý do phù hợp');
    expect(html).toContain('30.000 đ/người');
  });

  it('keeps the standard directory heading before a no-match submission', () => {
    const html = renderCatalog(null);
    expect(html).toContain('30 lịch trình tham khảo BV01–BV30');
    expect(html.match(/class="journey-catalog-card"/g)).toHaveLength(30);
    expect(html).not.toContain('Điều kiện chưa đáp ứng');
  });
});
