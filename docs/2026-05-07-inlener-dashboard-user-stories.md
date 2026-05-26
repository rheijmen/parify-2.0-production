# Parify 2.0 — Inlener Dashboard

## User stories — v0.6

**Status:** discovery draft, scoped down after v0.5 review and 2026-05-07 alignment with TecqGroep-intern v0.2 (KISS-pass with Rik). **Audience:** Inlener (hiring company). **Scope:** one inlener account per staffing agency. **Out of scope:** AM/uitzendbureau functionality, CW commercial logic, AVP authoring tools, mobile, multi-role switching ("Wissel van rol" was demo-only), klant-side AVP/M-AVP export (W3/W4 closed in v0.6).

---

## 1. Design principles

Baked-in constraints. Every story inherits them; they are not restated per story.

- **Minimal but sufficient.** Parify is a hassle for the inlener. Nothing optional, nothing decorative.
- **Factual language only.** Statuses follow the v1 vocabulary (see §2). No "you are at risk" or warning language anywhere.
- **Need-based, not role-based.** Stories describe what a user needs to do, not which job title does it.
- **Two user profiles only: Beheerder and Gebruiker.** No third profile, no "Klant"-prefix needed since the whole portal is the customer's environment.
- **Self-service.** Inleners can correct factual errors in their own data without going through the AM.
- **Worker-level data: first name + date of birth only.** Privacy-by-default; date of birth is needed because age band drives pay-equity rules.
- **Inlener notifications minimized.** The inlener receives **only transactional system emails** (magic-link, password-reset). All reminder/process events are routed to the AM, who decides per case whether to reach out. Everything else surfaces as in-product statuses and small red badges (count bubbles) on the dashboard. *(Rik 2026-05-06 notification-policy update)*
- **Effortless login.** Magic-link, no passwords.
- **Time-respect.** AVP intake is 15–25 min and intense; M-AVP is 3–5 min and routine. Save & resume is essential on AVP, lightweight on M-AVP.
- **NL primary, i18n-ready.** All UI is Dutch. A small "EN" label sits in the header; clicking it shows a tooltip *"Engels niet beschikbaar"*. Signal to users that English is on the roadmap, and to developers that all strings live in translation files from day one — never hardcoded.
- **Visual restraint.** Maximum two fontweights and three sizes per page. Whitespace separates groups, not borders. Status pills are quiet. One primary action per card.
- **Contract on the moment of signing.** *(new in v0.6)* When an AVP is archived by the staffing agency (because it is outdated, replaced, or no longer relevant), linked M-AVPs remain active until they end on their own. The AVP was valid at the time of signing; archiving does not retroactively alter existing placements. Major changes to a still-active AVP are handled separately via the change/diff flow (US-017–019).

---

## 2. Terminology (Parify v1 → v2 carry-over)

Used in v1, kept consistent in v2. Stories use these Dutch labels rather than English equivalents to avoid drift between conversation and UI.

**User profiles**

- **Beheerder** — Admin
- **Gebruiker** — User

**Object types**

- **AVP** — *Arbeidsvoorwaardenprofiel uitvraag* (company-level, ~1×/year, 15–25 min)
- **M-AVP** — *Medewerker specifieke uitvraag* (per placement, 3–5 min)
- **Componentenwijzer (CW)** — translation of M-AVP into 45 wage components, formally signed off
- **Documenten** — outputs and exports (umbrella term, lives in Dossiercentrum)

**Statuses**

- **Bezig** — work in progress, lives in the Dashboard
- **Getekend** — formally signed by the inlener (CW and other signed items)
- **Gearchiveerd** — no longer active. Linked M-AVPs may still be active (see "Contract on the moment of signing" in §1).
- **Akkoord via bron** — *new in v2* — AVP filled by the AM, with the inlener's approval captured via a verifiable source (email, phone log, etc.), but not formally signed. Required to proceed to the M-AVP.
- **Stilzwijgend akkoord** — *new in v2* — AVP filled by the AM, no active response from the inlener, processed under tacit-approval rules. Visible to the inlener so they can upgrade the status to *Akkoord via bron* (by confirming in writing) or *Getekend* (by formally signing) at any moment.

**Dev-mapping.** The five klant-status-pillen above are the UI-truth. AM-side sees the same pills plus an internal acceptanceMethod attribute (klant-tekening / mail-reply / andere-bron / tm-override) — see 2026-05-06-am-dashboard-user-stories.md §3.1 for the full mapping table.

