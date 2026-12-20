# Data Contract v1.0 — Shared Architecture (`BaVi-Travel`)

Tài liệu hợp đồng dữ liệu dùng chung cho hai lập trình viên phát triển song song (Task `F03`). Tất cả kiểu dữ liệu, hằng số, helper, storage và bridge đều chạy 100% ở frontend với `LocalStorage` mô phỏng (không backend, không giao dịch thật, không lưu mật khẩu hay dữ liệu cá nhân thật).

---

## 1. Cấu trúc thư mục dùng chung

```text
src/
├── types/
│   ├── common.ts        # IsoDateString, LocalDateKey, VndAmount, XuAmount, Minutes, VerificationStatus
│   ├── destination.ts   # DestinationId (D01–D20), DestinationIdentity, Destination
│   ├── article.ts       # ArticleId, ArticleCategory, Article
│   ├── journey.ts       # TravelPreferences, TripDurationSpec (hỗ trợ BV30 4N3Đ & N ngày), Itinerary*, Journey*
│   ├── passport.ts      # StampId (P01–P12), UserProfile, Stamp, CheckIn, TravelMemory, Achievement, Passport
│   ├── game.ts          # GameId (đúng 3 game), GameDefinition, GameResult, GameProgress, GameReward
│   ├── mission.ts       # Mission, MissionProgress, MissionReward, GreenTravelMissionTask
│   ├── reward.ts        # XuTransaction, RewardLedger, LuckyTreeState, Nv20DailyClaim, Voucher*, CanonicalRewardSnapshot
│   ├── product.ts       # ProductCategory, Supplier, Product
│   ├── cart.ts          # CartItem, Cart, DemoOrderItem, DemoOrder
│   └── index.ts         # Public barrel re-export tất cả domain types
├── constants/
│   ├── destinations.ts  # DESTINATION_REGISTRY (D01–D20), DESTINATION_BY_ID, STAMP_REGISTRY (P01–P12)
│   ├── rewards.ts       # CHECK_IN_REWARDS, PASSPORT_MILESTONES, CONFIRMED_GAME_IDS, LUCKY_TREE_RULES, VOUCHER_IDS, JOURNEY_SCORE_WEIGHTS
│   ├── routes.ts        # ROUTES & URL builders
│   └── index.ts
├── utils/
│   ├── format.ts        # formatVnd, formatDateVi, toLocalDateKey, formatDurationMinutes, isValidTripDurationSpec, normalizeTripDurationSpec, formatTripDuration
│   ├── ids.ts           # isDestinationId, isVoucherId, resolveEffectiveFeeDestinationIds, buildEventClaimKey, buildNv20ClaimKey
│   └── index.ts
├── services/
│   └── storage.ts       # STORAGE_KEYS, STORAGE_SCHEMA_VERSION, readStorageSafe, writeStorageSafe, writeAtomicSnapshot
└── stores/
    └── bridge.ts        # useHeaderBridge, useHeaderCounts, usePassportSummary, syncDeveloperBSummary, resetDeveloperBSummary, syncDeveloperASummary, resetDeveloperASummary, selectVisitedDestinationIdsForJourney
```

Quy tắc phụ thuộc: `src/types/` chỉ chứa type (0 runtime import, loại bỏ nguy cơ circular dependency). `src/constants/` và `src/utils/` chỉ import từ `src/types/` và nội bộ lẫn nhau.

---

## 2. Danh sách Domain Models chính

