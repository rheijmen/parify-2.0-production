# Parify 2.0 Design System

> Vue 3 + Tailwind CSS — desktop-first kantoor-applicatie
> Versie: 0.3.0 | Bijgewerkt: 2026-05-04

This document is the source of truth for the look, feel, and interaction
patterns of Parify 2.0. It is extracted directly from the live codebase
(`tailwind.config.js`, `src/style.css`, `src/components/**`) so designers
and developers stay in sync. Sections 1–5 are foundational tokens, 6–8
cover layout & components, 9–12 codify the Parify UX baseline (Parry,
messaging, motion, voice).

The system is built around four principles:

1. **In control** — users always know what is happening, what is
   required, and what comes next.
2. **Well-informed** — important information is shown prominently, not
   hidden in chrome.
3. **Supported** — Parry the Parrot anchors all guidance, warnings, and
   errors so help feels personal, never punitive.
4. **Restrained** — every screen does the minimum needed to convey its
   message. No decorative icons, no illustrative blobs, no
   colour-against-colour cards. See §11.5.

---

## 1. Color

The palette is intentionally small: one brand color, four semantic colors
(each with a `light` variant), neutrals, and two tag accents. Anything
outside this list requires a deliberate addition to `tailwind.config.js`.

### 1.1 Brand (TecqGroep)

| Token                | Hex       | Usage                                          |
| -------------------- | --------- | ---------------------------------------------- |
| `primary`            | `#1e397c` | Primary buttons, active nav, links, focus rings |
| `primary-dark`       | `#1a2949` | Hover states, topbar accents                   |
| `primary-light`      | `#b9c7ee` | Subtle accents, selected backgrounds           |
| `primary-extralight` | `#f7fafe` | Tinted surfaces, hover backgrounds             |

### 1.2 Semantic

Each semantic color has a strong base for borders/icons and a `light`
variant for tinted backgrounds. They map 1:1 to the four `PStepMessage`
tones.

| Token            | Hex       | Used for                                    |
| ---------------- | --------- | ------------------------------------------- |
| `info`           | `#2563eb` | Instruction & informational step messages   |
| `info-light`     | `#eff6ff` | Soft info backgrounds                       |
| `success`        | `#16a34a` | Voltooid, Actief badges, confirmations      |
| `success-light`  | `#f0fdf4` | Soft success backgrounds                    |
| `warning`        | `#d97706` | Verzonden, In behandeling, "Let op" guidance |
| `warning-light`  | `#fffbeb` | Soft warning backgrounds                    |
| `danger`         | `#dc2626` | Inactief, errors, hard blockers             |
| `danger-light`   | `#fef2f2` | Soft error backgrounds                      |

### 1.3 Tag accents

Used **only** for company tags (`PCompanyTag`):

| Token      | Hex       | Brand     |
| ---------- | --------- | --------- |
| `maintec`  | `#ff8902` | Maintec   |
| `tecforce` | `#e63c31` | Tecforce  |

### 1.4 Neutrals

The full Tailwind `gray` scale is in play, with these conventions:

| Token       | Hex       | Usage                                    |
| ----------- | --------- | ---------------------------------------- |
| `gray-900`  | `#111827` | Headings, primary text                   |
| `gray-700`  | `#374151` | Body text                                |
| `gray-600`  | `#4b5563` | Body text (descriptions)                 |
| `gray-500`  | `#6b7280` | Table headers, secondary text            |
| `gray-400`  | `#9ca3af` | Placeholders, secondary icons            |
| `gray-300`  | `#d1d5db` | Borders, input borders                   |
| `gray-200`  | `#e5e7eb` | Standard borders                         |
| `gray-100`  | `#f3f4f6` | Background accents, hover rows, dividers |
| `gray-50`   | `#f9fafb` | Page background, table header background |
| `white`     | `#ffffff` | Cards, message surfaces                  |

---

## 2. Typography

**One family** — Inter (with system fallbacks). Weights: 400, 500, 600, 700.

