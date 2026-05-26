# Klant Portaal Redesign — Design Spec

> **Versie:** 1.0  
> **Datum:** 2026-04-09  
> **Auteur:** Rik Heijmen + Claude  
> **Scope:** Klant-facing portaal binnen Parify 2.0  
> **Buiten scope:** Smart Document Engine (aparte spec), Smart Form SUGB-stappen, SuperAdmin business rules

---

## Context

Het huidige klant-portaal is passief: klanten kunnen AVPs bekijken en tekenen. Dit redesign transformeert het portaal naar een **actief werkscherm** waar klanten (Route A) zelf het AVP-proces mede-bouwen, en waar klanten (Route B) minimale interactie hebben maar dezelfde informatie zien.

Het portaal wordt ook door de AM gebruikt als "klant-dossier view" — de AM kan meekijken en de klant begeleiden (telefoon, face-to-face) zonder dat de interface verschilt.

### Twee klantmodi

- **Route A (coöperatief):** Klant logt in, uploadt documenten, doorloopt Smart Form, bevestigt/wijzigt antwoorden, ondertekent. AM kan hierbij begeleiden maar functionaliteit is identiek.
- **Route B (niet-coöperatief):** AM doet alles namens klant. Klant krijgt hooguit een tekenverzoek in Parify, of minimaal een AVP-eindrapport met AM-notitie dat akkoord buiten Parify is gegeven.
- **Switchen is altijd mogelijk:** de mogelijkheid is er voor beide routes, ongeacht of de klant er gebruik van maakt.

---

## Sidebar Navigatie

Gebruikt de bestaande PSidebar component (inklapbaar, 64px collapsed / 256px expanded). Lucide iconen.

### Sectie: Overzicht
| Item | Icoon | Badge | Route |
|------|-------|-------|-------|
| Dashboard | `LayoutDashboard` | — | `/portal/dashboard` |
| Arbeidsvoorwaardenprofiel | `FileText` | — | `/portal/avp` |
| Medewerkers | `Users` | Aantal openstaande bevestigingen | `/portal/medewerkers` |

### Sectie: Documenten
| Item | Icoon | Route |
|------|-------|-------|
| Dossiercentrum | `FolderOpen` | `/portal/dossiercentrum` |
| Document uploaden | `Upload` | `/portal/upload` |

### Sectie: Beheer (alleen klant-admin rol)
| Item | Icoon | Route |
|------|-------|-------|
| Contactpersonen | `Settings` | `/portal/contactpersonen` |
| Bedrijfsgegevens | `Building2` | `/portal/bedrijfsgegevens` |

### Onderaan (altijd zichtbaar)
| Item | Icoon | Route |
|------|-------|-------|
| Help & Contact | `HelpCircle` | `/portal/help` |

---

## Pagina 1: Dashboard

Het dashboard toont uitsluitend wat de klant moet weten en doen. Geen KPI's, geen statistieken, geen fluff.

### Componenten (van boven naar beneden):

**1. Welkomstbericht**
- "Welkom terug, {contactpersoon}" 
- "{Bedrijfsnaam}" als subtitel

**2. Actiepaneel** (PCard)
- Header: "Uw acties" + PBadge met aantal openstaand (variant: warning)
- Lijst van actie-items, elk als rij met:
  - Urgentie-dot (8px cirkel): danger (rood) = acuut, warning (oranje) = wachtend, info (blauw) = verzoek
  - Titel (font-weight 500): beschrijving van de actie
  - Beschrijving (gray-500, 12px): context en datum
  - "Bekijk" of "Upload" link rechts (primary kleur, font-weight 600)
- Actietypen:
  - M-AVP bevestigen (danger dot)
  - AVP beoordelen (warning dot)
  - Document aanleveren (info dot)