- **Common (`common.ts`):** `IsoDateString`, `IsoDateTimeString`, `LocalDateKey` (`YYYY-MM-DD`), `VndAmount` (số nguyên VNĐ), `XuAmount` (số nguyên Xu xanh), `Minutes`, `AssetPath`, `VerificationStatus`, `DataProvenance`.
- **Destinations (`destination.ts`):** `DestinationId` (`D01`–`D20`), `DestinationCategory`, `DestinationKind`, `TransportMode`, `TravelDifficulty`, `DestinationIdentity`, `DestinationAssetRef`, `Destination`.
- **News (`article.ts`):** `ArticleId` (`'bai-1'`–`'bai-5'`), `ArticleCategory`, `ArticleMediaRef`, `ArticleListItem`, `ArticleBlock` (`heading` | `paragraph` | `list` | `figure` | `video` | `quote`), `Article` (dữ liệu chuẩn đặt tại `src/data/articles.ts`).
- **Journey (`journey.ts`, `src/constants/journey.ts`, `src/data/itineraries.ts`):** `CanonicalItineraryTemplateId` (`BV01`–`BV30`), `TripDurationPreset` (`'half-day' | 'one-day' | 'two-days' | 'three-days' | 'four-days' | 'custom'`), `TripDurationSpec`, `JourneyQuestionDefinition` (6 câu hỏi chính trong 3 bước + câu lưu trú `conditionalOn: 'overnight'` + câu lịch sử Hộ chiếu tùy chọn), `JourneyBudgetRange`, `JourneyScoringCriterion` (8 tiêu chí lấy trọng số từ `JOURNEY_SCORE_WEIGHTS`, tổng `100`), `JourneyExceptionMessage`, `JourneySuggestDefaultRule`, `JourneyWeatherRule`, `JourneyMapWaypoint` (`coordinatesStatus: 'pending'`), `SavedJourney`, `JourneySharePayload`, `JourneyConsultationDraft`, `ItineraryTemplate`, `Itinerary`, `JourneyScoreBreakdown`, `JourneyScore`, `JourneyRecommendation`.
  - Dataset `src/data/itineraries.ts` chứa đủ 30 mẫu `BV01`–`BV30` (5 nửa ngày, 10 một ngày, 8 2N1Đ, 6 3N2Đ, 1 4N3Đ `BV30`), tách riêng từng khoản chi phí khớp tổng mẫu (`sum === samplePerPersonCost`), không bịa tọa độ GPS (`coordinatesStatus: 'pending'`), không bịa khoảng cách/thời gian di chuyển (`isEstimate: true`), đánh dấu `isTicketCoveredByParent` cho `D02/D03/D04` khi cùng tuyến `D01`.
  - **Quy tắc mapping địa điểm (Phase 07.1.1):** Không gán `D01` (Vườn quốc gia Ba Vì) chỉ vì từ khóa `"vườn"` chung chung (`"vườn dược liệu"` tại Bản Miền → `D14`; `"dạo vườn"` trong resort `BV24` → `D20`). Không gán `D19` (cơ sở giới thiệu đặc sản) cho hoạt động ăn trưa/picnic/thưởng trà tại cơ sở chè (`BV02`, `BV03`, `BV13`). Đã bổ sung điểm đến xác nhận bị thiếu (`BV26` → `D07`, `BV21`/`BV27` → `D02`).
  - **Quy tắc nghiệp vụ đã xác nhận cho Phase 07.2 (chưa triển khai UI và thuật toán gợi ý):**
    - *Phân loại chi phí & dự toán:* Luôn hiển thị disclaimer cạnh mọi mức giá. Công thức nhóm: `groupTotal = sum(perPersonItems * groupSize) + sum(groupSharedItems)`; `perPersonAverage = groupTotal / groupSize`. Chỉ giữ nguyên giá mẫu khi điều kiện tính giá giống nhau. Đã đặt phòng trước thì trừ khoản phòng khỏi phần còn cần chi (ví dụ `BV08`: `1.350.000đ - 350.000đ = 1.000.000đ/người`) và hỏi địa chỉ để rà quãng đường. Khi đổi phương tiện mà chưa có báo giá xe mới, chỉ tách/bỏ phần chi phí phương tiện cũ đã rõ (ví dụ `BV03`: bỏ `50.000đ` xăng + `5.000đ` gửi xe → `270.000đ/người` trước khi cộng ô tô). Với phòng đôi/gia đình (`BV09` tính 2 phòng đôi), chỉ đổi sang phòng gia đình khi biết sức chứa và giá. Chuyến >4 ngày dùng `BV30` làm khung gốc và **không** báo tổng khi thiếu chi phí ngày thêm.
    - *Bộ lọc bắt buộc (hard filters):* Đối chiếu ngày đi, buổi sáng/chiều (cho nửa ngày), điểm xuất phát, giờ về, trần chi phí, số chỗ/sức chứa, khả năng tiếp cận (bậc đá/xe lăn), lịch đón khách và yêu cầu khách đánh dấu bắt buộc. Không đáp ứng → loại phương án; chưa đủ dữ liệu → tách riêng dưới nhãn `"Cần xác nhận"`.
    - *Thang 100 điểm nội bộ & xếp hạng:* Sở thích `30`, Ngân sách `20`, Người đồng hành `15`, Phong cách `10`, Quãng đường hợp lý `10`, Nơi lưu trú `5` (không trừ điểm lưu trú cho chuyến đi trong ngày/nửa ngày), Mùa du lịch `5`, Trải nghiệm mới `5` (chỉ dùng dấu mộc Hộ chiếu khi khách đồng ý). Gợi ý tối đa `3` phương án (nếu chỉ có `1` thì hiển thị `1`). Khi đồng điểm, ưu tiên mẫu ít khoản chưa rõ và ít chặng di chuyển hơn. Chưa hiển thị `%` độ khớp trên UI khi chưa thống nhất điểm con; ưu tiên giải thích ngắn gọn lý do phù hợp.
    - *Trạng thái ngoại lệ/không khớp:* Hỗ trợ 4 thông báo chuẩn (`Thiếu số người`, `Chưa đủ thông tin`, `Không khớp ngân sách`, `Chưa có lịch phù hợp`) và luồng `Chọn từ 4 ngày`.
    - *Các tham số còn chờ xác nhận:* Xem `docs/OPEN_QUESTIONS.md` (điểm con trong 8 tiêu chí, biên độ sai số ngân sách, đơn giá khi đổi phương tiện/phòng lẻ/phòng gia đình/villa/cắm trại, giá trẻ em & phụ thu cuối tuần, nhãn hiển thị `AI` hay rule-based offline).
  - **Engine logic (`src/features/journey/engine/` — Phase 07.2, chưa triển khai UI):**
    - `questionnaire.ts`: `createInitialJourneyPreferences`, `isOvernightTrip`, `getVisibleQuestions` (lọc `accommodation` chỉ hiện khi qua đêm), `getCoreQuestions` (6 câu cốt lõi) & `getRequiredQuestions` (7 mục bắt buộc gồm `departure-origin`), `getTotalGroupSize`, `resolveBudgetCapPerPerson`, `resolveSuggestDefaults`, `resolveEffectiveVisitedDestinations` (cổng đồng ý Hộ chiếu), `validateJourneyStep` / `validateJourneyPreferences`.
    - `scoringConfig.ts`: `DEFAULT_JOURNEY_SUBSCORING_CONFIG` (trọng số lấy trực tiếp từ `JOURNEY_SCORE_WEIGHTS`, tổng `100`) và `PROVISIONAL_SUBSCORING_NOTICE` đánh dấu điểm con là mặc định kỹ thuật tạm thời chưa được khách hàng phê duyệt.
    - `costEstimator.ts`: `estimateJourneyCost` & `toTravelCostContract` tách `personalItems` / `groupSharedItems`, không coi khoản chưa biết là `0đ`, luôn gắn `JOURNEY_COST_DISCLAIMER`, xử lý đổi phương tiện (`BV03` → `270.000đ/người` còn xác định + pending xe mới), đã đặt phòng (`BV08` → `1.000.000đ/người` còn cần chi), `roomPlan` (`BV09` 2 phòng đôi / phòng gia đình chưa báo giá), và mở rộng >4 ngày trên khung `BV30` không bịa tổng ngày thêm.
    - `recommendationEngine.ts`: `evaluateHardFilters` (phân biệt `eligible` / `ineligible` / `needs-confirmation`, trần ngân sách chặt không dung sai), `scoreTemplate` (không trừ lưu trú chuyến trong ngày, không phạt từ chối Hộ chiếu), `getWeatherFallbackRules`, `recommendJourneys` (xếp hạng ổn định `score desc → pendingConfirmations asc → segments asc → id asc`, tối đa `3` kết quả không ép đủ, `showMatchPercentage: false`, gắn thông báo ngoại lệ từ `JOURNEY_EXCEPTION_MESSAGES`).
    - **Phase 08.8:** Với bộ câu trả lời hợp lệ và không mẫu nào qua bộ lọc, `recommendJourneys` trả danh sách tham khảo riêng trong `fallback.ranked`. Danh sách dùng cùng thang 100 điểm và cổng đồng ý Hộ chiếu. Khi đồng điểm, ưu tiên lần lượt ít điều kiện chưa đáp ứng hơn, chênh thời lượng nhỏ hơn, vượt ngân sách ít hơn và ID tăng dần. Mỗi ID xuất hiện một lần. UI hiển thị lý do phù hợp và điều kiện chưa đáp ứng, không hiển thị điểm.
    - **Nhãn tham khảo Phase 08.8:** `Tương đối phù hợp` là nhãn hiển thị tạm cho mẫu chỉ lệch ngân sách hoặc thời lượng, có sở thích khớp hoặc khách chọn gợi ý mặc định, không đổi số đêm và lệch tối đa nửa ngày. Nếu có trần ngân sách, dự toán phải đủ các khoản và phần vượt tối đa 10% trần đã nhập. Yêu cầu phương tiện bắt buộc chưa được xác nhận cũng loại mẫu khỏi nhãn này. Trần ngân sách của nhánh gợi ý chính vẫn áp dụng tuyệt đối.
    - **Planner Phase 08.8:** Sau khi gửi và không khớp, danh sách mở ở bộ lọc tất cả 30 mẫu và tự cuộn đến tiêu đề sau khi render. Câu trả lời và kết quả giữ trong state của module Journey khi đi từ danh sách vào chi tiết rồi quay lại. Khi đổi câu trả lời hoặc tùy chọn chi phí, kết quả cũ được xóa. Không có thay đổi schema LocalStorage.
    - **Chi tiết Phase 08.8.1:** Trang tổng quan và lịch trình theo ngày hiển thị nguyên văn nội dung mẫu. Chip địa điểm, sơ đồ tuyến và thông báo GPS đã được gỡ khỏi giao diện. `destinationIds`, `mapWaypoints` và `segments` vẫn phục vụ dữ liệu nội bộ và bộ lọc.
    - `shareCodec.ts` & `src/stores/savedJourneys.ts` (Phase 07.4 / `A06`): `buildJourneyShareUrl` / `parseJourneyShareParams` chỉ mã hóa tham số chuyến đi không chứa PII (`c,a,ch,d,days,n,hs,tr,ac,rm,o`), fallback an toàn khi URL bị sửa sai; `useSavedJourneysStore` lưu `{ savedJourneys, consultationDrafts }` dưới `STORAGE_KEYS.journeys` (`bavi:v1:journeys`, envelope `v1`, migration `v0 -> v1`, không ghi đè dữ liệu lỗi/version mới hơn, rollback khi `QuotaExceededError`). Form tư vấn luôn đặt `isSimulation: true` và không gửi dữ liệu ra ngoài.