```
Inter, -apple-system, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif
```

The application defines opinionated text styles for app chrome on top of
Tailwind's defaults. Use them via the matching utility class.

| Element / class            | Size | Weight | Line-height | Tracking   | Use                              |
| -------------------------- | ---- | ------ | ----------- | ---------- | -------------------------------- |
| `text-page-heading`        | 24   | 700    | 32          | -0.025em   | Page titles                      |
| `text-section-heading`     | 18   | 600    | 28          | -0.015em   | Card and section headers         |
| `text-table-header`        | 12   | 600    | 16          | 0.05em     | Table column headers (uppercase) |
| Body (`text-sm`)           | 14   | 400    | 20          | 0          | Default body                     |
| Small / caption (`text-xs`)| 12   | 400    | 16          | 0          | Captions, helper text            |
| Button label               | 14   | 500    | 20          | 0          | Inside `PButton`                 |

Use `text-balance` for headings, `text-pretty` for paragraphs.

---

## 3. Spacing & Sizing

Basis: **4px grid** (Tailwind default).

| Token  | Value | Use                                  |
| ------ | ----- | ------------------------------------ |
| `xs`   | 4px   | Inline spacing, icon gaps            |
| `sm`   | 8px   | Compact padding                      |
| `md`   | 16px  | Standard padding, gaps               |
| `lg`   | 24px  | Section spacing                      |
| `xl`   | 32px  | Page padding                         |
| `2xl`  | 48px  | Large section separation             |

**Spacing rules**

- Flexbox first; CSS Grid only when truly 2-D.
- Use the Tailwind scale (`p-4`, `gap-6`, …) — no arbitrary values.
- Use `gap-*` for layout, never `space-*` or mixed margin/padding on
  the same element.

---

## 4. Border Radius

| Token      | Value  | Use                          |
| ---------- | ------ | ---------------------------- |
| `sm`       | 4px    | Badges, small elements       |
| `DEFAULT`  | 8px    | Buttons, cards, inputs       |
| `lg`       | 12px   | Modals, dropdown panels      |
| `full`     | 9999px | Pills, avatars               |

---

## 5. Shadows

| Token     | Value                                                     | Use              |
| --------- | --------------------------------------------------------- | ---------------- |
| `sm`      | `0 1px 2px rgba(0,0,0,0.05)`                              | Subtle depth     |
| `DEFAULT` | `0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)`   | Cards, dropdowns |
| `lg`      | `0 4px 6px rgba(0,0,0,0.1)`                               | Modals, popovers |

---

## 6. Layout

| Token                         | Value     | Use                          |
| ----------------------------- | --------- | ---------------------------- |
| `spacing.sidebar`             | `256px`   | Sidebar expanded             |
| `spacing.sidebar-collapsed`   | `64px`    | Sidebar collapsed            |
| `spacing.topbar`              | `56px`    | Top bar height               |
| `minWidth.app`                | `1280px`  | App enforces a desktop floor |
| `transitionDuration.sidebar`  | `200ms`   | All sidebar transitions      |

### 6.1 Sidebar (collapsible — Notion-style)

```
Default state: EXPANDED (256px) — labels visible from first load
Collapsed:    64px — icons only, hover shows tooltip with label
Top:          Parify logo + collapse/expand toggle
Background:   white
Right border: 1px solid gray-300
Active item:  primary background, white text, rounded-md
Transition:   200ms ease-in-out
```

#### Menu items

| Page                                     | Lucide icon       |
| ---------------------------------------- | ----------------- |
| Klantbeheer                              | `Users`           |
| Arbeidsvoorwaardenprofiel uitvraag       | `FileText`        |
| Medewerker specifieke uitvraag           | `UserCheck`       |
| Getekende AVP / M-AVP's                  | `FileSignature`   |
| Componentenwijzer                        | `Calculator`      |
| Arbeidsvoorwaarden documentatie klant    | `FolderOpen`      |
| Help                                     | `HelpCircle`      |
| --- divider ---                          |                   |
| Gebruikersbeheer                         | `Settings`        |
| Verzekeringen Monitor                    | `Shield`          |

