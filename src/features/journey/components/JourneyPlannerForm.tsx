import { useState } from 'react';
import { AlertTriangle, Check, Info } from 'lucide-react';
import { Badge, Button } from '../../../components/ui';
import { JOURNEY_QUESTIONNAIRE } from '../../../constants';
import { selectVisitedDestinationIdsForJourney, useHeaderBridge } from '../../../stores/bridge';
import type {
  JourneyQuestionDefinition,
  JourneyQuestionStep,
  SpecialRequirement,
  TravelPreferences,
  TripDurationPreset,
} from '../../../types';
import {
  getVisibleQuestions,
  isOvernightTrip,
  validateJourneyPreferences,
  validateJourneyStep,
  type JourneyCostEstimateOptions,
  type JourneyValidationResult,
} from '../engine';

export interface JourneyPlannerFormProps {
  preferences: TravelPreferences;
  costOptions: JourneyCostEstimateOptions;
  activeStep: JourneyQuestionStep;
  onChangePreferences: (next: TravelPreferences) => void;
  onChangeCostOptions: (next: JourneyCostEstimateOptions) => void;
  onStepChange: (step: JourneyQuestionStep) => void;
  onSubmit: (passportVisitedIds: string[]) => void;
}

const STEPS: ReadonlyArray<{ step: JourneyQuestionStep; title: string }> = [
  { step: 1, title: 'Chuyến đi của bạn' },
  { step: 2, title: 'Trải nghiệm yêu thích' },
  { step: 3, title: 'Đi lại & nghỉ ngơi' },
];

function getQuestion(questions: JourneyQuestionDefinition[], id: JourneyQuestionDefinition['id']) {
  return questions.find((q) => q.id === id);
}

/**
 * 3-step Journey planner form reusing `JOURNEY_QUESTIONNAIRE` and Phase 07.2 validation logic.
 * - 6 core questions + required `departure-origin`
 * - Overnight accommodation rendered strictly when `isOvernightTrip()` is true
 * - Explicit Passport history consent gate (unchecked by default)
 */