- **Passport (`passport.ts`):** `StampId` (`P01`–`P12`), `PassportLevel` (`1..5`), `UserProfile`, `Stamp`, `TravelMemory`, `CheckInFeedback`, `CheckIn`, `Achievement`, `Passport`.
- **Games (`game.ts`):** `GameId` (`'bavi-quiz' | 'landmark-guess' | 'bavi-farm'`), `GameDefinition`, `GameResult`, `GameProgress`, `GameReward`.
- **Missions (`mission.ts`):** `MissionCategory`, `MissionId`, `Mission`, `MissionProgress`, `MissionReward`, `GreenTravelMissionTask` (*Nhiệm vụ du lịch xanh* nằm trong domain nhiệm vụ, không phải trò chơi thứ tư).
- **Rewards & Hái lộc (`reward.ts`):** `RewardTransaction` / `XuTransaction`, `RewardEvent`, `RewardLedger`, `LuckyBlessing`, `DailyLuckyState`, `Nv20DailyClaim`, `LuckyPickRecord`, `LuckyTreeState`, `VoucherId` (`V01`–`V20`), `VoucherCategory`, `VoucherStatus`, `Voucher`, `UserVoucher`, `VoucherRedemption`, `CanonicalRewardSnapshot`.
- **Shop & Cart (`product.ts`, `cart.ts`):** `ProductCategory`, `Supplier`, `Product`, `CartItem`, `Cart`, `DemoOrderItem`, `DemoOrderCustomerInfo`, `DemoOrder`.