**Permanent AVP deletion (v0.6 alignment).** The staffing agency's HR-Admin (or Sys-Admin) can permanently delete a Gearchiveerd AVP — see 2026-05-07-tecqgroep-intern-user-stories.md §3.6. From the inlener's perspective the AVP simply disappears from the portal; **no active notification** is sent (consistent with "Inlener notifications minimized"). The AM communicates manually if the inlener needs to know why.

**Navigation (v2)**

- Dashboard
- Arbeidsvoorwaardenprofiel
- Medewerkers
- Dossiercentrum
- Help & Contact
- Gebruikersbeheer

*Document uploaden* is intentionally out of scope for v2: ad-hoc uploads outside an AVP smart-form are not in the inlener's mental model. If demand surfaces, see workshop §5 (W7).

---

## 3. User profiles & permissions

| Capability | Gebruiker | Beheerder |
|---|---|---|
| Provide AVP information (smart-form) | yes | yes |
| Sign AVP | yes | yes |
| Provide M-AVP information (smart-form) | yes | yes |
| Sign M-AVP | yes | yes |
| Delegate signing to a colleague | yes | yes |
| Acknowledge Minor changes | yes | yes |
| View AVPs, M-AVPs, status | yes | yes |
| View Medewerkers overview | yes | yes |
| Use cross-object search | yes | yes |
| Use Help & Contact | yes | yes |
| Invite, remove, or take over a colleague | — | yes |
| Manage company-level settings | — | yes |
| See audit trail | — | workshop |
| Export documents | — | closed in v1 (W3/W4) |

**Why two profiles, not three.** Signing authority and data entry collapse into one role at most inleners. The *take-over* capability lets a Beheerder reassign open work from a colleague who has left or is unavailable.

---

## 4. User stories

### A. Get in — onboarding & access *(US-001 – US-002)*

- **US-001.** As an inlener user, I want to activate my account from an invitation sent by the staffing agency, so that I can start without first calling my AM.
- **US-002.** As an inlener user, I want a short one-time wayfinding tour of the dashboard on first login (Dashboard, Arbeidsvoorwaardenprofiel, Medewerkers, Dossiercentrum, Help & Contact, Gebruikersbeheer), so that I know where to find what.

The three-part Parify introduction lives inside the Start-AVP flow, not on the dashboard.

### B. Provide and sign AVPs and M-AVPs *(US-003 – US-016)*

The core work. AVP intake is the heaviest moment (15–25 min, intense, ~1×/year). M-AVPs are short and routine (3–5 min). The AVP must be verified before its M-AVPs can start.

- **US-003.** As an inlener user, I want to fill the AVP and the M-AVP through pre-filled guided smart-forms, so that I'm not staring at a blank page.
- **US-004.** As an inlener user, I want autosave on every field plus a visible "opgeslagen X seconden geleden" indicator, so that I trust the system to preserve my progress.
- **US-005.** As an inlener user, I want to upload supporting documents (CAO summary, pay scales, role descriptions) as part of the AVP smart-form, so that the staffing agency has everything in one place.
- **US-006.** As an inlener user, I want each AVP to show one factual status — *Bezig*, *Akkoord via bron*, *Stilzwijgend akkoord*, *Getekend*, or *Gearchiveerd* — so that the picture is unambiguous and matches what I see elsewhere in Parify.
- **US-007.** As an inlener user, I want to upgrade an AVP that's in *Stilzwijgend akkoord* or *Akkoord via bron* to *Getekend* by formally signing it from my dashboard, so that I can convert a tacit or informal approval into a formal signature whenever I choose.
- **US-008.** As an inlener user, I want every (M-)AVP I left in *Bezig* to show a clear "Openen"-button on its Dashboard card, with a progress indicator in the form `Opgeslagen: 11-4-2026 | 16:42 | Sectie 3 van 5`, so that I can resume at exactly the field where I stopped.
- **US-009.** As an inlener user, I want my AM to be notified the day after I left an (M-)AVP unfinished, so they can reach out if needed — no automatic reminder email comes from the system to me. I always see the unfinished item in my Dashboard with the "Openen"-button (US-008). *(Rik 2026-05-06 notification-policy update)*
- **US-010.** As an inlener user, I want to be prompted for pay-equity data with a structured pre-filled smart-form, so that the staffing agency can complete the placement without back-and-forth and minimal effort from me.
- **US-011.** As an inlener user, I want to confirm, add, edit or delete the pay-equity questions in the smart-form, so that all supplied information is validated.
- **US-012.** As an inlener user, I want the system to suggest re-use of previously provided pay-equity data when the conditions match (role, age band, CAO version, AVP baseline), so that I don't redo the same work for similar cases.
- **US-013.** As an inlener user, I want a single Dashboard view listing my pending AVPs and M-AVPs, with each item showing "Aan jou toegewezen ter ondertekening door: [naam]" when relevant, so that I understand why the item is on my Dashboard.
- **US-014.** As an inlener user, I want to delegate signing to a colleague when I'm unavailable, so that the workflow doesn't stall.
- **US-015.** As an inlener user, I want to be able to request a document trail to see who signed what and when, so that the history is visible to me.
- **US-016.** As an inlener user, I want to be able to request a TAP (Toelichting Plaatsing Arbeidsvoorwaarden) for a specific worker, so that I can share it with my own organisation when needed. *(The TAP itself is generated by TM/HR-Admin on the staffing-agency side; see AM-doc AM-022.)*

