---
name: FlipPlay Cinematic Dark
description: Design system specification for FlipPlay, a modern cinematic dark film & series catalog platform with personal collections and Creator Studio.
---

# FlipPlay Design System

## 1. Visual Theme & Atmosphere

FlipPlay adopts a **cinematic darkroom** aesthetic inspired by premium theatrical streaming services. Deep obsidian backgrounds (`#101116`) let rich 2:3 film poster artwork take center stage, while elevated slate surfaces (`#1B1D25`) and subtle hairlines (`rgba(255, 255, 255, 0.08)`) establish calm visual hierarchy without competing with imagery. Warm **Cinema Gold** (`#F5C451`) is reserved for primary actions, active navigation indicators, brand identity, and focal highlights—giving the interface a refined, curated, theatrical signature.

Key atmospheric traits:
- **Poster-first contrast:** Dark matte canvases maximize legibility and color depth of poster art.
- **Subtle glass & depth:** Sticky translucent navbar (`backdrop-filter: blur(18px)`) and soft ambient radial glows create depth without heavy shadows or noise.
- **Restrained motion:** Smooth cubic-bezier micro-transitions (hover lifts, gentle image scale, toast fades) respect `prefers-reduced-motion`.
- **Consistent rhythm:** Every page shares identical spacing scales, radii, navbar structure, and button hierarchy.

---

## 2. Color Palette & Roles

| Role | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| Canvas Background | `--bg` | `#101116` | Page background across all views |
| Soft Background | `--bg-soft` | `#151720` | Input fields, recessed containers, skeletons |
| Primary Surface | `--surface` | `#1B1D25` | Cards, auth container, Creator Studio panel |
| Elevated Surface | `--surface-hover` | `#242733` | Hovered cards, dropdowns, filter chips |
| Surface Light | `--surface-light` | `#2B2E3A` | Poster placeholders, inactive pills, tracks |
| Primary Accent (Gold) | `--primary` | `#F5C451` | Brand wordmark, primary CTAs, active rings, badges |
| Primary Hover | `--primary-hover` | `#E5AE32` | Hover state for primary buttons |
| Primary Soft | `--primary-soft` | `rgba(245, 196, 81, 0.14)` | Accent pills, user badge, active nav pill |
| Primary Text | `--text` | `#F4F4F5` | Headings, titles, primary labels |
| Secondary Text | `--text-secondary` | `#B5B7C2` | Body copy, descriptions, nav links |
| Muted Text | `--text-muted` | `#858895` | Captions, placeholders, helper hints |
| Hairline Border | `--border` | `rgba(255, 255, 255, 0.08)` | Cards, navbar divider, inputs |
| Strong Border | `--border-strong` | `rgba(255, 255, 255, 0.16)` | Focused/hovered structural edges |
| Danger | `--danger` | `#EF5555` | Logout, delete actions, error states |
| Danger Soft | `--danger-soft` | `rgba(239, 85, 85, 0.14)` | Error banners, destructive hover states |
| Success | `--success` | `#39C98A` | Saved confirmations, creator success alerts |
| Success Soft | `--success-soft` | `rgba(57, 201, 138, 0.14)` | Success banners and toast accents |
| Info / Secondary Action | `--info` | `#3B82F6` | Edit button in Creator Studio |

Contrast guidelines:
- Primary text (`#F4F4F5`) on `#101116` exceeds **16:1** contrast.
- Secondary text (`#B5B7C2`) on `#1B1D25` exceeds **7.5:1** contrast.
- Dark button ink (`#14151B`) on Gold (`#F5C451`) exceeds **10.5:1** contrast.

---

## 3. Typography Rules

FlipPlay uses **Plus Jakarta Sans** / **Inter** (loaded cleanly from Google Fonts with system fallbacks `"Inter", "Segoe UI", system-ui, sans-serif`) for sharp, modern readability on dark displays.

| Style | Size | Weight | Line Height | Letter Spacing | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Display Hero | `clamp(2rem, 4.2vw, 3.25rem)` | `800` | `1.1` | `-0.03em` | Homepage hero headline |
| Page Title (H1) | `clamp(1.65rem, 3vw, 2.25rem)` | `800` | `1.2` | `-0.025em` | Subpage headers, Auth brand |
| Section Title (H2) | `clamp(1.25rem, 2vw, 1.6rem)` | `700` | `1.25` | `-0.02em` | Catalog, Collection, Studio titles |
| Card Title (H3) | `1rem` | `700` | `1.35` | `-0.01em` | Media card titles (clamped 1–2 lines) |
| Body | `0.9375rem` (15px) | `400` | `1.6` | `0` | Hero copy, descriptions |
| Card Meta / UI | `0.8125rem` (13px) | `500–600` | `1.4` | `0.01em` | Buttons, nav links, pills, genre/year |
| Eyebrow / Badge | `0.6875rem` (11px) | `700` | `1.2` | `0.08em` | Uppercase `MOVIE` / `SERIES` badges |

---

## 4. Component Stylings