**3. Meldingen** (PCard)
- Header: "Meldingen"
- Zelfde lijstformaat als actiepaneel (uniform visuele taal)
- Twee typen, visueel identiek behalve interactie:

  **Type 1 — Cascade-goedkeuring (actie vereist):**
  - Warning dot
  - Titel + beschrijving
  - Inline: PButton "Alles goedkeuren" (primary, sm) + PButton "Per medewerker bekijken" (secondary, sm)

  **Type 2 — Ter kennisgeving:**
  - Info dot
  - Titel + beschrijving
  - PBadge "Ter info" (variant: info) rechts uitgelijnd

**4. AM Contactkaart** (PCard)
- Avatar (initialen in primary cirkel, 40px)
- Naam (font-weight 600) + "Uw accountmanager"
- PButton "E-mail" (secondary, sm) + PButton "Bellen" (secondary, sm)

---

## Pagina 2: Arbeidsvoorwaardenprofiel

### Laatste geldende AVP (prominent)
- AVP versienummer, CAO naam, status (PBadge)
- Geldig t/m datum
- **Route A:** PButton "Aanpassen" → navigeert naar nieuwe Smart Form
- **Route B:** PButton "Bekijk eindrapport" of tekenverzoek-status

### Archief (uitklapbaar)
- `<details>` element: "Eerdere versies (N)"
- Lijst van vorige AVP versies met versienummer, datum, status

---

## Pagina 3: Medewerkers

### Hoofdview: PDataTable

**Header:**
- Titel: "Medewerkers"
- Subtitle: "Overzicht van alle medewerkers en hun dossiers"  
- Zoekbalk rechts (design system: 280px, uitbreidbaar bij focus)

**Filter tabs** (pill/segmented, design system patroon):
- Alle ({count})
- Actief ({count})
- Te bevestigen ({count})
- Beëindigd ({count})

**Tabelkolommen:**
| Kolom | Inhoud |
|-------|--------|
| Medewerker | Naam (font-weight 500) |
| Functie | Functietitel (gray-500) |
| M-AVP | PBadge met status + versie |
| Laatste activiteit | Relatieve datum (gray-500, 12px) |
| Acties | PButton "Bekijk" (primary/secondary afhankelijk van urgentie) |

**Rij met actie nodig:** highlight achtergrond (warning-light)

**Paginering:** PTablePagination

### Detail: PSlideOver (overlay)

Klik op een rij → PSlideOver schuift rechts open **over** de tabel (overlay met backdrop). De tabel behoudt volle breedte.

SlideOver breedte: 520px

**Header:**
- Naam (16px, font-weight 600)
- Functie + plaatsingsdatum (12px, gray-500)
- "Sluiten" knop rechts (PButton ghost)

**Body secties** (elk met uppercase label, 12px, gray-500, letter-spacing 0.05em):

**Sectie: Persoonsgegevens**
- Definition list (dt: gray-500, dd: gray-900):
  - Naam, Functie, Geboortedatum, Werkervaring (jaren relevant), Plaatsingsdatum

**Sectie: CV**
- Document-rij op gray-50 achtergrond:
  - Bestandsnaam + grootte/datum
  - "Download" link (PButton ghost)

**Sectie: M-AVP**
- Huidige versie: gray-50 achtergrond, versienummer + "Huidig" PBadge (success), getekend datum, bruto uurloon
- "Eerdere versies (N)" als uitklapbaar `<details>` element
- Elke versie: versienummer, datum, uurloon

**Sectie: Plaatsingsbevestiging**
- Document-rij (zelfde stijl als CV)

**Sectie: Persoonlijke documenten**
- Label + PButton "Upload" (primary, sm) rechts
- Lijst van documenten op gray-50 achtergrond:
  - Per document: bestandsnaam, datum, type, "Download" link
  - Gescheiden door 1px gray-100 border

### Visuele regels voor het dossier
- Alle secties gebruiken gray-50 achtergrond voor content
- Geen variatie in borders, outlines of achtergrondkleuren tussen secties
- Geen iconen bij documenten (bestandsnaam is voldoende)
- Consistente spacing: 24px tussen secties

---

## Pagina 4: Dossiercentrum

Overzicht van alle geüploade documenten, gekoppeld aan hun context.