export function JourneyPlannerForm({
  preferences,
  costOptions,
  activeStep,
  onChangePreferences,
  onChangeCostOptions,
  onStepChange,
  onSubmit,
}: JourneyPlannerFormProps) {
  const [stepValidation, setStepValidation] = useState<JourneyValidationResult | null>(null);
  const visitedFromBridge = useHeaderBridge((state) =>
    selectVisitedDestinationIdsForJourney(state, preferences.usePassportHistoryConsent === true),
  );

  const overnight = isOvernightTrip(preferences.duration, preferences.durationSpec);
  const visibleQuestions = getVisibleQuestions(preferences, activeStep);
  const stepErrors = stepValidation?.errors ?? [];
  const stepWarnings = stepValidation?.warnings ?? [];

  const update = (patch: Partial<TravelPreferences>) => {
    const next: TravelPreferences = { ...preferences, ...patch };
    onChangePreferences(next);
    if (stepValidation) {
      setStepValidation(validateJourneyStep(activeStep, next));
    }
  };

  const handleDurationSelect = (preset: TripDurationPreset) => {
    const nextOvernight = isOvernightTrip(preset);
    const defaultSpecs: Record<Exclude<TripDurationPreset, 'custom'>, TravelPreferences['durationSpec']> = {
      'half-day': { preset: 'half-day', days: 1, nights: 0, halfDaySession: 'morning' },
      'one-day': { preset: 'one-day', days: 1, nights: 0 },
      'two-days': { preset: 'two-days', days: 2, nights: 1 },
      'three-days': { preset: 'three-days', days: 3, nights: 2 },
      'four-days': { preset: 'four-days', days: 4, nights: 3 },
    };

    const nextSpec =
      preset === 'custom'
        ? { preset: 'custom' as const, days: 5, nights: 4 }
        : defaultSpecs[preset];

    update({
      duration: preset,
      durationSpec: nextSpec,
      accommodation: nextOvernight ? preferences.accommodation ?? 'suggest' : undefined,
      accommodationAddress: nextOvernight ? preferences.accommodationAddress : undefined,
    });
    if (!nextOvernight && costOptions.roomPreference !== 'default') {
      onChangeCostOptions({ ...costOptions, roomPreference: 'default' });
    }
  };

  const toggleInterest = (value: string) => {
    if (value === 'suggest') {
      update({ interests: ['suggest'] });
      return;
    }
    const current = preferences.interests.filter((item) => item !== 'suggest');
    if (current.includes(value)) {
      const remaining = current.filter((item) => item !== value);
      update({ interests: remaining.length > 0 ? remaining : ['suggest'] });
      return;
    }
    if (current.length >= 3) {
      setStepValidation(validateJourneyStep(2, { ...preferences, interests: [...current, value] }));
      return;
    }
    update({ interests: [...current, value] });
  };

  const toggleSpecialReq = (req: SpecialRequirement) => {
    const current = preferences.specialRequirements ?? [];
    const next = current.includes(req) ? current.filter((r) => r !== req) : [...current, req];
    update({ specialRequirements: next });
  };

  const handleNext = () => {
    const res = validateJourneyStep(activeStep, preferences);
    setStepValidation(res);
    if (!res.valid) return;
    if (activeStep < 3) {
      const nextStep = (activeStep + 1) as JourneyQuestionStep;
      setStepValidation(null);
      onStepChange(nextStep);
    }
  };

  const handleFinalSubmit = () => {
    const full = validateJourneyPreferences(preferences);
    setStepValidation(full);
    if (!full.valid) {
      if (validateJourneyStep(1, preferences).errors.length > 0) {
        onStepChange(1);
      } else if (validateJourneyStep(2, preferences).errors.length > 0) {
        onStepChange(2);
      } else {
        onStepChange(3);
      }
      return;
    }
    onSubmit([...visitedFromBridge]);
  };

  const qDuration = getQuestion(visibleQuestions, 'duration');
  const qOrigin = getQuestion(visibleQuestions, 'departure-origin');
  const qCompanion = getQuestion(visibleQuestions, 'companion');
  const qBudget = getQuestion(visibleQuestions, 'budget');
  const qInterests = getQuestion(visibleQuestions, 'interests');
  const qStyle = getQuestion(visibleQuestions, 'style');
  const qRevisit = getQuestion(visibleQuestions, 'revisit');
  const qTransport = getQuestion(visibleQuestions, 'transport');
  const qAccommodation = getQuestion(visibleQuestions, 'accommodation');
  const qSpecial = getQuestion(JOURNEY_QUESTIONNAIRE.slice(), 'special-requirements');

  return (
    <form
      className="journey-planner-card"
      onSubmit={(e) => {
        e.preventDefault();
        if (activeStep < 3) {
          handleNext();
        } else {
          handleFinalSubmit();
        }
      }}
      noValidate
    >
      <ol className="journey-stepper" aria-label="Các bước thiết kế hành trình">
        {STEPS.map((item) => {
          const isActive = item.step === activeStep;
          const isCompleted = item.step < activeStep;
          return (
            <li key={item.step}>
              <button
                type="button"
                className={`journey-step-btn ${isActive ? 'is-active' : ''} ${isCompleted ? 'is-completed' : ''}`.trim()}
                aria-current={isActive ? 'step' : undefined}
                onClick={() => {
                  setStepValidation(null);
                  onStepChange(item.step);
                }}
              >
                <span className="journey-step-num" aria-hidden>
                  {isCompleted ? <Check size={14} /> : item.step}
                </span>
                <span className="journey-step-meta">
                  <span className="journey-step-kicker">Bước {item.step}/3</span>
                  <span className="journey-step-title">{item.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="journey-form-body">
        {activeStep === 1 && (
          <>
            {qDuration && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qDuration.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                {qDuration.helperText && <p className="journey-helper">{qDuration.helperText}</p>}
                <div className="journey-option-grid">
                  {qDuration.options.map((opt) => {
                    const selected = preferences.duration === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => handleDurationSelect(opt.value as TripDurationPreset)}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className={`journey-pill ${preferences.duration === 'custom' ? 'is-selected' : ''}`.trim()}
                    aria-pressed={preferences.duration === 'custom'}
                    onClick={() => handleDurationSelect('custom')}
                  >
                    <span>Tùy chỉnh (trên 4 ngày)</span>
                    {preferences.duration === 'custom' && <Check size={15} aria-hidden />}
                  </button>
                </div>

                {preferences.duration === 'half-day' && (
                  <div className="journey-sub-grid">
                    <div className="journey-field">
                      <label htmlFor="journey-halfday-session">Chọn buổi đi</label>
                      <select
                        id="journey-halfday-session"
                        className="journey-select"
                        value={preferences.durationSpec?.halfDaySession ?? 'morning'}
                        onChange={(e) =>
                          update({
                            durationSpec: {
                              preset: 'half-day',
                              days: 1,
                              nights: 0,
                              halfDaySession: e.target.value as 'morning' | 'afternoon',
                            },
                          })
                        }
                      >
                        <option value="morning">Buổi sáng</option>
                        <option value="afternoon">Buổi chiều</option>
                      </select>
                    </div>
                  </div>
                )}

                {preferences.duration === 'custom' && (
                  <div className="journey-sub-grid">
                    <div className="journey-field">
                      <label htmlFor="journey-custom-days">Số ngày</label>
                      <input
                        id="journey-custom-days"
                        type="number"
                        min={1}
                        max={14}
                        className="journey-input"
                        value={preferences.durationSpec?.days ?? 5}
                        onChange={(e) => {
                          const days = Math.max(1, Number(e.target.value) || 1);
                          const nights = Math.min(days, preferences.durationSpec?.nights ?? Math.max(0, days - 1));
                          update({ durationSpec: { preset: 'custom', days, nights } });
                        }}
                      />
                    </div>
                    <div className="journey-field">
                      <label htmlFor="journey-custom-nights">Số đêm</label>
                      <input
                        id="journey-custom-nights"
                        type="number"
                        min={0}
                        max={preferences.durationSpec?.days ?? 5}
                        className="journey-input"
                        value={preferences.durationSpec?.nights ?? 4}
                        onChange={(e) => {
                          const maxNights = preferences.durationSpec?.days ?? 5;
                          const nights = Math.min(maxNights, Math.max(0, Number(e.target.value) || 0));
                          update({
                            durationSpec: {
                              preset: 'custom',
                              days: maxNights,
                              nights,
                            },
                          });
                        }}
                      />
                    </div>
                  </div>
                )}
              </fieldset>
            )}

            {qOrigin && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qOrigin.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                {qOrigin.helperText && <p className="journey-helper">{qOrigin.helperText}</p>}
                <div className="journey-option-grid journey-option-grid-tight">
                  {qOrigin.options.map((opt) => {
                    const selected = preferences.origin === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => update({ origin: opt.value })}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
                <div className="journey-sub-grid">
                  <div className="journey-field">
                    <label htmlFor="journey-departure-date">Ngày khởi hành (tùy chọn)</label>
                    <input
                      id="journey-departure-date"
                      type="date"
                      className="journey-input"
                      value={preferences.departureDate ?? ''}
                      onChange={(e) => update({ departureDate: e.target.value || undefined })}
                    />
                  </div>
                  <div className="journey-field">
                    <label htmlFor="journey-return-time">Giờ cần về (tùy chọn, HH:mm)</label>
                    <input
                      id="journey-return-time"
                      type="time"
                      className="journey-input"
                      value={preferences.returnByTime ?? ''}
                      onChange={(e) => update({ returnByTime: e.target.value || undefined })}
                    />
                  </div>
                </div>
              </fieldset>
            )}

            {qCompanion && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qCompanion.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                {qCompanion.helperText && <p className="journey-helper">{qCompanion.helperText}</p>}
                <div className="journey-option-grid journey-option-grid-tight">
                  {qCompanion.options.map((opt) => {
                    const selected = preferences.companion === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => {
                          const defaultCount: Record<string, number> = {
                            solo: 1,
                            couple: 2,
                            family: 4,
                            friends: 4,
                            school: 30,
                            corporate: 30,
                          };
                          update({
                            companion: opt.value,
                            adults:
                              preferences.adults === 0 && preferences.children === 0
                                ? defaultCount[opt.value] ?? 1
                                : preferences.adults,
                          });
                        }}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
                <div className="journey-sub-grid">
                  <div className="journey-field">
                    <label htmlFor="journey-adults">Số người lớn</label>
                    <input
                      id="journey-adults"
                      type="number"
                      min={0}
                      max={200}
                      className="journey-input"
                      value={preferences.adults}
                      onChange={(e) => update({ adults: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                    />
                  </div>
                  <div className="journey-field">
                    <label htmlFor="journey-children">Số trẻ em</label>
                    <input
                      id="journey-children"
                      type="number"
                      min={0}
                      max={200}
                      className="journey-input"
                      value={preferences.children}
                      onChange={(e) => update({ children: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
                    />
                  </div>
                </div>
              </fieldset>
            )}

            {qBudget && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qBudget.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                {qBudget.helperText && <p className="journey-helper">{qBudget.helperText}</p>}
                <div className="journey-option-grid">
                  {qBudget.options.map((opt) => {
                    const selected = !preferences.budgetPerPerson && preferences.budgetTier === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() =>
                          update({
                            budgetTier: opt.value as TravelPreferences['budgetTier'],
                            budgetPerPerson: undefined,
                          })
                        }
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
                <div className="journey-sub-grid">
                  <div className="journey-field">
                    <label htmlFor="journey-budget-custom">Trần ngân sách cụ thể (VNĐ, tùy chọn)</label>
                    <input
                      id="journey-budget-custom"
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="Ví dụ: 500000"
                      className="journey-input"
                      value={preferences.budgetPerPerson ?? ''}
                      onChange={(e) => {
                        const raw = e.target.value.trim();
                        update({
                          budgetPerPerson: raw === '' ? undefined : Math.max(0, Number(raw) || 0),
                        });
                      }}
                    />
                  </div>
                  <div className="journey-field">
                    <label htmlFor="journey-budget-scope">Phạm vi ngân sách</label>
                    <select
                      id="journey-budget-scope"
                      className="journey-select"
                      value={preferences.budgetScope ?? 'per-person'}
                      onChange={(e) =>
                        update({ budgetScope: e.target.value as 'per-person' | 'group' })
                      }
                    >
                      <option value="per-person">Mỗi người</option>
                      <option value="group">Cả nhóm</option>
                    </select>
                  </div>
                </div>
              </fieldset>
            )}
          </>
        )}

        {activeStep === 2 && (
          <>
            {qInterests && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qInterests.prompt}
                  <Badge variant="outline">Bắt buộc · tối đa 3</Badge>
                </legend>
                {qInterests.helperText && <p className="journey-helper">{qInterests.helperText}</p>}
                <div className="journey-option-grid">
                  {qInterests.options.map((opt) => {
                    const selected = preferences.interests.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => toggleInterest(opt.value)}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {qStyle && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qStyle.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                <div className="journey-option-grid journey-option-grid-tight">
                  {qStyle.options.map((opt) => {
                    const selected = preferences.style === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => update({ style: opt.value })}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {qRevisit && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qRevisit.prompt}
                  <Badge variant="ivory">Tùy chọn</Badge>
                </legend>
                {qRevisit.helperText && <p className="journey-helper">{qRevisit.helperText}</p>}
                <div className="journey-option-grid journey-option-grid-tight">
                  {qRevisit.options.map((opt) => {
                    const selected = preferences.revisitPreference === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() =>
                          update({
                            revisitPreference: selected
                              ? undefined
                              : (opt.value as TravelPreferences['revisitPreference']),
                          })
                        }
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>

                <label className="journey-consent-box" htmlFor="journey-passport-consent">
                  <input
                    id="journey-passport-consent"
                    type="checkbox"
                    checked={preferences.usePassportHistoryConsent === true}
                    onChange={(e) => update({ usePassportHistoryConsent: e.target.checked })}
                  />
                  <span className="journey-consent-copy">
                    <strong>Đồng ý dùng dấu mộc trong Hộ chiếu Ba Vì để gợi ý điểm chưa ghé</strong>
                    <span className="journey-consent-meta">
                      Tùy chọn hoàn toàn. Nếu không chọn, hệ thống vẫn gợi ý bình thường và không
                      đọc lịch sử Hộ chiếu (không bị trừ điểm).
                      {preferences.usePassportHistoryConsent === true &&
                        ` Hiện nhận được ${visitedFromBridge.length} điểm đã check-in từ Hộ chiếu.`}
                    </span>
                  </span>
                </label>
              </fieldset>
            )}
          </>
        )}

        {activeStep === 3 && (
          <>
            {qTransport && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qTransport.prompt}
                  <Badge variant="outline">Bắt buộc</Badge>
                </legend>
                <div className="journey-option-grid">
                  {qTransport.options.map((opt) => {
                    const selected = preferences.transport === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => update({ transport: opt.value })}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {overnight && qAccommodation ? (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qAccommodation.prompt}
                  <Badge variant="green">Hành trình qua đêm</Badge>
                </legend>
                {qAccommodation.helperText && (
                  <p className="journey-helper">{qAccommodation.helperText}</p>
                )}
                <div className="journey-option-grid">
                  {qAccommodation.options.map((opt) => {
                    const selected = (preferences.accommodation ?? 'suggest') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => update({ accommodation: opt.value })}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>

                {preferences.accommodation === 'already-booked' ? (
                  <div className="journey-field">
                    <label htmlFor="journey-accom-address">
                      Địa chỉ chỗ ở đã đặt (để kiểm tra lại quãng đường)
                    </label>
                    <input
                      id="journey-accom-address"
                      type="text"
                      placeholder="Ví dụ: Xã Ba Vì, Hà Nội"
                      className="journey-input"
                      value={preferences.accommodationAddress ?? ''}
                      onChange={(e) => update({ accommodationAddress: e.target.value })}
                    />
                  </div>
                ) : (
                  <div className="journey-sub-grid">
                    <div className="journey-field">
                      <label htmlFor="journey-room-pref">Cấu hình phòng (tùy chọn)</label>
                      <select
                        id="journey-room-pref"
                        className="journey-select"
                        value={costOptions.roomPreference ?? 'default'}
                        onChange={(e) =>
                          onChangeCostOptions({
                            ...costOptions,
                            roomPreference: e.target.value as 'default' | 'double-room' | 'family-room',
                          })
                        }
                      >
                        <option value="default">Theo mẫu gợi ý (phòng đôi chuẩn)</option>
                        <option value="double-room">Phòng đôi</option>
                        <option value="family-room">Phòng gia đình (cần xác nhận giá)</option>
                      </select>
                    </div>
                  </div>
                )}
              </fieldset>
            ) : (
              <div className="journey-notice" role="note">
                <Info size={16} aria-hidden />
                <div>
                  Chuyến đi trong ngày hoặc nửa ngày không phát sinh lưu trú qua đêm, nên mục chọn
                  chỗ ở được ẩn tự động.
                </div>
              </div>
            )}

            {qSpecial && (
              <fieldset className="journey-fieldset">
                <legend className="journey-legend">
                  {qSpecial.prompt}
                  <Badge variant="ivory">Tùy chọn</Badge>
                </legend>
                {qSpecial.helperText && <p className="journey-helper">{qSpecial.helperText}</p>}
                <div className="journey-option-grid">
                  {qSpecial.options.map((opt) => {
                    const selected = (preferences.specialRequirements ?? []).includes(
                      opt.value as SpecialRequirement,
                    );
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`journey-pill ${selected ? 'is-selected' : ''}`.trim()}
                        aria-pressed={selected}
                        onClick={() => toggleSpecialReq(opt.value as SpecialRequirement)}
                      >
                        <span>{opt.label}</span>
                        {selected && <Check size={15} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </>
        )}

        {stepErrors.length > 0 && (
          <div className="journey-notice journey-notice-error" role="alert">
            <AlertTriangle size={18} aria-hidden />
            <div>
              <strong>Vui lòng kiểm tra lại thông tin bắt buộc:</strong>
              <ul>
                {stepErrors.map((err, idx) => (
                  <li key={`${err.code}-${idx}`}>{err.message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {stepWarnings.length > 0 && (
          <div className="journey-notice journey-notice-warning" role="status">
            <AlertTriangle size={18} aria-hidden />
            <div>
              <strong>Lưu ý:</strong>
              <ul>
                {stepWarnings.map((warn, idx) => (
                  <li key={`${warn.code}-${idx}`}>{warn.message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="journey-form-actions">
          {activeStep > 1 ? (
            <Button
              variant="secondary"
              onClick={() => {
                setStepValidation(null);
                onStepChange((activeStep - 1) as JourneyQuestionStep);
              }}
            >
              Quay lại bước {activeStep - 1}
            </Button>
          ) : (
            <span className="journey-helper" style={{ margin: 0 }}>
              Các mục tùy chọn có thể bỏ qua.
            </span>
          )}

          <div className="journey-form-actions-right">
            {activeStep < 3 ? (
              <Button type="submit" variant="primary">
                Tiếp tục bước {activeStep + 1}
              </Button>
            ) : (
              <Button type="submit" variant="primary">
                Xem gợi ý hành trình
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