### 6.2 Top bar

```
Height:        56px
Background:    white
Bottom border: 1px solid gray-100
Left:          Page title (text-page-heading)
Right:         Search bar (prominent) + user dropdown
```

### 6.3 Content area

```
Background: gray-50 (#f9fafb)
Padding:    32px
Max-width:  none — fills available space
```

### 6.4 Footer

```
Structure (top → bottom):
  1. Orange strip — 6px, #ff8902 (Maintec)
  2. Red strip    — 6px, #e63c31 (Tecforce)
  3. Blue footer  — 48px, #1e397c (TecqGroep)
     • Left:  version number (text-xs, white/70)
     • Right: "Powered by TecqGroep" + partner logos
Position: fixed bottom
Logos:    tecqgroep-logo.png, maintec-logo.png, tecforce-logo.png
```

### 6.5 System banners

A **system banner** is a thin, fixed strip at the very top of the app
that signals a context the user must remain aware of for as long as
the banner is visible. The only banner currently in the system is the
**Assistent Banner** (`PAssistentBanner`), shown when an Account
Manager is filling in an AVP on behalf of a customer.

```
Position:    fixed top-0, full viewport width, z-index above topbar
Height:      36px
Background:  warning (#d97706) — never the Maintec orange #ff8902
Text:        white, text-sm font-medium
Layout:      flex justify-between items-center, px-6
Left:        contextual label (e.g. "Je vult dit AVP in namens [klant]")
Right:       single inline action ("← Terug naar TecqGroep")
Borders:     none
Shadow:      none (it sits flush against the topbar)
```

**Interaction rules**

- The banner is **non-dismissible**. The user exits the context by
  clicking the right-hand action; closing it implicitly is not
  allowed.
- Only **one** banner can be visible at a time. If a second context
  arises, it replaces the first; we do not stack banners.
- The banner is mounted by the layout (`PortalLayout.vue`), never by
  individual pages. This prevents duplicate banners.

**Layout offset (the `:deep()` rule)**

The banner sits **above** the fixed topbar and fixed sidebar.
Because both `PSidebar` (`<aside class="fixed">`) and `PTopbar`
(`<header class="fixed">`) are `position: fixed`, their `top: 0`
collides with the banner. The fix is to push them down by exactly
the banner height using **scoped CSS with `:deep()` selectors** in
the layout that mounts the banner — never with `!important`
overrides, never with inline `:style` props.

```css
/* PortalLayout.vue, scoped */
:deep(aside.fixed) { top: 36px; }
:deep(header.fixed) { top: 36px; }
```

This is the reference pattern for any future system banner.

---

## 7. Components

The `P*` prefix marks every Parify component. Always reach for one of these
before introducing markup of your own.

### 7.1 Primitives (`src/components/ui`)

- `PButton` — see variant table below.
- `PBadge` — semantic pill (`info`, `success`, `warning`, `danger`).
- `PTooltip` — accessible tooltip on focus/hover.
- `PCompanyTag` — colored chip per organization (Maintec, Tecforce, …).
- `PParry` — the mascot. Sized `sm | md | lg | xl`. Never animated, never
  framed in a circle, never floating. Only the genuine Parry SVG asset is
  permitted.
- `PStepMessage` — the canonical message card (see §9).

#### Buttons

| Variant     | Background      | Text       | Border        | Use                          |
| ----------- | --------------- | ---------- | ------------- | ---------------------------- |
| `primary`   | `primary`       | white      | none          | Hoofdacties (+ Start, Opslaan) |
| Disabled    | `primary-light` | white      | none          | Inactive primary             |
| `secondary` | white           | gray-700   | 1px gray-300  | Secundaire acties (Wijzig)   |
| `ghost`     | transparent     | gray-700   | none          | Tertiary acties (Heropen)    |
| `danger`    | `danger`        | white      | none          | Verwijderen, annuleren       |

