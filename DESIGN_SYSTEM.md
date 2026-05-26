# Parify Design System

Dit document beschrijft het design systeem van Parify. Gebruik deze richtlijnen om consistentie te waarborgen over alle pagina's en componenten.

---

## Kleuren

### Brand Colors (Primary)

| Token | Hex | Gebruik |
|-------|-----|---------|
| `primary` | `#1e397c` | Buttons, links, actieve staten, iconen |
| `primary-dark` | `#1a2949` | Hover states, donkere accenten |
| `primary-light` | `#b9c7ee` | Lichte achtergronden, progress bars |
| `primary-extralight` | `#f7fafe` | Zeer subtiele achtergronden |

### Status Colors

| Token | Hex | Gebruik |
|-------|-----|---------|
| `success` / `success-light` | `#16a34a` / `#f0fdf4` | Voltooid, goedgekeurd, actief |
| `warning` / `warning-light` | `#d97706` / `#fffbeb` | In afwachting, actie nodig |
| `danger` / `danger-light` | `#dc2626` / `#fef2f2` | Fout, afgewezen, blokkerend |
| `info` / `info-light` | `#2563eb` / `#eff6ff` | Informatief, in behandeling |

### Company Brand Colors

| Token | Hex | Bedrijf |
|-------|-----|---------|
| `maintec` | `#ff8902` | Maintec (oranje) |
| `tecforce` | `#e63c31` | Tecforce (rood) |
| `atechprofessionals` | `#1e397c` | Atech Professionals (blauw) |

### Grays (Tailwind defaults)

- `gray-50` — Zeer lichte achtergronden
- `gray-100` — Neutrale tags, disabled states
- `gray-200` — Borders
- `gray-300` — Input borders
- `gray-400` — Placeholder tekst, subtiele iconen
- `gray-500` — Secundaire tekst
- `gray-600` — Body tekst
- `gray-700` — Emphasis tekst
- `gray-900` — Headings, primaire tekst

---

## Typografie

### Font Family

```css
font-family: 'Inter', -apple-system, system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### Type Scale

| Token | Size | Line Height | Weight | Gebruik |
|-------|------|-------------|--------|---------|
| `page-heading` | 24px | 32px | 700 | Pagina titels |
| `section-heading` | 18px | 28px | 600 | Sectie titels |
| `card-heading` | 16px | 24px | 600 | Card titels |
| `table-header` | 12px | 16px | 600 | Tabel headers (uppercase) |
| `body` | 14px | 20px | 400 | Standaard body tekst |
| `body-sm` | 13px | 18px | 400 | Kleinere body tekst |
| `caption` | 12px | 16px | 400 | Labels, metadata |

### Gebruik in code

```html
<!-- Page heading -->
<h1 class="text-page-heading text-gray-900">Pagina Titel</h1>

<!-- Section heading -->
<h2 class="text-section-heading text-gray-900">Sectie Titel</h2>

<!-- Card heading -->
<h3 class="text-card-heading text-gray-900">Card Titel</h3>

<!-- Table header -->
<th class="text-table-header uppercase text-gray-400">Kolom</th>

<!-- Body text -->
<p class="text-sm text-gray-600">Body tekst</p>

<!-- Caption -->
<span class="text-xs text-gray-500">Metadata</span>
```

---

## Spacing

### Semantische Spacing Tokens

| Token | Value | Tailwind | Gebruik |
|-------|-------|----------|---------|
| `card-padding` | 24px | `p-6` | Padding binnen cards |
| `card-padding-sm` | 20px | `p-5` | Compactere card padding |
| `section-gap` | 24px | `gap-6` | Tussen grote secties |
| `element-gap` | 16px | `gap-4` | Tussen elementen in sectie |
| `inline-gap` | 8px | `gap-2` | Tussen inline elementen |

### Layout Spacing

| Token | Value | Gebruik |
|-------|-------|---------|
| `sidebar` | 256px | Sidebar breedte (open) |
| `sidebar-collapsed` | 64px | Sidebar breedte (ingeklapt) |
| `topbar` | 56px | Topbar hoogte |

### Standaard Spacing Patronen

```html
<!-- Page layout -->
<div class="space-y-6">...</div>

<!-- Card content -->
<div class="p-6">...</div>

<!-- Inline elements -->
<div class="flex items-center gap-2">...</div>

<!-- Form fields -->
<div class="space-y-4">...</div>