### Layout
- Header: "Dossiercentrum" + link naar "Document uploaden"
- Filter tabs: Actueel / Archief
- PDataTable met kolommen:

| Kolom | Inhoud |
|-------|--------|
| Document | Bestandsnaam (font-weight 500) |
| Type | PBadge (bijv. "CAO", "Salaristabel", "Evaluatie") |
| Gekoppeld aan | Medewerker naam of "Algemeen" |
| Datum | Upload datum |
| Acties | Download |

---

## Pagina 5: Document uploaden

Aparte pagina vanwege de complexe AI-analyse flow. Dit wordt uitgewerkt in **Spec 2: Smart Document Engine**. 

Voor deze spec: de pagina bestaat en is bereikbaar via de sidebar. De inhoud wordt in de volgende spec gedefinieerd.

---

## Pagina 6: Contactpersonen (klant-admin)

Alleen zichtbaar voor klant-admin rol.

### Layout
- Header: "Contactpersonen" + PButton "Contactpersoon toevoegen" (primary)
- PDataTable:

| Kolom | Inhoud |
|-------|--------|
| Naam | Naam (font-weight 500) |
| E-mail | E-mailadres |
| Rol | PBadge: admin / tekenbevoegd / alleen-bekijken |
| Acties | Wijzig / Verwijder |

### Gedragsregels
- **Minimaal 1 contactpersoon verplicht:** systeem blokkeert verwijdering van de laatste
- **Overdrachtsplicht:** bij verwijdering van een contactpersoon met actieve rol → modal: "Draag de rol over aan:" met keuze uit overige contactpersonen
- **Rollen:**
  - **Admin:** kan contactpersonen beheren, bedrijfsgegevens wijzigen
  - **Tekenbevoegd:** kan AVPs en M-AVPs ondertekenen
  - **Alleen-bekijken:** kan alles zien, niets wijzigen of tekenen

### Toevoegen/Wijzigen modal (PModal)
- PFormField: Naam (PInput)
- PFormField: E-mail (PInput)
- PFormField: Rol (PSelect: admin / tekenbevoegd / alleen-bekijken)
- PButton "Opslaan" (primary) + PButton "Annuleren" (secondary)

---

## Pagina 7: Bedrijfsgegevens (klant-admin)

Alleen zichtbaar voor klant-admin rol.

### Layout
- Header: "Bedrijfsgegevens"
- PCard met formuliervelden:
  - Bedrijfsnaam (PInput)
  - Adres (PInput)
  - KvK-nummer (PInput)
  - Factuurgegevens (PTextarea)
  - CAO-informatie (read-only, gekoppeld vanuit AVP)
- PButton "Opslaan" (primary)

---

## Pagina 8: Help & Contact

### Layout
- Header: "Help & Contact"

**Sectie: Contact AM** (bovenaan, PCard)
- Zelfde contactkaart als dashboard

**Sectie: Veelgestelde vragen**
- Uitklapbare items (PDetailSection, collapsible):
  - "Wat is een arbeidsvoorwaardenprofiel (AVP)?"
  - "Wat is een M-AVP?"
  - "Waarom verandert mijn loon?"
  - "Hoe onderteken ik een AVP?"
  - "Hoe voeg ik een document toe?"
  - "Wat gebeurt er na ondertekening?"

**Sectie: Glossarium**
- Termen-tabel of -lijst:
  - AVP, M-AVP, CAO, Looncomponent, SETU, Componentenwijzer, Plaatsingsbevestiging, Inlenersbeloning

**Sectie: Ondersteuning**
- Formulier: PFormField "Onderwerp" (PInput) + PFormField "Bericht" (PTextarea) + PButton "Verstuur" (primary)

---

## Versioning Notificaties

Twee typen die op het dashboard verschijnen in het meldingen-paneel. Visueel identiek formaat (notificatie-rij met urgentie-dot), verschillend in interactie.

### Type 1: AVP Cascade — Goedkeuring vereist