---

## 3. Quy ước ID & Quan hệ giữa các Domain

- **Địa điểm (`D01`–`D20`):**
  - `D01` (Vườn quốc gia Ba Vì) là điểm cha của `D02` (Rừng thông cốt 400 m), `D03` (Rừng hoa dã quỳ) và `D04` (Nhà thờ cổ Ba Vì) qua trường `parent_id` / `parentId: 'D01'`.
  - Khi tính vé vào cổng cho các địa điểm có cùng `parent_id`, dùng `resolveEffectiveFeeDestinationIds()` để không tính trùng vé vào Vườn quốc gia (chỉ khử trùng vé cổng chung từ điểm cha `D01`; nếu điểm con có phí dịch vụ riêng được xác nhận trong dữ liệu, vẫn phải giữ danh sách điểm dừng gốc để cộng khoản phí riêng đó).
  - `D15`–`D20` là nhóm dịch vụ (`kind: 'service-group'`, `requiresPartnerConfirmation: true`); chưa tự bịa tọa độ, giá vé hay giờ mở cửa trước khi xác nhận cơ sở cụ thể.
- **Dấu mộc (`P01`–`P12`) & Voucher (`V01`–`V20`):** Dấu mộc liên kết tới địa điểm bằng `destinationId` ổn định (`D01`, `D06`, `D07`, `D05`, `D09`, `D10`, `D11`, `D12`, `D08`, `D13`, `D15`, `D14`), tuyệt đối không ghép theo tên hiển thị. Danh sách 20 mã voucher chuẩn nằm tại `VOUCHER_IDS` và kiểm tra bằng `isVoucherId()`.
- **Hành trình (`BV01`–`BV30`):** `TravelPreferences.duration` mở rộng tới `'four-days'` và `'custom'` kèm `durationSpec: { preset, days, nights }` để hỗ trợ đầy đủ mẫu `BV30` (4 ngày 3 đêm) và chuyến đi từ 4 ngày trở lên. Luôn kiểm tra hoặc chuẩn hóa bằng `isValidTripDurationSpec()` / `normalizeTripDurationSpec()` để chặn số ngày âm hoặc mâu thuẫn giữa `duration` và `durationSpec`.
- **Trò chơi & Nhiệm vụ:** Chỉ tồn tại đúng 3 `GameId` trong `CONFIRMED_GAME_IDS`. Thưởng game theo công thức chênh lệch `max(0, newBestReward - oldBestReward)`.
- **Hái lộc & NV20 (nghiệp vụ Phase 03.1):**
  - `availableTurns`: chỉ nhận từ nhiệm vụ/cột mốc (không tự động cấp 25 lượt/ngày, chưa tự quy định hạn sử dụng lượt chưa dùng).
  - `dailyState`: `{ date: LocalDateKey; usedTurns: number }`, giới hạn tối đa `25` lượt/ngày (`MAX_DAILY_PICKS = 25`), mỗi lượt hợp lệ cộng `+10 Xu`. Lượt thứ `26` trong ngày bị từ chối.
  - `NV20`: thưởng thêm `+250 Xu` độc lập khi `usedTurns` đạt `20` trong ngày; mỗi hồ sơ nhận tối đa `1 lần/ngày` với khóa `buildNv20ClaimKey(profileId, localDate)`. Qua ngày mới reset `usedTurns` về `0`, giữ nguyên số dư Xu, `availableTurns` và `ledger`.