**Sizing** — `standard`: h-10, px-4, text-sm · `lg`: h-12, px-6, text-base
**States** — hover (darken 10%), focus (ring-2 ring-primary/50), disabled (opacity-50)

#### Status badges

| Status         | Background     | Text       | Lucide icon    |
| -------------- | -------------- | ---------- | -------------- |
| Voltooid       | `success/10`   | `success`  | `CheckCircle`  |
| Verzonden      | `warning/10`   | `warning`  | `Send`         |
| Actief         | `success/10`   | `success`  | `CircleDot`    |
| Inactief       | `danger/10`    | `danger`   | `XCircle`      |
| In behandeling | `info/10`      | `info`     | `Clock`        |

Format: pill (`rounded-full`), `px-2.5 py-0.5`, `text-xs font-medium`.

#### Role badges

| Role        | Background     | Text       |
| ----------- | -------------- | ---------- |
| Gebruiker   | `success/10`   | `success`  |
| Beheerder   | `warning/10`   | `warning`  |
| Admin       | `primary/10`   | `primary`  |

#### Company tags

Small colored chips: `rounded-md`, `px-2 py-0.5`, `text-xs font-medium`,
white text on the brand color background.

### 7.2 Forms (`src/components/forms`)

- `PFormField` — label + helper + error wrapper. Accepts `blocking` /
  `blockingWarning` to highlight the entire field group.
- `PInput`, `PSelect`, `PTextarea`, `PCheckbox`, `PDatePicker`,
  `PFileUpload` — every input also accepts `blocking` /
  `blockingWarning` for cell-level highlighting.

### 7.3 Layout (`src/components/layout`)

- `PSidebar` — collapsible left nav (default: **expanded**).
- `PTopbar` — page chrome, breadcrumbs, account.
- `PFooter` — slim footer with the orange/red/blue strips.
- `PMinWidthGuard` — gates the app to ≥ 1280px viewports.

### 7.4 Modals & overlays (`src/components/modals`)

- `PModal`, `PSlideOver`, `PConfirmDialog`.

#### Modal sizes

`PModal` accepts a `max-width` prop. The set is intentionally short.

| Token | Tailwind class      | Pixel cap | Use                                          |
| ----- | ------------------- | --------- | -------------------------------------------- |
| `sm`  | `max-w-sm`          | 384px     | Confirms with a single short question        |
| `md`  | `max-w-md`          | 448px     | Default — most modals                        |
| `lg`  | `max-w-lg`          | 512px     | Forms with 3–6 fields                        |
| `xl`  | `max-w-xl`          | 576px     | Multi-section forms                          |
| `xxl` | `max-w-[830px]`     | 830px     | Multi-step wizards & rich previews (e.g. email) |

Anything larger than `xxl` should be a slide-over or a full page, not
a modal.

#### Wizard-modal pattern (stable height)

Multi-step wizards inside a `PModal` (`PIntroModal`, `PAvpCreationWizard`)
must keep the modal a **stable size** as the user moves between steps.
A modal that resizes between steps feels broken.

The pattern is:

```
<div class="flex gap-5 min-h-[440px] max-h-[calc(80vh-140px)]">
  <!-- step content here -->
</div>
```

- `min-h-[440px]` — the modal never shrinks below this on a short
  step. Adjust per wizard, but keep it constant within one wizard.
- `max-h-[calc(80vh-140px)]` — capped at ~80% of the viewport height
  (header + footer of the `PModal` are roughly 140px). On smaller
  screens the modal does not push past the viewport; the inner step
  content scrolls instead.
- `flex gap-5` — Parry sits in a fixed left column, step content
  in the right column. Parry stays still as steps change.

#### Rich email previews

When a step in a wizard previews an outbound email, the preview is
rendered **inline** in the wizard (not as a separate component or
modal). The reference layout:

- Outer card: `border border-dashed border-gray-300`, white surface,
  scroll on overflow.
- Header: Parify logo top-left, ample padding (`px-8 py-6`), no
  navigation chrome.