### C. Stay informed — changes, status, wayfinding *(US-017 – US-025)*

- **US-017.** As an inlener user, I want to be notified of Major changes that require re-signing, so that we stay current.
- **US-018.** As an inlener user, I want to acknowledge Minor changes without a full re-sign, so that low-impact updates don't drown my Dashboard.
- **US-019.** As an inlener user, I want a clear before/after diff for every change, so that I see exactly what's changing.
- **US-020.** As an inlener user, I want pending items to surface as small red badges (count bubbles) on relevant nav items, so that I see at a glance where action is needed.
- **US-021.** As an inlener user, I want a Medewerkers overview showing first name, date of birth, M-AVP status (TBD), placement active/inactive, TAP generated Y/N, so that I see the people picture, not just the document picture.
- **US-022.** As an inlener user, I want to filter the Medewerkers overview by start/end date, role, location, and AVP, so that I can find a cohort fast.
- **US-023.** As an inlener user, I want a Help & Contact page combining wayfinding, FAQ, useful links to systems my staffing agency uses outside Parify (payroll, hour registration), and the named contact persons (name and email only), so that I have one place for everything that isn't a smart-form.
- **US-024.** As an inlener user, I want short in-context explainers ("why are we asking this?") on the smart-forms, so that I understand the legal basis without leaving the dashboard.
- **US-025.** As an inlener user, I want a cross-object search across AVPs, M-AVPs, Componentenwijzers, and Documenten — with type filters — so that I can find the right item without navigating through sections.

### D. Manage colleagues *(US-026 – US-030)*

- **US-026.** As a beheerder, I want to create inlener users and beheerders in my company and invite them, so that the right people have access.
- **US-027.** As a beheerder, I want to take over a colleague's open work-in-progress when they're unavailable or have left, so that the workflow doesn't get stuck.
- **US-028.** As an inlener user, I want to log in via a magic link without a password, so that access is effortless and secure.
- **US-029.** As a beheerder, I want to be able to delete an inlener user and transfer that user's role(s) to another (new) user, so that off-boarding is clean.
- **US-030.** As a beheerder, I want to upgrade an inlener user to beheerder, creating an additional beheerder, so that authority can be expanded without admin intervention from the staffing agency.

### E. Per-medewerker documenten doorgeven aan AM *(US-031 – US-035)*

For medewerker-specifieke documenten (contract, beoordelingsrapport, salarisaanpassing, papieren afspraken). **Geen ad-hoc upload-knop in het portaal** — inlener geeft het door aan de AM, die het in Parify zet. AM blijft gatekeeper voor wat in het dossier landt.

- **US-031.** As an inlener user, I want a per-medewerker page that shows AVP / M-AVP / CW / plaatsingsbevestiging statuses, the option to request a TAP (US-016), and the documents related to this medewerker, so that I have one place per person. Older M-AVP versions are hidden by default under a "Toon oudere versies"-toggle (consistent with AM-side, see 2026-05-06-am-dashboard-user-stories.md AM-067).
- **US-032.** As an inlener user, I want a "Document doorgeven aan AM" button on the medewerker page where I can upload a file plus select a type and add a short description, so that the AM knows what's coming.
- **US-033.** As an inlener user, I want the type-selection on the document-doorgeef-flow limited to arbeidsvoorwaarden- en beloning-categorieën (contract / beoordelingsrapport / salarisaanpassing / schriftelijke afspraak / anders met verplichte toelichting), so that the dossier stays clean.
- **US-034.** As an inlener user, I want a clear confirmation after submitting a document ("Doorgestuurd naar je AM, je hoort z.s.m.") without false promises about timing.
- **US-035.** As an inlener user, I want the document to appear in my medewerker-page once the AM has uploaded it in Parify, so that I can verify the action completed and reference it later.