---

## 4. Quy ước Tiền tệ, Thời gian & Ngày tháng

- **Tiền tệ:** `VndAmount` là số nguyên VNĐ (`325000`); hiển thị qua `formatVnd()`.
- **Thời lượng:** Dạng phút (`Minutes`) cho từng điểm dừng và `TripDurationSpec` cho toàn chuyến đi; hiển thị qua `formatDurationMinutes()` / `formatTripDuration()`.
- **Ngày tháng:** Lưu chuẩn ISO (`IsoDateString` / `IsoDateTimeString`), hiển thị qua `formatDateVi()`, riêng bộ đếm ngày Hái lộc & NV20 dùng ngày local `LocalDateKey` (`YYYY-MM-DD`) qua `toLocalDateKey()`.

---

## 5. Storage Architecture (`src/services/storage.ts`)

- **Namespace & Keys:** Giữ nguyên prefix `bavi:v1:*` tại `STORAGE_KEYS` (`profile`, `favorites`, `journeys`, `passport`, `rewards`, `games`, `missions`, `cart`, `orders`, `productFavorites`).
- **Schema version:** `STORAGE_SCHEMA_VERSION = 1`. Dữ liệu mới lưu theo `StorageEnvelope<T>` (`{ version, updatedAt, data }`), vẫn đọc tương thích dữ liệu thô chưa có envelope (`version = 0`) và yêu cầu `migrations` đủ từng bước liên tiếp khi nâng cấp từ `version >= 1` lên `targetVersion`. Nếu dữ liệu lưu có `version > targetVersion`, trả về `error: 'unsupported-version'` cùng fallback và không ghi đè dữ liệu gốc.
- **An toàn lỗi:** `readStorageSafe()` phân biệt `unavailable`, `malformed-json`, `validation-failed`, `migration-failed`, `unsupported-version` và không bao giờ ghi đè hoặc xóa dữ liệu hiện có khi đọc lỗi. `writeStorageSafe()` bắt `QuotaExceededError` (`quota-exceeded`) mà không xóa key khác.
- **Lưu nguyên tử (`writeAtomicSnapshot`):** Các thay đổi liên quan nhau (`ledger` + `claimedEventKeys` + `luckyTree` + `userVouchers`) phải gộp vào `CanonicalRewardSnapshot` và ghi một lần qua `writeAtomicSnapshot()` để tránh lệch trạng thái khi reload hoặc đầy bộ nhớ trong một tab.
- *Lưu ý giới hạn nhiều tab & mô phỏng:* `writeAtomicSnapshot()` chỉ bảo đảm ghi một key trong một tab đơn lẻ, **không** khóa chống tranh chấp read-modify-write đồng thời giữa nhiều tab trình duyệt (`LocalStorage` ghi sau thắng). Store nghiệp vụ của Developer B nên lắng nghe sự kiện `window.addEventListener('storage', ...)` để đồng bộ lại trạng thái khi tab khác cập nhật `STORAGE_KEYS.rewards`. Website không bảo đảm chống gian lận hay xác thực như backend thật.

