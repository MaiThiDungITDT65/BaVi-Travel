import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ITINERARY_BY_ID } from '../src/data/itineraries';
import {
  buildJourneyShareUrl,
  estimateJourneyCost,
  parseJourneyShareParams,
  validateConsultationDraftInput,
} from '../src/features/journey/engine';
import { STORAGE_KEYS } from '../src/services/storage';
import { useSavedJourneysStore } from '../src/stores/savedJourneys';
import type { TravelPreferences } from '../src/types';

function createMemoryStorage() {
  const store = new Map<string, string>();
  let failNextSet: Error | null = null;
  return {
    storage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (failNextSet) {
          const err = failNextSet;
          failNextSet = null;
          throw err;
        }
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
      key: (idx: number) => Array.from(store.keys())[idx] ?? null,
      get length() {
        return store.size;
      },
    } as Storage,
    failSetWith: (err: Error) => {
      failNextSet = err;
    },
    dump: (key: string) => store.get(key),
  };
}

function resetStoreState() {
  useSavedJourneysStore.setState({
    savedJourneys: [],
    consultationDrafts: [],
    hydrated: false,
    lastStorageError: null,
  });
}

describe('Phase 07.4 — Journey Save, Share & Simulated Consultation (A06)', () => {
  let mem: ReturnType<typeof createMemoryStorage>;

  beforeEach(() => {
    mem = createMemoryStorage();
    vi.stubGlobal('localStorage', mem.storage);
    resetStoreState();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves, reloads (hydrates), preserves personalized partial cost (BV03 car 270k), and deletes', () => {
    const prefs: TravelPreferences = {
      companion: 'friends',
      adults: 4,
      children: 0,
      duration: 'one-day',
      origin: 'hanoi-center',
      interests: ['nature'],
      style: 'balanced',
      transport: 'car',
      usePassportHistoryConsent: false,
    };

    const saveRes = useSavedJourneysStore.getState().saveJourney({
      template: ITINERARY_BY_ID.BV03,
      preferences: prefs,
    });
    expect(saveRes.ok).toBe(true);
    const savedId = saveRes.journey!.id;
    expect(saveRes.journey!.itinerary.cost?.perPersonEstimated).toBe(270000);
    expect(saveRes.journey!.itinerary.cost?.hasPendingItems).toBe(true);

    // Simulate reload: wipe in-memory Zustand state and hydrate from LocalStorage
    resetStoreState();
    const hydrated = useSavedJourneysStore.getState().hydrate();
    expect(hydrated.savedJourneys).toHaveLength(1);
    const restored = useSavedJourneysStore.getState().getSavedJourney(savedId);
    expect(restored?.preferences.transport).toBe('car');
    expect(restored?.itinerary.cost?.perPersonEstimated).toBe(270000);

    // Delete removes cleanly from LocalStorage
    const removeRes = useSavedJourneysStore.getState().removeJourney(savedId);
    expect(removeRes.ok).toBe(true);
    resetStoreState();
    expect(useSavedJourneysStore.getState().hydrate().savedJourneys).toHaveLength(0);
  });

  it('handles malformed JSON, unsupported future schema without overwrite, v0 migration, and quota rollback', () => {
    // Malformed JSON
    mem.storage.setItem(STORAGE_KEYS.journeys, '{bad-json');
    useSavedJourneysStore.getState().hydrate();
    expect(useSavedJourneysStore.getState().lastStorageError).toBe('malformed-json');
    expect(mem.dump(STORAGE_KEYS.journeys)).toBe('{bad-json');

    // Unsupported future version MUST NOT be overwritten
    const futureRaw = JSON.stringify({
      version: 99,
      updatedAt: '2026-12-19T00:00:00Z',
      data: { savedJourneys: [], consultationDrafts: [] },
    });
    mem.storage.setItem(STORAGE_KEYS.journeys, futureRaw);
    resetStoreState();
    useSavedJourneysStore.getState().hydrate();
    expect(useSavedJourneysStore.getState().lastStorageError).toBe('unsupported-version');
    expect(mem.dump(STORAGE_KEYS.journeys)).toBe(futureRaw);

    // Legacy v0 raw array migrates cleanly to v1
    const legacyArr = [
      {
        id: 'legacy-1',
        templateId: 'BV01',
        name: 'Legacy BV01',
        savedAt: '2026-01-01T00:00:00.000Z',
        preferences: { companion: 'solo', adults: 1, children: 0, duration: 'half-day' },
        itinerary: { id: 'it-bv01', name: 'Legacy', duration: 'half-day', stops: [] },
      },
    ];
    mem.storage.setItem(STORAGE_KEYS.journeys, JSON.stringify(legacyArr));
    resetStoreState();
    const migrated = useSavedJourneysStore.getState().hydrate();
    expect(migrated.savedJourneys).toHaveLength(1);
    expect(migrated.savedJourneys[0].id).toBe('legacy-1');

    // QuotaExceededError rolls back in-memory state cleanly
    const quotaErr = Object.assign(new Error('Quota exceeded'), { name: 'QuotaExceededError' });
    mem.failSetWith(quotaErr);
    const failedSave = useSavedJourneysStore.getState().saveJourney({
      template: ITINERARY_BY_ID.BV02,
      preferences: {
        companion: 'couple',
        adults: 2,
        children: 0,
        duration: 'half-day',
        origin: 'bavi-area',
        interests: ['tea'],
        style: 'relaxed',
        transport: 'car',
      },
    });
    expect(failedSave.ok).toBe(false);
    expect(failedSave.error).toBe('quota-exceeded');
    expect(useSavedJourneysStore.getState().savedJourneys).toHaveLength(1);
    expect(useSavedJourneysStore.getState().lastStorageError).toBe('quota-exceeded');
  });

  it('builds privacy-safe share URLs (no PII), roundtrips valid options, and safely falls back on tampered URLs', () => {
    const prefsWithPii: TravelPreferences = {
      companion: 'family',
      adults: 2,
      children: 2,
      duration: 'two-days',
      durationSpec: { preset: 'two-days', days: 2, nights: 1 },
      origin: 'hanoi-center',
      originDetail: '123 Secret Street',
      interests: ['nature'],
      style: 'relaxed',
      transport: 'car',
      accommodation: 'already-booked',
      accommodationAddress: 'Private Homestay Villa 99',
      priorVisitedDestinationIds: ['D01', 'D13'],
      usePassportHistoryConsent: true,
    };

    const built = buildJourneyShareUrl(
      ITINERARY_BY_ID.BV09,
      prefsWithPii,
      { roomPreference: 'family-room' },
      'https://example.invalid/BaVi-Travel/',
    );

    // Privacy check: zero PII leaks into share URL
    expect(built.url).not.toContain('Secret');
    expect(built.url).not.toContain('Private');
    expect(built.url).not.toContain('D01');
    expect(built.url).not.toContain('consent');
    expect(built.url).not.toContain('address');

    // Valid roundtrip restores trip parameters & cost estimate
    const search = built.url.split('?')[1] ?? '';
    const parsed = parseJourneyShareParams(`?${search}`, ITINERARY_BY_ID.BV09);
    expect(parsed.hasShareParams).toBe(true);
    expect(parsed.hadInvalidParams).toBe(false);
    expect(parsed.preferences.accommodation).toBe('already-booked');
    expect(parsed.costOptions.roomPreference).toBe('family-room');
    const est = estimateJourneyCost(ITINERARY_BY_ID.BV09, parsed.preferences, parsed.costOptions);
    expect(est.knownPerPersonTotal).toBe(900000);

    // Tampered / invalid params fall back safely without throwing
    const bad = parseJourneyShareParams('?a=-5&tr=rocket&d=invalid&c=alien', ITINERARY_BY_ID.BV03);
    expect(bad.hasShareParams).toBe(true);
    expect(bad.hadInvalidParams).toBe(true);
    expect(bad.fallbackNotice).toBeTruthy();
    expect(bad.preferences.adults).toBe(ITINERARY_BY_ID.BV03.sampleGroupSize);
    expect(bad.preferences.transport).toBe(ITINERARY_BY_ID.BV03.defaultTransport);
  });

  it('validates consultation drafts and persists them locally as simulation-only', () => {
    const invalid = validateConsultationDraftInput({
      contactName: 'A',
      phoneOrEmailDemo: 'not-a-contact',
      groupSize: 0,
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThanOrEqual(3);

    const submitRes = useSavedJourneysStore.getState().submitConsultationDraft({
      templateId: 'BV03',
      contactName: 'Nguyễn Minh An',
      phoneOrEmailDemo: '0912345678',
      groupSize: 4,
      preferredDate: '2026-12-25',
      note: 'Demo tư vấn cục bộ',
    });
    expect(submitRes.ok).toBe(true);
    expect(submitRes.draft?.isSimulation).toBe(true);

    // Confirm persisted across simulated reload
    resetStoreState();
    const hydrated = useSavedJourneysStore.getState().hydrate();
    expect(hydrated.consultationDrafts).toHaveLength(1);
    expect(hydrated.consultationDrafts[0].contactName).toBe('Nguyễn Minh An');
  });
});