- Body: standard typography rules from §2 — no oversized headings,
  no decorative imagery.
- CTA button: a non-interactive visual only (`pointer-events-none`)
  that mirrors the live mail's primary button. The user is not
  meant to click it from the preview.
- Footer: blue `#1e2a4a` with a 4px orange `#ff8902` accent stripe at
  the top, three partner logos (TecqGroep / Maintec / Tecforce).
- Placeholders use the live mail-engine syntax: `[%clientContactName%]`,
  `[%clientCompanyName%]`, `[%url%]`, `[%name%]`. They are not
  resolved client-side.

### 7.5 Tables (`src/components/tables`)

- `PDataTable`, `PTableFilters`, `PTablePagination`.

```
Container:    white background, rounded-lg, shadow-sm, border gray-200
Header row:   gray-50 background, uppercase text-xs, font-semibold, gray-500
Data rows:    min-height 56px, border-bottom 1px gray-100, hover gray-50
First column: checkbox (bulk selection)
Pagination:   bottom-right
Sort:         chevron up/down next to column name
```

### 7.6 Tabs

```
Position: above content, below page heading
Style:    pill / segmented
Container: white bg, rounded-lg, border gray-200, p-1
Inactive:  text-gray-600, hover:bg-gray-100
Active:    bg-primary, text-white, shadow-sm, rounded-md
Optional:  count badge next to label
Font:      text-sm font-medium
```

### 7.7 Search bar

```
Position:    topbar, right of title
Width:       320px (expands to 480px on focus)
Height:      40px
Style:       rounded-lg, border gray-300, focus:ring-2 ring-primary/30
Icon:        Search (left, inside the field)
Placeholder: "Zoeken..."
```

### 7.8 Wizard (`src/components/wizard`)

- `PWizardShell` + `PWizardProgress`.

---

## 8. Iconography