---

## 6. Bridge API & Quyền sở hữu (`src/stores/bridge.ts`)

`useHeaderBridge` chỉ là adapter hiển thị dẫn xuất cho Header/Navigation, không thay thế store lưu trữ chính.

| Dữ liệu | Owner | Nguồn chính (LocalStorage) |
|---|---|---|
| `destinationFavoritesCount` | Developer A | `bavi:v1:favorites` (`useDestinationFavoritesStore` tại `src/stores/destinationFavorites.ts`) |
| `profileId`, `displayName`, `passportCode`, `passportLevelTitle`, `stampCount`, `visitedDestinationIds` | Developer B | `bavi:v1:profile`, `bavi:v1:passport` |
| `greenCoins`, `availableLuckyTurns`, `activeVoucherCount` | Developer B | `bavi:v1:rewards` |
| `cartCount`, `productFavoritesCount` | Developer B | `bavi:v1:cart`, `bavi:v1:product-favorites` |
| `favoritesCount` | Dẫn xuất tự động | `destinationFavoritesCount + productFavoritesCount` |

- **Hooks & Selectors an toàn với React 19 / Zustand v5:** Trong React component, dùng **`useHeaderCounts()`**, **`usePassportSummary()`** (đã bọc `useShallow`) hoặc các primitive selector (`selectCartCount`, `selectFavoritesCount`, `selectGreenCoins`, `selectStampCount`, `selectDisplayName`); không truyền trực tiếp selector tạo object mới (`selectHeaderCounts`, `selectPassportSummary`) vào `useHeaderBridge(...)` nếu chưa bọc `useShallow` để tránh infinite render loop.
- **Consent Gate & Đổi hồ sơ:** **`selectVisitedDestinationIdsForJourney(state, userConsented)`** chỉ trả về `visitedDestinationIds` khi người dùng đồng ý và trả về tham chiếu mảng rỗng bất biến `EMPTY_DESTINATION_IDS` khi từ chối/thu hồi đồng ý. Khi gọi `syncDeveloperBSummary({ profileId })` với `profileId` mới (hoặc `null`), bridge tự động xóa dữ liệu hộ chiếu/Xu/voucher của hồ sơ cũ mà vẫn giữ nguyên `destinationFavoritesCount`. Có thể dùng `resetDeveloperBSummary()` / `resetDeveloperASummary()` để reset riêng phần dữ liệu từng owner.

