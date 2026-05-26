# Klant Portal user stories — parking lot

**Doel:** input verzamelen voor de Klant Portal user stories iteratie. Niet samengevoegd in AM-dashboard user stories.
**Bron:** Mark-input 2026-05-07 (`2026-05-07-mark-input-tiles-and-uploads.md`).
**Status:** te behandelen in **Workshop W14** (Klant Portal user stories).

---

## KP-PARKED-01 — Upload + AI-analyse, controle bij klant

**Voorstel Mark (2026-05-07):**
> *Als* klant (inlener-contact)
> *wil ik* in de klant-portal medewerker-omgeving documenten kunnen uploaden (bijv. beoordelingsgesprekverslag, schriftelijke afspraak),
> *zodat* belangrijke datumgevoelige momenten in die documenten worden meegenomen in de notificaties — onder mijn eigen controle.

**Mechaniek:** identiek aan AM-088a, maar de **bevestiging van het door AI gedetecteerde moment ligt bij de klant**. Klant kan moment bevestigen, aanpassen of handmatig toevoegen. Bevestigde momenten landen in de Notification Engine en routeren via de policy (NEW-10) naar de AM voor handelingsmeldingen.

**Policy-conflict te beslechten:**
De huidige AM-dashboard v0.2 §3.4 beslist expliciet *"géén ad-hoc upload-knop in klant-portal"* — alle medewerker-documenten gaan via de "Document doorgeven aan AM"-flow waarin de AM gatekeeper is. Mark's voorstel zet die policy gedeeltelijk om: een eigen klant-upload met AI-detectie en klant-bevestiging.

**Te beslissen in Workshop W14:**
1. Komt er een directe klant-upload-knop in de medewerker-omgeving, of blijft de §3.4 doorstuur-flow leidend en wordt de klant-bevestiging-stap toegevoegd binnen die doorstuur-flow?
2. Welk subset van documenttypen mag de klant zelf uploaden vs. welke blijven via de AM-gatekeeper?
3. Hoe verhoudt klant-bevestigde momenten zich tot AM-zicht (audit-trail, notificaties)? Krijgt de AM zicht op door de klant bevestigde momenten?
4. Wat met security & dossier-discipline (oorspronkelijke reden voor §3.4 uitsluiting)?

---

## KP-PARKED-02 — Geen plaatsings- of opdrachtbevestiging in klant-portal

**Voorstel Mark (2026-05-07):**
> *Als* productverantwoordelijke
> *wil ik* dat de klant-portal géén plaatsingsbevestiging en géén opdrachtbevestiging toont,
> *zodat* Parify zich qua scope onderscheidt van traditionele inleners-/orderportals en niet daarmee verward wordt.

**Implicatie voor design:**
- Geen sectie / route / widget voor plaatsingen of opdrachten in de Klant Portal navigatie.
- Toevoegen aan scope-uitsluitingen-lijst van de Klant Portal.
- AM-zijde blijft plaatsingen en opdrachten wél tonen (intern AM-werkgebied).

**Te beslissen in Workshop W14:**
1. Hoe communiceren we de afwezigheid van plaatsingsoverzicht naar klanten die dit gewend zijn van andere portals?
2. Bestaat er wél behoefte aan een "lopende dossiers"-overzicht in de klant-portal (zonder de term "plaatsing" of "opdracht")?
