# Design System — Ba Vi Travel

> **Approved visual direction:** Cinematic Tourism × Premium Experience  
> **Excluded reference:** Do NOT use `langnho.com` as a visual or layout reference.  
> **Architecture:** CSS Custom Properties in [tokens.css](../src/styles/tokens.css), layered base resets in [global.css](../src/styles/global.css), shared UI styles in [ui.css](../src/components/ui/ui.css), layout chrome in [layout.css](../src/components/layout/layout.css).  
> **Dev Showcase:** Available in development mode at `/#/dev/components`.

---

## 1. Color Tokens

| Role | Token | Value | Usage |
|---|---|---|---|
| Deep Forest | `--color-forest` | `#123D30` | Primary brand, dark bands, primary CTAs, passport cover |
| Forest Deep | `--color-forest-deep` | `#0B261E` | Footer, hero dark scrims, deep display headings |
| Forest Soft | `--color-forest-soft` | `#1B5241` | Hover state for primary buttons |
| Natural Green | `--color-green` | `#64845B` | Eyebrow labels, botanical accents, index numerals |
| Warm Ivory | `--color-ivory` | `#F8F5ED` | Default page canvas, sticky header background |
| Ivory Deep | `--color-ivory-deep` | `#EFEADF` | Tinted editorial sections, subtle surfaces |
| Wild Sunflower | `--color-sunflower` | `#E1B54B` | Accent highlights, active nav underline, foil borders, badges |
| Sunflower Deep | `--color-sunflower-deep` | `#9A7218` | High-contrast hover/simulation text on light backgrounds |
| Mountain Black | `--color-ink` | `#202820` | Primary body text |
| Pure White | `--color-white` | `#FFFFFF` | Elevated cards, light surfaces, hero text |
| Focus Ring | `--focus-ring` / `--focus-ring-light` | `#B87E12` / `#F2CF78` | High-contrast `:focus-visible` outline (`3px solid`, `3px` offset) on light & dark surfaces |

Backward-compatible aliases (`--forest`, `--green`, `--ivory`, `--gold`, `--ink`, `--white`, `--body`, `--display`) remain mapped in `:root`.

---

## 2. Typography Tokens & Fluid Scale

- **Body & Navigation:** `'Montserrat Variable'` (`@fontsource-variable/montserrat`, includes `vietnamese` subset).
- **Artistic / Editorial Display Headings:** `'Playfair Display Variable'` (`@fontsource-variable/playfair-display`, includes `vietnamese` subset).

| Token | Fluid Scale (`clamp`) | Usage |
|---|---|---|
| `--text-hero` | `clamp(3.35rem, 9.2vw, 8.75rem)` | Hero monumental wordmark (`BA VÌ`) |
| `--text-hero-serif` | `clamp(2.25rem, 6.2vw, 5.75rem)` | Hero italic serif display (`Điểm đến du lịch xanh`) |
| `--text-display-lg` | `clamp(2.15rem, 4.4vw, 3.85rem)` | Section `h2` display headings |
| `--text-display-md` | `clamp(1.65rem, 3vw, 2.75rem)` | Sub-section display headings |
| `--text-display-sm` | `clamp(1.3rem, 2.1vw, 1.8rem)` | Feature & editorial card headings |
| `--text-body-lg` | `clamp(1.02rem, 1.3vw, 1.18rem)` | Editorial manifesto lead paragraph |
| `--text-body` | `0.96875rem` (`15.5px`) | Default prose (`line-height: 1.72`) |
| `--text-body-sm` | `0.875rem` (`14px`) | Card descriptions, footer prose, inputs |
| `--text-caption` | `0.78125rem` (`12.5px`) | Meta labels, links, navigation |
| `--text-eyebrow` | `0.6875rem` (`11px`) | Uppercase section eyebrows (`letter-spacing: 0.22em`) |

---

## 3. Spacing, Containers, Radii, Shadows, Z-Index & Breakpoints

- **Spacing Scale (`4px` base):** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`), `--space-24` (`96px`), `--space-section: clamp(4.5rem, 8.5vw, 8.5rem)`.
- **Containers & Gutters:** `--container-narrow: 780px`, `--container-max: 1280px`, `--container-wide: 1440px`, `--gutter: clamp(1.125rem, 3.5vw, 3rem)`.
- **Border Radius (Restrained):** `--radius-none: 0px`, `--radius-xs: 2px` (cards, buttons, inputs), `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-full: 9999px` (icon badges/avatars only).
- **Shadows:** `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg` (subtle deep-forest tinted elevation, no heavy drop shadows or glassmorphism).
- **Transitions & Motion:** `--ease-cinematic: cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-fast: 180ms`, `--duration-base: 320ms`, `--duration-slow: 640ms`, `--duration-cinematic: 900ms`. Motion primitives (`MotionProvider`, `Reveal`, `TextReveal`, `StaggerGroup`, `StaggerItem`, `ParallaxFrame`) in `src/components/motion/index.tsx` respect `prefers-reduced-motion`.
- **Z-Index Layers:** `--z-base: 1`, `--z-sticky: 20`, `--z-header: 40`, `--z-overlay: 50`, `--z-drawer: 60`, `--z-modal: 70`, `--z-toast: 80`, `--z-skip: 100`.
- **Responsive Breakpoints:** Verified at `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`. Mobile drawer activates `< 1024px` (`max-width: 1023px`); compact mobile header actions switch `< 640px` (`max-width: 639px`).
- **Accessibility Baseline:** All interactive targets (`Button`, `IconButton`, header/footer actions, form controls, tabs) enforce `min-height: 44px` (`>= 44×44px` for icon controls), visible `:focus-visible`, semantic landmarks, and WAI-ARIA keyboard patterns (`Escape`, `Tab`, `ArrowLeft/Right`).

---

## 4. Shared Component Library (`src/components/ui/index.tsx`)

- **Layout & Typography:** `Container`, `SectionHeading`, `PageHero`, `Breadcrumb`, `Badge`
- **Actions:** `Button`, `ButtonLink`, `IconButton`
- **Media:** `Media`, `ImageGallery`
- **Domain Cards:** `DestinationCard`, `ArticleCard`, `ProductCard`
- **Navigation & Overlays:** `Tabs`, `Carousel`, `Modal`, `Drawer`, `ToastProvider`, `useToast`, `ToastItem`
- **Forms & Feedback:** `Input`, `Select`, `EmptyState`, `Skeleton`, `LoadingState`

**CSS Ownership:** Developer A owns `src/styles/tokens.css`, `src/styles/global.css`, `src/components/ui/ui.css`, and `src/components/layout/layout.css`. Developer B reuses the shared components above and scopes feature-specific CSS inside their own `src/features/<module>/` folders.