---

## 7. Ví dụ Import và Sử dụng

```ts
import type { CanonicalRewardSnapshot, TravelPreferences } from '../types';
import { DESTINATION_BY_ID, LUCKY_TREE_RULES } from '../constants';
import { buildNv20ClaimKey, formatVnd, resolveEffectiveFeeDestinationIds, toLocalDateKey } from '../utils';
import { readStorageSafe, STORAGE_KEYS, writeAtomicSnapshot } from '../services/storage';
import { selectVisitedDestinationIdsForJourney, useHeaderBridge } from '../stores/bridge';

// 1. Tránh tính trùng vé điểm cha/con
const feeRoots = resolveEffectiveFeeDestinationIds(['D01', 'D02', 'D04']); // ['D01']
const parkName = DESTINATION_BY_ID.D01.name;

// 2. Tạo khóa chống nhận trùng NV20 trong ngày
const today = toLocalDateKey();
const nv20Key = buildNv20ClaimKey('user-01', today);
const bonus = LUCKY_TREE_RULES.NV20_BONUS_XU; // 250

// 3. Đồng bộ Header Bridge từ store nghiệp vụ của Developer B
useHeaderBridge.getState().syncDeveloperBSummary({
  displayName: 'Đoàn Thuỳ Dương',
  greenCoins: 450,
  stampCount: 4,
  cartCount: 2,
});

// 4. Đọc lịch sử điểm đã ghé cho Hành trình (chỉ khi có sự đồng ý)
const visited = selectVisitedDestinationIdsForJourney(useHeaderBridge.getState(), true);
```

---

## 8. Quy trình đề xuất thay đổi Shared Contract

- Không tự ý sửa `src/types/*`, `src/constants/*`, `src/utils/*`, `src/services/storage.ts`, `src/stores/bridge.ts` trong feature branch nghiệp vụ mà chưa trao đổi.
- Khi cần thêm trường hoặc thay đổi contract: mở mô tả thay đổi kèm lý do trên nhánh riêng, giữ tương thích ngược (trường mới đặt optional hoặc cung cấp migration trong `storage.ts`), cập nhật unit test + `docs/DATA_CONTRACT.md`, và review chéo giữa Developer A và Developer B trước khi merge vào `develop`.
