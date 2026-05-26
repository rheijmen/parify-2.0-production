# Prompting Guide voor Parify 2.0

Deze gids legt vast hoe je prompts schrijft die soepel landen in deze
codebase, zónder bestaande conventies te breken én met ruimte om
verbeteringen door te voeren.

> **Doel:** een prompt-schrijver kan deze gids één keer lezen, daarna
> elke prompt afleveren als een **delta** op de bestaande build i.p.v.
> als een herbouw-vanaf-nul.

De gids bestaat uit twee delen:
1. **Vaste project-context** — een blok dat onderaan/bovenaan elke
   prompt mee gaat, zodat de bouwer weet wat er al staat.
2. **Prompt-hygiëne checklist** — schrijfregels die conflicten
   voorkomen.

Bij het einde staat een [`COPY/PASTE-template`](#copypaste-template) en
een [`Niet doen`-lijst](#niet-doen-shortlist) die je in de meeste
prompts ongewijzigd kunt overnemen.

---

## 1. Vaste project-context

Plak dit blok **bovenaan elke prompt**. Dit is wat je de bouwer als
"common knowledge" wilt meegeven, zodat hij niet hoeft te raden.

```text
PROJECT: Parify 2.0
Stack:
- Vue 3 + TypeScript + Vite (geen Next.js, geen React)
- Pinia voor state management (verplicht — geen losse reactive() /
  provide/inject als globale store)
- Vue Router v4
- Tailwind 3 met design tokens in tailwind.config.js + src/style.css
- Lucide-vue-next voor icons
- vue-chartjs voor charts

Conventies:
- Componentprefix `P*` in src/components/{ui,forms,wizard,modals,
  tables,layout,detail,dashboard,engine}
- Pages in src/views/{app,portal,platform-admin,login}
- Layouts in src/layouts (AppLayout, PortalLayout,
  PlatformAdminLayout, LoginLayout)
- Mocks in src/mock/*.ts (NIET src/fixtures/)
- Types in src/types/*.ts (roles.ts is bron van waarheid voor rollen)

Reeds aanwezige building blocks (HERGEBRUIKEN, niet opnieuw maken):
- Forms: PFormField, PInput, PSelect, PTextarea, PCheckbox,
  PDatePicker, PFileUpload
  → Alle drie ondersteunen `blocking` en `blockingWarning` props
    (rode/oranje pulse-ring)
- UI: PButton, PBadge, PCompanyTag, PTooltip, PParry, PStepMessage
- Wizard: PWizardShell, PWizardProgress
- Tabellen: PDataTable, PTableFilters, PTablePagination
- Modals: PModal, PSlideOver, PConfirmDialog
- Detail: PDetailHeader, PDetailSection, PTimeline
- Engine: PIntroModal, PAnalysisScreen, PDocumentValidationTable,
  PCaoSearch, PCaoConfirmation, PPensionCheck, PSugbVersionCheck,
  PUploadSuggestion, PFinalConfirmationModal, PAnalysisProgress

Parify UX-baseline (verplicht voor alle nieuwe schermen):
- Centrale meldingen lopen ALTIJD via
  <PStepMessage tone="info|warning|danger|success">
- Tones renderen als witte achtergrond + dunne kleurlijn
  (blauw / oranje / rood / groen)
- Meldingen hebben ALTIJD een sluit-X rechtsboven, NOOIT een
  auto-close timer
- Een melding is step-scoped: verdwijnt bij stap-wissel of zodra
  de blokkade is opgelost
- Blokkerende velden krijgen `:blocking="true"` of
  `:blockingWarning="true"` zodat ze pulsen
- Parry verschijnt op het welkomscherm en in PStepMessage
  (afhankelijk van tone)
- Voor instructies/tips → tone="info" met Parry
- Voor blokkades → tone="danger" zonder Parry

Roles & Rights (zie docs/ROLES-AND-RIGHTS.md v0.2.0):
10 rollen verdeeld over 4 tenant-scopes:
- platform: platform-admin, system-admin
- holding:  owner (Mark Lander, CEO TecqGroep), director, hr-admin
- label:    team-manager, am  (label = maintec | tecforce)
- customer: customer-admin, customer-signer, customer-user
LET OP: rollen 'admin' / 'manager' / 'klant' bestaan NIET meer.

Data-model termen:
- AVP  = Arbeidsvoorwaardenprofiel (klant-uitvraag, eindigt met
  handtekening)
- MAVP = Medewerker-AVP (per medewerker)
- Salariscomponent: id, naam, categorie, mavpInclude, eenheid,
  grondslag

Design system (zie docs/DESIGN-SYSTEM.md):
- Brand primary #1e397c (blauw); accenten oranje/teal/coral
- Inter font, custom display/heading/body type-scale
- Sidebar default expanded
- Min-width guard op 1280px (desktop-only)
- Copy in het Nederlands, "je"-vorm, kort en direct
```

Kort waarom dit blok zo strak is: alles wat hier in staat is in de
codebase aantoonbaar aanwezig. Een bouwer die deze afspraken
respecteert, levert een PR op die in één keer past.

---

## 2. Prompt-hygiëne — schrijfregels

### 2.1 Schrijf deltas, geen volledige herbouw

Een prompt beschrijft **wat er anders moet zijn na afloop**, niet "hoe
je een Vue-app opzet".

| ❌ Slecht | ✅ Goed |
| --- | --- |
| "Bouw `src/components/AppShell.vue` met een sidebar van 240 px en een topbar van 60 px." | "Voeg de Smart Form-flow toe als route `/smart-form` binnen `PortalLayout`. Hergebruik `PSidebar` en `PTopbar`." |
| "Maak een gele waarschuwingsbanner met een sluit-knop." | "Toon `<PStepMessage tone='warning'>` boven de form-content; gebruik tekst X." |
| "Schrijf een Pinia-store voor user state." | "De auth-store bestaat al (`src/stores/auth.ts`). Voeg er actie `setLabel(label)` aan toe die `currentLabel` zet." |

### 2.2 Verwijs expliciet naar de bestaande baseline-API

Geef component-namen en prop-namen, niet visuele beschrijvingen:

> "Een melding boven de tabel met `tone='danger'`, eyebrow 'Blokkerend',
> title '...', en een lijst met `:items='blockers'`. Sluit-X
> automatisch via `dismissable`."

In plaats van "een rode kaart met een lijstje en een x".

### 2.3 Gebruik de juiste namen voor data en rollen

| Oude / informele term | Juiste codebase-term |
| --- | --- |
| "Klant" (gebruiker) | `customer-user` of `customer-admin` of `customer-signer` |
| "Manager" | `team-manager` |
| "Beheerder", "HR" | `hr-admin` |
| "Eigenaar", "CEO" | `owner` (Mark Lander) |
| `src/fixtures/` | `src/mock/` |
| `src/scenes/` of `src/pages/` | `src/views/{app|portal|platform-admin|login}/` |

Het cheat-login + roles & rights-laag verwacht deze namen — afwijken
breekt navigatie en sidebars.

### 2.4 Beschrijf state-mutaties als Pinia-acties

> "Voeg in store `smartForm` (`src/stores/smart-form.ts`) een actie
> `confirmField(fieldId: string)` toe die `origins[fieldId]` op
> `'confirmed'` zet en de field uit `openItems` verwijdert."

Niet: `reactive({...})`, niet `provide('store', ...)`, niet eigen
event-bussen. Eén Pinia-store per feature met `defineStore`.

### 2.5 Maak een "Niet doen"-sectie per prompt

Lijst expliciet wat de bouwer **niet** moet aanraken:

> **Niet doen:**
> - Geen aparte AppShell maken; gebruik `PortalLayout`.
> - Geen eigen sidebar bouwen; gebruik `PSidebar`.
> - Pinia niet vervangen door `reactive()`.
> - Parry, PStepMessage of de form-componenten niet opnieuw
>   definiëren — hergebruik ze.
> - Geen rolnamen `'admin'`, `'manager'`, of `'klant'` gebruiken.

Dit voorkomt onbedoelde regressies.

### 2.6 Maak afhankelijkheden tussen prompts expliciet

Als een prompt voortbouwt op een eerdere, open dan met een
"Vereist"-blok:

> **Vereist:** prompt 00 (foundation) en prompt 01 (Page 1) zijn
> al uitgevoerd. Hergebruik de Pinia-store `smartForm`, en de
> componenten `OriginChip`, `GapBadge`, `EditableField`,
> `ConfirmAllButton`, `OpenItemsModal` die daarin zijn aangemaakt.

Zo weet de bouwer welke namen hij kan opzoeken én welke prompts
eerst moeten zijn opgeleverd.

### 2.7 Sluit elke prompt af met een "Acceptance check"

3-5 verifieerbare punten waarop de bouwer kan controleren of het
werk klaar is:

> **Acceptance check**
> - [ ] Page rendert binnen `PortalLayout` zonder eigen sidebar.
> - [ ] Origin-chips verschijnen op alle 7 velden.
> - [ ] `<PStepMessage tone='warning'>` met sluit-X bij
>       ontbrekende verplichte velden.
> - [ ] Pinia-actie `confirmField` werkt en updatet
>       `openItems`-counter.
> - [ ] Geen console-errors bij navigeren naar de page.

### 2.8 Vraag altijd om Nederlandse copy

Eindgebruikers zijn Nederlands. Engels in mock-data of UI-copy is
een bug, geen styling-keuze.

---

## 3. Copy/paste-template

Gebruik dit als startpunt voor elke nieuwe prompt:

````markdown
# Prompt NN — <korte titel>

## Project context
<plak hier het hele blok uit §1 van docs/PROMPTING-GUIDE.md>

## Vereist
- Prompt 00 (foundation) is al uitgevoerd.
- <evt. andere voorgaande prompts>

## Doel
<1-2 zinnen waar het scherm/feature voor dient>

## Wat er moet komen
- Route: `/...`
- Layout: `<PortalLayout>` / `<AppLayout>` / `<PlatformAdminLayout>`
- Page-component: `src/views/<scope>/<Naam>Page.vue`
- Nieuwe Pinia-store of actie: ...
- Hergebruikte componenten: PStepMessage, PWizardShell, PFormField, ...

## Gedrag
- Bij A → ...
- Bij B → toon `<PStepMessage tone="warning" ...>`
- Bij C → veld X krijgt `:blocking="true"`

## Niet doen
- Geen eigen sidebar / shell / store-mechanisme.
- Geen rolnamen 'admin' / 'manager' / 'klant'.
- Geen auto-close op meldingen.
- Geen herhaling van Parry / PStepMessage / form-componenten.

## Acceptance check
- [ ] ...
- [ ] ...
- [ ] ...
````

---

## 4. Niet-doen shortlist

Voor het geval je een korte versie van §2.5 wilt hergebruiken:

```text
NIET DOEN:
1. Geen aparte AppShell, sidebar of topbar — gebruik bestaande
   layouts en P*-componenten.
2. Geen alternatieve state (reactive/provide/inject); altijd Pinia.
3. Geen Engelse strings in UI of mock-data.
4. Geen rolnamen 'admin', 'manager', 'klant' — gebruik de 10 nieuwe
   rollen uit roles.ts.
5. Geen eigen meldings-, modal- of formulier-componenten — gebruik
   PStepMessage, PModal/PSlideOver/PConfirmDialog en PFormField c.s.
6. Geen auto-close timers op meldingen.
7. Geen src/fixtures/, src/scenes/, src/pages/ — gebruik src/mock/
   en src/views/.
8. Geen Tailwind arbitrary values (`p-[16px]`); gebruik de scale.
```

---

## 5. Voorbeeld: dezelfde prompt slecht en goed

**Slecht (raakt te veel, raadt API):**

> Bouw een nieuwe Smart Form-app onder `/smart-form`. Maak een
> AppShell met sidebar (240 px) en topbar. Gebruik
> `provide/inject` voor state. Maak een gele waarschuwingsbanner
> bij ontbrekende velden. De gebruiker is een 'klant'.

**Goed (delta + bestaande API):**

> **Vereist:** roles.ts kent `customer-user`, `customer-admin`,
> `customer-signer`. PortalLayout, PStepMessage en
> PFormField bestaan.
>
> **Doel:** Smart Form Page 1 (Algemeen & Tekenaar).
>
> Voeg route `/smart-form/page-1` toe binnen `PortalLayout`. Maak
> page `src/views/portal/SmartFormPage1.vue`. Maak Pinia-store
> `src/stores/smart-form.ts` met `state { origins, openItems }` en
> acties `confirmField(id)`, `editField(id, value)`. Toon bij
> ≥1 ontbrekend verplicht veld
> `<PStepMessage tone="warning" eyebrow="Let op"
> title="Niet alle velden zijn ingevuld" :items="missingFields"
> dismissable @close="dismissHint"/>`. Markeer ontbrekende velden
> met `:blocking="true"` op `<PFormField>`.
>
> **Niet doen:** geen aparte shell, geen rolnaam `'klant'`, geen
> auto-close.
>
> **Acceptance check:**
> - [ ] Route opent binnen PortalLayout sidebar.
> - [ ] PStepMessage toont sluit-X.
> - [ ] Verplichte lege velden pulsen rood.
> - [ ] `confirmField` updatet `openItems` counter.

---

## Changelog

- **v0.1.0** (2026-04-28) — eerste versie, samengevoegd uit de
  conventies van de huidige codebase.