### F. Major-change impact per medewerker *(US-036)* — *new in v0.6*

- **US-036.** As an inlener user, I want — when a Major change is made to my AVP — to see per affected medewerker which components change, so that I understand the impact at the person level instead of only as an aggregate. Mirrors the AM-side impact-delta in 2026-05-06-am-dashboard-user-stories.md AM-106.

---

## 5. Workshop decisions

Items deliberately not committed in v0.6.

- **W1.** Per-location / per-vestiging access for users.
- **W2.** Audit trail visibility on the inlener side. Default position: audit lives on the uitzendbureau side only. Question: do inleners need any audit visibility at all?
- ~~**W3.**~~ **Resolved 2026-05-07** — no PDF/JSON export of AVPs and M-AVPs by the inlener in v1. Consistent with AM-doc AM-099 (download is exclusive to `/app/*`, not klant-portaal). Revisit if real demand for vendor-independent backup surfaces from customers.
- ~~**W4.**~~ **Resolved 2026-05-07** — same as W3.
- **W5.** Re-ratification thresholds. Decided in a separate CCE workshop, but the dashboard must reflect the outcome.
- **W6.** Validate the two new v2 statuses (*Akkoord via bron*, *Stilzwijgend akkoord*) with legal: confirm tacit-approval is defensible and that the upgrade-path to *Getekend* (US-007) carries the right audit semantics.
- **W7.** Ad-hoc document upload from inlener to AM (e.g. as an email-style passthrough). Currently out of scope; revisit if real demand surfaces in the field.

---

## 6. Open design challenges

- **DC1. Re-use of pay-equity data across AVPs and M-AVPs (US-012).** Pay-equity data is condition-dependent: role, age band, CAO version, AVP baseline, and likely more dimensions we haven't enumerated. A naive "copy from previous worker" fails as soon as one condition shifts (e.g. same role, but worker is older → other rules). Tentative direction: store answers as reusable building blocks tagged with the conditions they were valid under. On a new placement, pre-fill only when ALL conditions match; otherwise show "we found similar data from [first name], review and adjust". Needs design pass and legal review.
- ~~**DC2.**~~ **Resolved as principle (2026-05-06).** All system reminders / process events are routed to the AM. The inlener receives ONLY transactional emails (magic-link, password-reset). The AM decides per case whether to send a manual reminder to the inlener. In-product status badges keep the inlener informed inside the dashboard.
- **DC3. AVP intake interruption-resilience.** Duration is not the issue — 15–25 min once a year is acceptable. The real risk is that the intake gets interrupted and then never resumed. Pattern, in three layers:
  1. **Autosave per field**, with a visible "opgeslagen X seconden geleden" indicator for trust.
  2. **Re-entry continuity.** The Dashboard card shows status *Bezig* with a clear "Openen"-button and a progress indicator in the form `Opgeslagen: 11-4-2026 | 16:42 | Sectie 3 van 5`. One click resumes at the exact field.
  3. **AM-notification at T+1 day (no inlener email).** The AM is notified that an inlener has not returned to an unfinished (M-)AVP, and decides whether to call, send a manual reminder, or wait. No automatic email goes to the inlener. *(Rik 2026-05-06 notification-policy update)*

---

## 7. Changelog v0.5 → v0.6

- **§1** added new principle *"Contract on the moment of signing"* — alignment with TecqGroep-intern v0.2 §2.2 (M-AVPs remain active when their parent AVP is archived; major changes handled separately via DIFF engine).
- **§2** added *Permanent AVP deletion (v0.6 alignment)* note — staffing agency can permanently delete a Gearchiveerd AVP; klant sees no active notification (KISS, consistent with notifications-minimized principle).
- **§3 capabilities matrix** updated — *Export documents* row now reads "closed in v1 (W3/W4)" instead of "workshop".
- **§4 D-block** typo fix — v0.5 had two US-029 entries; renumbered to US-029 (delete) + US-030 (upgrade).
- **§4 E-block** renumbered — US-030..US-034 → US-031..US-035.
- **§4 F-block (new)** — US-036 *Major-change impact per medewerker* (mirrors AM-doc AM-106).
- **§5 W3 + W4 closed** — no klant-side AVP/M-AVP export in v1.
- **§6 DC2 closed** (already resolved in v0.5; explicitly struck through in v0.6).
- Minor copy fixes: typos (`hostory`, `confirma`, `inlever`).

---

*Draft v0.6 — Rik Heijmen + Claude, 2026-05-07.*