### Buttons
- **Primary (`.btn-primary`)**: Cinema Gold `#F5C451` fill, `#14151B` ink, `800` weight, `10px` radius. Subtle `translateY(-1px)` and glow on hover.
- **Secondary / Ghost (`.btn-secondary`)**: `#242733` surface fill, hairline border, `#F4F4F5` text. Used for secondary hero CTAs and filters.
- **Edit (`.btn-edit`)**: Calm slate-blue `#2563EB` or soft gold-outline depending on context (used in Creator Studio & Save-to-Collection actions).
- **Delete (`.btn-delete`)**: Controlled crimson `#C93B3B` with brighter hover `#EF5555`.
- **Logout (`.btn-logout`)**: Transparent pill with subtle danger border that tints red on hover.
- **Cancel (`.btn-cancel`)**: Neutral slate `#363A48` for aborting edits.

### Navigation Bar (`.navbar`)
- Sticky top bar (`height: 72px` desktop), `rgba(16, 17, 22, 0.85)` with `backdrop-filter: blur(18px)` and `1px solid var(--border)` bottom edge.
- Left: FlipPlay logo mark (inline geometric play/flip SVG icon in gold) + wordmark.
- Right: Horizontal pill-style links with clear active state (`.active`), conditional `#creatorMenu` (hidden for `user`, visible for `creator`), and Logout button.

### Media Cards (`.media-card`)
- Strict **2:3 portrait poster container** (`aspect-ratio: 2 / 3`) using `object-fit: cover` so every card aligns on a razor-sharp horizontal grid.
- Floating top-left type badge (`MOVIE` / `SERIES`) and hover overlay with gentle zoom (`scale(1.04)`).
- Card body contains title (max 2 lines), compact meta row (Genre • Year), truncated description (2 lines on catalog/collection), and full-width or balanced dual action row pinned cleanly to the bottom via flex column layout (`margin-top: auto`).
- Styled SVG placeholder fallback when `thumbnail_url` is null or fails to load.

### Form Controls
- Recessed dark inputs (`#12141B`) with `1px solid rgba(255,255,255,0.12)` border and `10px` radius.
- Optional leading SVG icons on Auth forms (`email`, `password`, `user`).
- Gold focus ring: `border-color: var(--primary); box-shadow: 0 0 0 3px rgba(245, 196, 81, 0.16);`.
- Custom file input button styled in Cinema Gold for Creator Studio thumbnail uploads.

### Feedback States
- **Skeleton Loaders**: Shimmering dark-slate 2:3 card placeholders while fetching from API.
- **Empty States**: Centered icon + clear message + contextual action button.
- **Inline Status Messages**: Color-coded banners (`.is-error`, `.is-success`, `.is-info`) for forms and page states.
- **Toast Notifications**: Non-blocking bottom-right floating status notifications for collection saves, deletions, and creator mutations.

---

## 5. Layout Principles

- **Max container width:** `1280px` centered with responsive horizontal padding (`28px` desktop, `20px` tablet, `16px` mobile).
- **Spacing scale:** `4px` base unit (`8, 12, 16, 20, 24, 32, 40, 48, 64px`).
- **Border radii:** `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 18px`, `--radius-xl: 24px`, `--radius-pill: 999px`.
- **Media grid:**
  - Desktop (`≥1024px`): 4–5 balanced columns (`repeat(auto-fill, minmax(220px, 1fr))`), `24px` gap.
  - Tablet (`641px–1023px`): 3 columns (`minmax(180px, 1fr)`), `18px` gap.
  - Mobile (`≤640px`): Strict 2-column grid (`repeat(2, minmax(0, 1fr))`), `12px` gap. Zero horizontal overflow.
- **Creator Studio layout:** 2-column split on desktop (`380px` sticky form panel + fluid `1fr` catalog list). Collapses to single-column stacked layout on `<1024px`.
- **Auth pages:** Centered glassmorphic card (`max-width: 440px`) over subtle atmospheric radial lighting with FlipPlay branding header.

---

## 6. Responsive Breakpoints & Accessibility

- **Breakpoints:**
  - `> 1024px`: Full desktop experience.
  - `≤ 1024px`: Creator Studio stacks vertically; hero padding compresses slightly.
  - `≤ 768px`: Compact navbar, tablet card grid, adjusted typography.
  - `≤ 480px`: Mobile 2-column catalog grid, compact nav row, full-width form buttons, touch-friendly targets (`min-height: 40px`).
- **Accessibility:**
  - Visible `:focus-visible` gold outlines on all interactive controls.
  - Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
  - Proper `<label for="...">` associations on all form inputs.
  - `alt` attributes on every poster image.
  - Full `@media (prefers-reduced-motion: reduce)` support.

---

## 7. Technical Integrity Guardrails

This design system governs **presentation only**. It must never alter:
- API endpoints or `API_BASE_URL` in `frontend/js/config.js`
- JWT authentication flow, Bearer headers, or `localStorage` keys (`token`, `userRole`, `userData`)
- Required DOM IDs (`userInfo`, `creatorMenu`, `mediaList`, `collectionMessage`, `collectionList`, `mediaForm`, `currentThumbnail`, `formMessage`, `submitButton`, `cancelEditButton`, `creatorMediaList`, `sessionMessage`, `loginForm`, `registerForm`, `formTitle`, `listMessage`)
- Existing JavaScript handlers (`handleLogin`, `handleRegister`, `handleLogout`, `apiFetch`, `loadMedia`, `addToCollection`, `loadCreatorMedia`, `handleMediaSubmit`, `editMedia`, `deleteMedia`, `loadCollection`, `removeFromCollection`)
- Backend database schema, migrations, roles, or thumbnail upload handling