**Trigger:** Nieuwe AVP-versie (Major of Minor) raakt actieve M-AVPs.

**Inhoud:**
- Warning dot (oranje)
- Titel: "AVP wijziging — Impact op {N} medewerkers"
- Beschrijving: Wat er wijzigt en waarom
- Inline buttons: "Alles goedkeuren" (PButton primary sm) + "Per medewerker bekijken" (PButton secondary sm)

**"Per medewerker bekijken"** navigeert naar een detail-view met impact per medewerker:
- Tabel: Medewerker, Functie, Impact (bijv. "+€0,45/uur")
- Per medewerker: goedkeuren of afwijzen

**"Alles goedkeuren"** → PConfirmDialog → alle M-AVPs bijgewerkt

### Type 2: CAO Mededeling — Ter kennisgeving

**Trigger:** CAO-wijziging die automatisch wordt verwerkt (bijv. loonsverhoging).

**Inhoud:**
- Info dot (blauw)
- Titel: "CAO {naam} — {wijziging} per {datum}"
- Beschrijving: Wat het betekent, dat het automatisch wordt verwerkt, geen actie vereist
- PBadge "Ter info" (variant: info) rechts

---

## Klant-rollen in het portaal

| Rol | Dashboard | AVP | Medewerkers | Documenten | Upload | Beheer |
|-----|-----------|-----|-------------|------------|--------|--------|
| Admin | ✓ | ✓ lezen + tekenen | ✓ lezen + bevestigen | ✓ | ✓ | ✓ |
| Tekenbevoegd | ✓ | ✓ lezen + tekenen | ✓ lezen + bevestigen | ✓ | ✓ | ✗ |
| Alleen-bekijken | ✓ | ✓ lezen | ✓ lezen | ✓ lezen | ✗ | ✗ |

---

## Route-structuur

```
/portal/
  dashboard                → Dashboard
  avp                      → Arbeidsvoorwaardenprofiel overzicht
  avp/:id                  → AVP detail / Smart Form (Route A)
  avp/:id/rapport          → AVP eindrapport (Route B)
  medewerkers              → Medewerkers tabel
  dossiercentrum           → Dossiercentrum
  upload                   → Document uploaden (→ Spec 2)
  contactpersonen          → Contactpersonen beheer (admin)
  bedrijfsgegevens         → Bedrijfsgegevens (admin)
  help                     → Help & Contact
```

---

## Design System Compliance

Alle componenten volgen het bestaande design system (DESIGN-SYSTEM.md):
- **Sidebar:** PSidebar (inklapbaar, Lucide iconen, active=primary bg)
- **Tabel:** PDataTable (gray-50 header, hover states, PTablePagination)
- **Badges:** PBadge (success/warning/danger/info variants)
- **Buttons:** PButton (primary/secondary/ghost/danger, standard/sm)
- **Modals:** PModal, PConfirmDialog
- **SlideOver:** PSlideOver (overlay met backdrop, 520px)
- **Formulieren:** PFormField, PInput, PSelect, PTextarea
- **Detail secties:** Uppercase labels (12px, gray-500, 0.05em tracking)
- **Kleuren:** Uitsluitend design tokens. Geen custom kleuren.
- **Iconen:** Lucide icons. Geen emoji's.
- **Typografie:** Inter font, design system sizes/weights.

---

## Verificatie

Na implementatie:
1. Cheat login → klant rol → dashboard toont actiepaneel + meldingen + AM contact
2. Navigatie: alle sidebar-items bereikbaar
3. Medewerkers tabel → klik op rij → SlideOver opent als overlay
4. SlideOver toont persoonsgegevens, CV, M-AVP versies, documenten
5. AVP pagina: laatste versie prominent, archief uitklapbaar
6. Contactpersonen: CRUD werkt, overdrachtsmodal bij verwijdering, blokkade bij laatste
7. Cascade-notificatie: "Alles goedkeuren" + "Per medewerker" buttons functioneel
8. Alle componenten volgen design system (geen afwijkende kleuren/stijlen)