<!-- Table rows -->
<tr class="px-6 py-4">...</tr>
```

---

## Border Radius

| Token | Value | Gebruik |
|-------|-------|---------|
| `rounded` | 8px | Standaard cards, buttons |
| `rounded-sm` | 6px | Kleinere elementen, badges |
| `rounded-lg` | 12px | Grote cards, modals |
| `rounded-xl` | 16px | Hero secties |
| `rounded-full` | 9999px | Pills, avatars |

---

## Shadows

| Token | Gebruik |
|-------|---------|
| `shadow-card` | Standaard card shadow |
| `shadow-card-hover` | Card hover state |
| `shadow-dropdown` | Dropdowns, popovers |
| `shadow-modal` | Modals |

**Let op:** In Parify gebruiken we vaak **geen shadows** voor cards — alleen een subtiele `border border-gray-200`. Shadows zijn optioneel voor hover states of elevated elements.

---

## Componenten

### PButton

Primaire interactie-component.

**Variants:**
- `primary` — Hoofdactie (donkerblauw)
- `secondary` — Secundaire actie (wit met border)
- `ghost` — Tertiaire actie (transparant)
- `danger` — Destructieve actie (rood)
- `link` — In-tabel acties, inline links

**Sizes:**
- `sm` — h-8, voor tabel-acties
- `standard` — h-10, standaard
- `lg` — h-12, voor prominente acties

```html
<PButton variant="primary">Opslaan</PButton>
<PButton variant="secondary">Annuleren</PButton>
<PButton variant="link">Bekijk details <ChevronRight /></PButton>
```

### PBadge

Status-indicator voor toestanden.

**Variants:** `success`, `warning`, `danger`, `info`, `neutral`

**Gebruik:** Alleen voor statussen (voltooid, in afwachting, fout). Niet voor categorieën.

```html
<PBadge variant="success" label="Getekend" icon="check" />
<PBadge variant="warning" label="Wacht op actie" icon="clock" />
```

### PTag

Neutrale categorie-tag.

**Gebruik:** Voor categorieën (document-type, rol, sector). Niet voor statussen.

```html
<PTag label="CAO" />
<PTag label="Override" :icon="ShieldCheck" />
```

### PStepMessage (Parry)

Instructie/waarschuwing/success berichten met Parry mascotte.

**Tones:** `info`, `warning`, `danger`, `success`, `neutral`

```html
<PStepMessage
  tone="info"
  title="Welkom terug, Susanna"
  :dismissable="false"
/>
```

### PCompanyTag

Bedrijf-indicator met gekleurd accent.

```html
<PCompanyTag company="maintec" />
<PCompanyTag company="tecforce" />
```

---

## Layout Patronen

### Card

```html
<div class="bg-white rounded-lg border border-gray-200 p-6">
  <h3 class="text-sm font-semibold text-gray-900">Titel</h3>
  <p class="text-xs text-gray-500 mt-1">Subtitel</p>
</div>
```

### Action Bar (binnen een card)

```html
<div class="flex items-center gap-5 p-6 bg-primary-light/50 border-b border-primary/20">
  <div class="flex-1 min-w-0">
    <h2 class="text-base font-semibold text-gray-900">Titel</h2>
    <p class="text-sm text-gray-600 mt-1">Beschrijving</p>
  </div>
  <PButton variant="primary">Actie <ChevronRight /></PButton>
</div>
```

### Tabel met Headers

```html
<div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
  <!-- Header -->
  <div class="grid grid-cols-[160px_1fr_auto] px-6 py-2 border-b border-gray-100">
    <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Datum</span>
    <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Onderwerp</span>
    <span class="text-xs font-semibold uppercase tracking-wide text-gray-400">Actie</span>
  </div>
  
  <!-- Rows -->
  <ul class="divide-y divide-gray-100">
    <li class="grid grid-cols-[160px_1fr_auto] items-center px-6 py-4 hover:bg-gray-50">
      <span class="text-xs text-gray-400">10 maart</span>
      <span class="text-sm text-gray-900">Item titel</span>
      <PButton variant="link">Actie <ChevronRight /></PButton>
    </li>
  </ul>
</div>
```

### Jump Panels Grid

```html
<div class="grid grid-cols-4 gap-4">
  <div class="bg-white rounded-lg border border-gray-200 p-5 flex flex-col gap-3 cursor-pointer hover:bg-gray-50">
    <div>
      <p class="text-sm font-semibold text-gray-900">Titel</p>
      <p class="text-xs text-gray-500 mt-1">Subtitel</p>
    </div>
    <PButton variant="secondary" class="self-start mt-auto">
      Openen <ChevronRight />
    </PButton>
  </div>