- **Library:** [`lucide-vue-next`](https://lucide.dev). Do not mix in
  other icon sets.
  ```bash
  npm install lucide-vue-next
  ```
- **Sizes:** 16px (inline), 18–20px (default), 24px (hero only).
- Icons inherit color from the parent — set `text-*` on the wrapper.
- Never use emojis as icons.

---

## 9. Messaging baseline (Parify UX standard)

Every warning, error, and instruction in the application uses the same
component: `PStepMessage`. This guarantees a recognizable, supportive
voice across the product.

### 9.1 Anatomy

- **Surface** — pure white background, fine 1px outline in the tone color
  (info=blue, success=emerald, warning=orange, danger=red). No fills.
- **Anchor** — Parry only appears on the welcome screen at `xl` size; on
  inline step messages he is omitted to keep the UI quiet.
- **Eyebrow** — short uppercase label (e.g. "Let op", "Blokkerend").
- **Title** — single line, `text-lg font-semibold`.
- **Description** — one or two sentences, `text-sm text-gray-600`.
- **List** *(optional)* — bullet list of items the user must resolve.
- **Actions** *(optional)* — `PButton`s aligned to the start.
- **Close (X)** — top-right, always present. Required on every message.

### 9.2 Tones

| Tone     | Outline color       | Use                                            |
| -------- | ------------------- | ---------------------------------------------- |
| `info`   | blue (`#2563eb`)    | Instructions, neutral guidance                 |
| `success`| emerald (`#16a34a`) | "Ready to continue" confirmations              |
| `warning`| orange (`#d97706`)  | "Let op" — soft blockers, missing data         |
| `danger` | red (`#dc2626`)     | Hard blockers, errors that prevent progress    |

### 9.3 Lifecycle rules

A message is **scoped to the step it was raised in**. It disappears when:

1. The user dismisses it via the close (X) button, **or**
2. The user navigates to a different step, **or**
3. The underlying condition is resolved (e.g. a document is uploaded
   while the "upload first" hint was showing).

**Messages never auto-close on a timer.** The user is in control.

### 9.4 Field-level highlight

When a step message refers to specific fields, those fields receive a
matching pulsing ring:

- `parify-blocking` — red 2px ring + halo for hard errors.
- `parify-blocking-warning` — orange 2px ring + halo for soft blockers.

The ring is rendered via `box-shadow`, so it never shifts layout — it
works just as well inside a tight table cell as around a full card. The
pulse respects `prefers-reduced-motion`.

Apply via the `blocking` / `blockingWarning` props on `PFormField`,
`PInput`, `PSelect` etc. — never with raw class strings.

---

## 10. Motion

Motion is restrained and serves comprehension, never decoration.

| Animation                       | Duration | Used for                          |
| ------------------------------- | -------- | --------------------------------- |
| `parify-step-message-enter`     | 260ms    | Step messages fading in           |
| `parify-blocking-pulse`         | 1.8s ∞   | Hard-error field ring             |
| `parify-blocking-pulse-warning` | 1.8s ∞   | Soft-blocker field ring           |
| Sidebar transition              | 200ms    | Collapse / expand                 |

All looping animations are disabled under `prefers-reduced-motion: reduce`.
Parry himself is **never** animated.

---

## 11. Voice & tone

- Dutch, second person (`je`, `jouw`).
- Direct and warm. Acknowledge what the user did, then say what to do
  next. Avoid blame ("je hebt iets fout gedaan") — describe the state
  ("niet alle datums zijn ingevuld").
- Eyebrows are short and imperative-flavored: "Let op", "Blokkerend",
  "Klaar voor verzending".
- No exclamation marks unless explicitly celebratory.

### 11.5 Restraint — what we leave out

Parify is a desk-tool that professionals use for hours at a time. Visual
noise is fatigue. The system is **strict about omission** as it is about
inclusion. The following are **not allowed** anywhere in the product:

- **Decorative icons on choice buttons.** A "Klant vult" / "Ik vul"
  pair is two text buttons, not two icon-cards.
- **Side-by-side colour-fill cards** as a primary choice surface.
  Choices are presented as buttons or list items; tone is conveyed
  by the optional eyebrow, never by a coloured card.
- **Decorative illustrations, blobs, gradients, or hero imagery.**
  Parry is the only illustrative element in the product, and his
  appearances are codified (§7.1, §9.1).
- **Emoji as icons.** Lucide is the single source of iconography.
- **Multiple primary CTAs in one view.** One primary action per
  surface; the rest are `secondary` or `ghost`.
- **Drop shadows beyond the three tokens in §5.** No glow effects,
  no neumorphism.
- **Animated decoration.** Motion is reserved for comprehension
  (§10). Looping animations are limited to the two `parify-blocking`
  ring pulses; everything else is one-shot or static.
- **Tooltip-as-decoration.** A tooltip is only used to surface a
  label that is otherwise hidden (collapsed sidebar) or to clarify
  an icon-only control. It is never a place to add flavour text.

When in doubt, remove it. Then check the result against the four
principles in the intro.

---

## 12. Tailwind & code conventions

### 12.1 Component naming

- `PButton`, `PBadge`, `PDataTable`, `PSidebar`, `PStepMessage`, …
- Prefix `P` for Parify — prevents conflicts with third-party libs.

### 12.2 Utility-first, with sparing extraction

- Tailwind utilities directly in templates for layout and spacing.
- Use `@apply` only for repeated component-level patterns.
- New tokens always go into `tailwind.config.js` first; do not hardcode
  hex values inside components.

### 12.3 Responsiveness

Desktop-only application. Minimum viewport: **1280px**. Enforced by
`PMinWidthGuard`. Mobile / tablet layouts are intentionally out of scope.

---

## 13. Adding to the system

Before introducing a new color, font, animation, or component pattern,
check this document and the existing `P*` library. If you genuinely need
something new:

1. Add the token to `tailwind.config.js` (or a keyframe to `style.css`).
2. Add the component under `src/components/<area>/P<Name>.vue`.
3. Document it here in the matching section.

Drift is the enemy of a recognizable product.