</div>
```

---

## Iconen

Gebruik **Lucide Vue Next** voor alle iconen.

### Standaard Sizes

| Context | Size | Voorbeeld |
|---------|------|-----------|
| In buttons | 14-16px | `<ChevronRight :size="16" />` |
| In badges | 12px | `<CheckCircle :size="12" />` |
| Standalone | 18-20px | `<FileCheck2 :size="20" />` |
| Large/hero | 24-32px | `<Inbox :size="24" />` |

### Geen gekleurde achtergronden

Iconen hebben **geen** gekleurde achtergrond-cirkel of -vierkant, tenzij expliciet nodig voor status-indicatie. Gebruik de icon kleur direct:

```html
<!-- DO -->
<FileCheck2 :size="20" class="text-primary" />

<!-- DON'T (tenzij nodig voor status) -->
<div class="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center">
  <FileCheck2 :size="20" class="text-primary" />
</div>
```

---

## Interactie Patronen

### Dropdowns met Zoekbalk

**Regel:** Elke dropdown heeft ALTIJD een zoekbalk, ook bij 3 items.

**Gedrag:**
- Direct filteren tijdens typen (geen submit nodig)
- Zoekbalk is gefocust bij openen dropdown
- Toon "Geen resultaten" bij lege filter
- Keyboard navigatie: pijltjes + Enter

```html
<PSelect
  v-model="selected"
  :options="options"
  searchable
  placeholder="Selecteer..."
  search-placeholder="Zoeken..."
/>
```

**Anatomie dropdown:**
```
┌─────────────────────────┐
│ 🔍 Zoeken...            │  ← Altijd aanwezig
├─────────────────────────┤
│ Optie 1                 │
│ Optie 2                 │
│ Optie 3                 │
└─────────────────────────┘
```

### Search (Global/Page-level)

**Regel:** Elke search heeft ALTIJD autocomplete.

**Gedrag:**
- Resultaten tonen na 1-2 karakters
- Debounce van 150-300ms
- Categorieën tonen indien relevant (Medewerkers, Documenten, etc.)
- Recent bekeken items bovenaan (indien beschikbaar)
- Keyboard navigatie: pijltjes + Enter + Escape

```html
<PSearch
  v-model="query"
  :results="searchResults"
  :loading="isSearching"
  placeholder="Zoeken..."
  @select="handleSelect"
>
  <template #result="{ item }">
    <div class="flex items-center gap-3">
      <component :is="item.icon" :size="16" class="text-gray-400" />
      <div>
        <p class="text-sm text-gray-900">{{ item.title }}</p>
        <p class="text-xs text-gray-500">{{ item.subtitle }}</p>
      </div>
    </div>
  </template>
</PSearch>
```

**Anatomie search:**
```
┌─────────────────────────────────────┐
│ 🔍 Zoeken...                    ⌘K  │
└─────────────────────────────────────┘
        ↓ (na typen)
┌─────────────────────────────────────┐
│ Recent bekeken                      │
│ ├─ Document A                       │
│ └─ Medewerker B                     │
├─────────────────────────────────────┤
│ Resultaten voor "query"             │
│ ├─ [icon] Resultaat 1    categorie  │
│ ├─ [icon] Resultaat 2    categorie  │
│ └─ [icon] Resultaat 3    categorie  │
└─────────────────────────────────────┘
```

---

## Do's en Don'ts

### Do's

- Gebruik `border border-gray-200` voor card borders (geen shadows)
- Houd buttons consistent: `variant="primary"` voor hoofdacties
- Gebruik `text-sm` voor body tekst, `text-xs` voor metadata
- Houd jump panels identiek in alle staten
- Gebruik `gap-*` voor spacing, niet margin op individuele elementen

### Don'ts

- Geen gradients gebruiken
- Geen shadows op cards (tenzij hover state)
- Geen gekleurde icon-achtergronden (tenzij status-indicatie)
- Geen custom kleuren buiten het design system
- Geen inline styles

---

## Changelog

| Datum | Wijziging |
|-------|-----------|
| 2026-05-20 | Toegevoegd: Interactie Patronen (Dropdowns met zoekbalk, Search met autocomplete) |
| 2026-05-20 | Initiële versie design system |
