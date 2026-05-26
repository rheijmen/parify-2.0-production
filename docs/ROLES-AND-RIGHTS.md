# Parify 2.0 — Roles & Rights

**Versie:** 0.2.0
**Status:** Levend document — beschrijft het rol-en-rechtenmodel
voor Parify 2.0 zoals vastgelegd in v0.3 van de spec
([Google Doc](https://docs.google.com/document/d/1oQvDR81rGhTXhYsJ_95I9JCLuSz-2auGRjAq0njihv0/edit)).

Dit document is de target state voor de demo-implementatie. Wat in
de code staat (`src/types/roles.ts`, `src/stores/auth.ts`,
`src/router/index.ts`, `src/mock/*`) moet hiernaartoe.

> **Let op:** v0.1 van dit document beschreef wat er in de code stond.
> v0.2 beschrijft waar we naartoe gaan. Bij conflict: dit document
> wint, code wordt aangepast.

---

## 1. Tenancy-model

Parify draait een 3-laags model:

| Laag | Voorbeelden | Wie zit hier |
|------|-------------|--------------|
| **SaaS / Platform** | Parify zelf | Platform Admin, System Admin |
| **Holding (groep)** | TecqGroep | Owner, Directie, HR Admin |
| **Label (tenant)** | Maintec, Tecforce | Team Manager, Accountmanager + hun klanten |

### Belangrijke principes

- **Platform-rollen leven buiten het tenant-zicht.** Platform Admin
  en System Admin zijn niet beheerbaar vanuit de TecqGroep-UI. Ze
  hebben hun eigen oppervlak (`/platform-admin/*`).
- **Holding-rollen werken over labels heen.** Owner, Directie en
  HR Admin zien Maintec én Tecforce.
- **Label-rollen zijn strikt gescoped.** Team Manager en AM zien
  alleen hun eigen label. Geen cross-label account-eigenaarschap.
- **Een Klant hoort bij precies één label.** Bepaald door welke AM
  de klant bedient.
- **Externe e-mailrouting** (per-AM aliassen, role mailboxes voor
  continuïteit bij personeelswisselingen) is expliciet **buiten
  scope** voor Parify. TecqGroep IT regelt dat.

---

## 2. Rollen — overzicht

| `UserRole` | Label (NL) | Scope | Korte omschrijving |
|---|---|---|---|
| `platform-admin` | Platform Admin | Platform | SaaS-niveau tenant- en systeembeheer |
| `system-admin` | System Admin | Platform | Base values, integraties, emergency overrides |
| `owner` | Eigenaar | Holding | Volledig systeemoverzicht (Mark Lander, CEO TecqGroep) |
| `director` | Directie | Holding | Strategisch overzicht en rapportages (read-only) |
| `hr-admin` | Beheerder | Holding | Gebruikersbeheer, base values, overrides |
| `team-manager` | Teammanager | Label | Team-aansturing, override-goedkeuring, take-over |
| `am` | Accountmanager | Label | Dagelijkse operatie: AVP/M-AVP aanmaken en beheren |
| `customer-admin` | Klantcontactpersoon | Klant-org | Beheert eigen organisatie + alle klant-rechten |
| `customer-user` | Klant-gebruiker | Klant-org | Vult AVP/M-AVP in, kan niet tekenen |
| `customer-signer` | Klant-tekenbevoegd | Klant-org | Heeft tekenbevoegdheid |

> **Naamgeving in code vs. UI.** Code gebruikt Engelse identifiers
> (`hr-admin`, `team-manager`). NL UI labels worden hierboven in de
> tweede kolom getoond. "Beheerder" in de UI = `hr-admin` in code.
> "Manager" in v0.1 = `team-manager` in v0.2.

### Klant heeft drie sub-rollen

Eén klant-organisatie heeft N gebruikers, elk met één van drie
sub-rollen. Dit is een belangrijke verandering t.o.v. v0.1, waar
één klant-organisatie maar één gebruiker had.

- **Customer Admin (Klantcontactpersoon)** — primair contact, kan
  andere Customer Users binnen eigen organisatie aanmaken en
  beheren. Heeft alle Customer User rechten. Kan tekenen als ook
  als Customer Signer gemarkeerd.
- **Customer User** — vult AVP/M-AVP in, uploadt documenten, kan
  tekenverzoek doorzetten naar collega met tekenbevoegdheid. Kan
  zelf niet tekenen tenzij óók Customer Signer.
- **Customer Signer** — heeft tekenbevoegdheid op AVP en M-AVP.
  Eén persoon kan zowel Customer User als Customer Signer zijn.

---

## 3. Rechten-matrix

Tenant-side rollen. Platform-rollen werken boven deze matrix.

| Capability | Owner | Directie | HR Admin | Team Manager | AM | Customer Admin | Customer User | Customer Signer |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Dossier read-only bekijken | All | Holding | Holding | Team | Eigen | Eigen org | Eigen org | Eigen org |
| Customer Users beheren | – | – | – | – | – | Eigen org | – | – |
| AVP aanmaken | RO | RO | Holding | Team | Eigen | Route 1 | Route 1 | – |
| AVP bewerken | RO | RO | Holding | Team (via take-over) | Eigen | Route 1 | Route 1 | – |
| AVP ondertekenen | – | – | – | – | – | Yes | – | Yes |
| M-AVP aanmaken/bewerken | RO | RO | Holding | Team (via take-over) | Eigen | Route 1 | Route 1 | – |
| M-AVP ondertekenen | – | – | – | – | – | Yes | – | Yes |
| Componentenwijzer valideren | RO | RO | Holding | Team | Yes | – | – | – |
| M-AVP versturen naar klant | – | – | Holding | Team | Yes | – | – | – |
| Dossier heropenen / archiveren | – | – | Holding | Team | Eigen | – | – | – |
| Klant toewijzen aan AM | – | – | Eigen label | Eigen team | – | – | – | – |
| TecqGroep gebruikers beheren | – | – | Yes | – | – | – | – | – |
| Plaatsing actief/inactief | – | – | Manual override | Team | Auto via upload | – | – | – |
| Base values bewerken | – | – | Yes | – | – | – | – | – |
| Systeem-override (TecqGroep) | – | – | Yes (logged) | – | – | – | – | – |
| "Namens klant"-override aanvragen | – | – | – | – | Yes | – | – | – |
| "Namens klant"-override goedkeuren | – | – | Yes (backstop) | Yes | – | – | – | – |
| Dashboards bekijken | All | Holding | Holding | Team | Eigen klanten | Eigen org | Eigen org | Eigen org |
| Audit trail bekijken | All | Holding | Holding | Team | Eigen dossiers | – | – | – |

**Lezen van de matrix**

- **Eigen** = eigen toegewezen klanten / eigen dossiers / eigen klant-organisatie.
- **Team** = alle AMs en klanten onder deze Team Manager binnen één label.
- **Label** = één merk (Maintec of Tecforce).
- **Holding** = beide labels samen (Maintec + Tecforce).
- **All** = alles binnen het systeem (Owner-niveau).
- **Take-over** = expliciete, single-editor overdracht (zie §6).
- **Route 1** = volledige meewerk-modus (zie §8).
- **RO** = read-only.
- Hogere lagen zien altijd alles wat lagere lagen zien.

---

## 4. Toegang per URL-ruimte

| URL prefix | Toegestane rollen | Layout |
|---|---|---|
| `/login` | iedereen (publiek) | `LoginLayout` |
| `/platform-admin/*` | `platform-admin`, `system-admin` | `PlatformAdminLayout` |
| `/app/*` | `owner`, `director`, `hr-admin`, `team-manager`, `am` | `AppLayout` |
| `/portal/*` | `customer-admin`, `customer-user`, `customer-signer` | `PortalLayout` |

Specifieke route-bescherming binnen `/app`:

| Route | Extra rol-eis |
|---|---|
| `/app/gebruikersbeheer` | `hr-admin` |
| `/app/verzekeringen` | `team-manager`, `hr-admin`, `director`, `owner` |
| `/app/instellingen` | `hr-admin` |
| `/app/audit-trail` | `hr-admin`, `director`, `owner` |
| `/app/override-approvals` | `team-manager`, `hr-admin` |

> Klant- en intern-medewerker URL-ruimtes zijn fysiek gescheiden —
> een klant kan nooit in `/app/*` belanden, en omgekeerd. De guard
> redirect naar de `defaultRoute` van de huidige rol.

---

## 5. Sidebar-navigatie per rol

### AM / Team Manager / HR Admin / Directie / Owner (`/app`)

**Overzicht**

- Dashboard
- Klantbeheer
- AVP uitvraag
- M-AVP uitvraag
- Getekende AVP / M-AVP's
- Componentenwijzer
- AV documentatie klant
- Help

**Beheer** *(zichtbaarheid afhankelijk van rol)*

- Verzekeringsmonitor — Team Manager, HR Admin, Directie, Owner
- Override-goedkeuringen — Team Manager, HR Admin
- Gebruikersbeheer — HR Admin
- Audit trail — HR Admin, Directie, Owner
- Instellingen �� HR Admin

> Owner en Directie zien dezelfde navigatie als HR Admin maar zonder
> bewerk-rechten. Het verschil zit niet in de items, maar in wat ze
> binnen die items kunnen.

### Klant (`/portal`) — alle drie sub-rollen

**Overzicht**

- Dashboard
- Arbeidsvoorwaardenprofiel
- Medewerkers

**Documenten**

- Dossiercentrum
- Document uploaden

**Organisatie** *(alleen Customer Admin)*

- Contactpersonen — beheer eigen organisatie

**(geen kop)**

- Help & Contact

### Platform Admin / System Admin (`/platform-admin`)

**Platform**

- Tenants — Platform Admin
- Configuratie — Platform Admin, System Admin
- Gebruikers — Platform Admin
- Base values & defaults — System Admin
- Integraties — System Admin

---

## 6. Dossier-overdracht

### 6.1 Tijdelijke editing-overdracht (Team Manager helpt AM)

**Principe.** Geen gelijktijdig bewerken. Eén editor per dossier
op enig moment, expliciete overdracht. De AM behoudt altijd het
recht om editing terug te claimen — er is geen system-imposed
lock-timeout omdat de AM de unilaterale fallback is.

**Flow — Team Manager kant**

In de dossierlijst, twee knoppen per dossier: **Bekijken** en
**Bewerken**.

Klikken op **Bewerken** opent een modal:

> *Je neemt tijdelijk de bewerkrechten over voor dit dossier.
> Accountmanager [Naam] kan alleen meelezen.*
> [Doorgaan] [Annuleren]

Tijdens overdracht toont het dossier een oranje statusbalk:

> *Je bewerkt dit dossier. Accountmanager [Naam] heeft alleen-lezen
> toegang.*
> [Bewerkrechten teruggeven]

**Flow — Accountmanager kant**

Tijdens overdracht ziet de AM dezelfde oranje balk:

> *Dit dossier wordt bewerkt door [Naam Team Manager]. Je hebt
> alleen-lezen toegang.*
> [Bewerkrechten terugnemen]

Klikken op **Terugnemen** opent een modal:

> *Je neemt de bewerkrechten terug. [Naam Team Manager] heeft daarna
> alleen-lezen toegang.*
> [Doorgaan] [Annuleren]

**Zichtbaarheid.** Beide dashboards (AM en Team Manager) tonen dat
het dossier in overdracht-staat is en bij wie.

**Audit.** Elke overdracht en teruggave wordt gelogd met timestamps
en user IDs.

### 6.2 Permanente herverdeling (AM verlaat het bedrijf)

1. HR Admin markeert de AM als off-boarded in Parify.
2. Klanten van de vertrekkende AM gaan automatisch naar de Team
   Manager als orphan-accounts.
3. Team Manager verdeelt deze klanten over andere AMs in eigen team.
4. Cross-team of cross-label herverdeling vereist HR Admin.

Voor Team Manager off-boarding: HR Admin wijst de orphan AMs toe
aan een andere Team Manager.

---

## 7. Actieve vs. gearchiveerde plaatsingen

**Actieve plaatsing** = een plaatsing (M-AVP) waar de medewerker
op dit moment in dienst is.

**Detectie van in-dienst-status**

- Primair: auto-gedetecteerd uit de plaatsingsbevestiging die de
  AM uploadt.
- Fallback: handmatige toggle door HR Admin als de bron-document
  geen heldere datum oplevert.

**Detectie van uit-dienst-status**

- Primair (toekomst): vanuit Tigris/Synergy-integratie.
- Nu: HR Admin markeert plaatsing handmatig als inactief bij
  out-of-band-melding.

**Archief-toegang**

- Gearchiveerde dossiers blijven zichtbaar voor de AM die de klant
  bediende, de Team Manager, en alle rollen daarboven.
- Hogere lagen zien altijd wat lagere lagen zien — geen verborgen
  archieflaag.

---

## 8. Drie klant-meewerkmodi

| Modus | Beschrijving | Tekenpad |
|---|---|---|
| **Volledig meewerken** | Klant vult AVP/M-AVP zelf in, AM faciliteert en valideert | Customer Signer tekent normaal |
| **Gedeeltelijk meewerken** | Klant levert input via e-mail, telefoon, ad-hoc documenten maar tekent niet in het portaal | AM voltooit dossier op basis van aangeleverd bewijs; M-AVP wordt verzonden voor handtekening; klant tekent als bereid |
| **Minimaal meewerken** | Klant kan of wil niet actief meedoen | AM handelt namens klant met gedocumenteerd bewijs; M-AVP wordt **altijd verzonden**, ook als hij niet ondertekend wordt; "namens klant"-override workflow als handtekening uitblijft |

**Kernprincipe.** Parify stuurt op **aantoonbare inspanning**, niet
alleen op getekende M-AVPs. Een handtekening is gewenst maar niet
altijd haalbaar; een verifieerbaar bewijsspoor plus Team Manager-
goedkeuring is de juridische ondergrens.

---

## 9. "Namens klant" — bewijs en override-workflow

### 9.1 Wat "namens klant" betekent

Wanneer AM (of Team Manager tijdens overdracht) namens de klant
handelt:

- De actie wordt gemarkeerd als "namens klant" in dossier en audit log.
- De M-AVP wordt **altijd verzonden** naar de klant, ook als er geen
  handtekening terugkomt. Een "verzonden"-record is het minimale
  juridisch betekenisvolle artefact.
- Communicatie-bewijs bestaat ergens — meestal e-mailcorrespondentie
  in de inbox van de AM.

### 9.2 Documentatie-aanpak (bewust lichtgewicht)

- Parify vereist **niet** dat AMs elke e-mail uploaden. Een
  vindbare e-mailthread in de inbox is acceptabel bewijs; de audit
  trail in Parify verwijst er impliciet naar via timestamps en notities.
- Parify biedt een **Notes-veld** op elk dossier waar de AM
  procescontext kan vastleggen (gesprekken, afspraken, gaten)
  zonder een gestructureerd formulier.
- Voor escalaties is de relevante e-mailgeschiedenis ophaalbaar uit
  de inbox; Parify hoeft die niet te dupliceren.

### 9.3 Override-workflow — blocking by design

Wanneer de klant weigert te tekenen en het dossier toch verder moet,
kan de AM dit niet zelf goedkeuren. Een twee-staps goedkeuring is
verplicht.

**Stap 1 — AM vraagt override aan**

- AM markeert het dossier "Klant tekent niet — verzoek namens klant".
- AM voegt bewijs toe: inhoud Notes-veld, verwijzingen naar
  e-mailthreads, geüploade documenten.
- Verzoek gaat naar de verantwoordelijke Team Manager.

**Stap 2 — Team Manager (of HR Admin) keurt goed**

- Team Manager ontvangt een in-app notificatie **én** een e-mail.
- Team Manager bekijkt het bewijs en keurt goed of af.
- HR Admin kan dezelfde goedkeuring uitvoeren als Team Manager
  niet beschikbaar is (alleen als backstop).
- Tot goedkeuring binnen is, is het dossier **geblokkeerd om verder
  te gaan** zonder handtekening.

**Bij goedkeuring**

- M-AVP krijgt status "Niet ondertekend — doorgang via Teammanager-
  akkoord namens klant".
- Componentenwijzer-generatie gaat door, dossier loopt verder.
- De override-beslissing (wie, wanneer, op welk bewijs) wordt
  permanent vastgelegd in de audit trail.

**Bij afwijzing**

- AM krijgt notificatie en moet meer bewijs verzamelen of escaleren.
- Dossier blijft in "wachten op handtekening" status.

---

## 10. Workflow-rechten (impliciet uit AVP-flow)

Volgt uit de combinatie van rechten en routes:

| Stap | Rol | Plek |
|---|---|---|
| AVP/M-AVP-uitvraag aanmaken | AM | `/app/avp-uitvraag/:id/wizard` |
| Klant ontvangt magic-link + reviewt | Customer Admin / User | `/portal/avp/:id` |
| Klant uploadt documenten | Customer Admin / User | `/portal/upload` |
| Klant ondertekent AVP | Customer Admin / Signer | `/portal/avp/:id` |
| AM monitort opvolging | AM | dashboard + lijstpagina |
| Team Manager neemt evt. over (take-over) | Team Manager | `/app/avp-uitvraag/:id` |
| AM vraagt override aan (klant tekent niet) | AM | dossierdetail |
| Team Manager keurt override goed | Team Manager | `/app/override-approvals` |
| Team Manager bekijkt KPIs op teamniveau | Team Manager | dashboard, Verzekeringsmonitor |
| HR Admin bekijkt audit trail | HR Admin | `/app/audit-trail` |
| Directie bekijkt KPIs op holding-niveau | Directie | dashboard (read-only) |
| Owner ziet alles | Owner | systeembreed |

---

## 11. Default landings-routes

Bij login wordt elke rol op zijn eigen home gezet:

| Rol | Default route |
|---|---|
| Platform Admin | `/platform-admin/tenants` |
| System Admin | `/platform-admin/configuratie` |
| Owner | `/app/dashboard` |
| Directie | `/app/dashboard` |
| HR Admin | `/app/dashboard` |
| Team Manager | `/app/dashboard` |
| Accountmanager | `/app/dashboard` |
| Customer Admin / User / Signer | `/portal/dashboard` |

Wanneer een rol een route probeert te bezoeken die niet voor hem is,
redirect de guard naar deze default. Dit is de centrale "val-back"
van het systeem.

---

## 12. Authenticatie

Parify gebruikt **magic-link authenticatie** voor alle rollen: een
inloglink naar de e-mailinbox van de gebruiker. Dit geldt gelijk
voor TecqGroep-gebruikers en klant-gebruikers.

Geen aparte 2FA-laag op dit moment — de magic link naar een
gecontroleerde mailbox is de authenticatiefactor.

---

## 13. Klanten per Label — afspraken

### 13.1 Mock-data voorbeelden

**Maintec**

| ID | Naam | E-mail-domein | `role` | `company` |
|---|---|---|---|---|
| `u-am-01` | Rik Heijmen | `maintec.nl` | `am` | `maintec` |
| `u-am-02` | Jamie Scheffer | `maintec.nl` | `am` | `maintec` |
| `u-tm-01` | Marieke Jansen | `maintec.nl` | `team-manager` | `maintec` |

**Tecforce**

| ID | Naam | E-mail-domein | `role` | `company` |
|---|---|---|---|---|
| `u-am-03` | Eric Ligter | `tecforce.nl` | `am` | `tecforce` |
| `u-am-04` | Lloyd Ovinge | `tecforce.nl` | `am` | `tecforce` |
| `u-tm-02` | Peter Bakker | `tecforce.nl` | `team-manager` | `tecforce` |

**Holding (TecqGroep)**

| ID | Naam | E-mail-domein | `role` | `tenantScope` |
|---|---|---|---|---|
| `u-owner-01` | Mark Lander (CEO) | `tecqgroep.nl` | `owner` | `holding` |
| `u-dir-01` | Willem de Groot | `tecqgroep.nl` | `director` | `holding` |
| `u-hr-01` | Dennis Kuipers | `tecqgroep.nl` | `hr-admin` | `holding` |

### 13.2 Regels die hieruit volgen

**R1. Een AM hoort bij precies één label.** Maintec heeft eigen AMs
(Rik, Jamie); Tecforce heeft eigen AMs (Eric, Lloyd). Geen AM werkt
voor twee labels. Het e-mail-domein van de AM matcht zijn `company`.

**R2. TecqGroep (holding) heeft geen eigen AMs.** Er is geen AM met
`company: 'tecqgroep'`. AMs leven op label-niveau, niet op holding-
niveau. Dit klopt met het bedrijfsmodel.

**R3. Holding-rollen hebben `tenantScope: 'holding'`, geen
`company`.** Owner, Directie en HR Admin worden niet meer "geparkeerd"
onder een label (zoals in v0.1) maar hebben echte holding-scope. Dit
is een wijziging t.o.v. v0.1.

**R4. Team Managers zijn label-gescoped.** Eén Team Manager per team,
binnen één label. Geen cross-label team-lidmaatschap.

**R5. Een Klant hoort bij precies één label en is toegewezen aan
precies één AM van datzelfde label.** `customer.company ===
assignedAM.company` blijft een harde regel.

**R6. AMs zien alleen hun eigen klanten.** In combinatie met R5: een
AM ziet alleen klanten waar hij/zij op `assignedAM` staat. Team
Manager ziet alle klanten van eigen team. HR Admin / Directie / Owner
zien alle klanten van de holding.

**R7. Klant-organisatie heeft N gebruikers.** Eén klant-organisatie
(bv. A.B.S. Cylinders B.V.) heeft N gebruikers, elk met één van
drie sub-rollen (Customer Admin / User / Signer). Customer Admin
beheert de eigen organisatie. Dit is een wijziging t.o.v. v0.1
waar één klant-organisatie maar één gebruiker had.

**R8. Een Klant kan van AM wisselen binnen het label.** Het
`assignedAM`-veld is per klant aanpasbaar. **Wijziging t.o.v. v0.1:**
elke wisseling wordt vastgelegd in een `AssignmentHistory`-tabel
met previous user, new user, actor, reason, timestamp. Dossier-
acties bewaren een immutable snapshot van de uitvoerende user, dus
"Jan heeft dit op 12 maart aangemaakt" blijft accuraat na een
overdracht.

**R9. Een Team Manager stuurt AMs van eigen label aan.** Cross-label
monitoring is voorbehouden aan Owner / Directie / HR Admin.

**R10. Klant-gebruikers krijgen het label van hun AM mee.** Hun
gebruiker heeft `company: '<label>'`, wat ook de huisstijl en
branding bepaalt die ze in het portaal zien.

**R11. Holding-rollen overstijgen labels.** Owner, Directie en
HR Admin zien Maintec én Tecforce zonder label-switch. Hun queries
filteren op `holdingId`, niet op `labelId`.

---

## 14. Audit & bewijs

**Wat Parify zelf vastlegt**

- Elke create/edit/sign/send/reopen actie: wie, wanneer, op wat.
- Editing-overdracht events (overgenomen, teruggegeven).
- "Namens klant"-markeringen op elke relevante actie.
- Override-aanvraag en goedkeuring events (met bewijs-verwijzingen).
- HR-acties (gebruiker aanmaken, team-toewijzing, off-boarding).
- AssignmentHistory: elke wisseling van `assignedAM`.
- Action snapshots: uitvoerende user op moment van actie (immutable).

**Wat Parify niet dupliceert**

- E-mailcorrespondentie — leeft in de inbox van de AM; ophaalbaar
  bij escalatie.
- Telefoonnotities — door AM in dossier-Notes vastgelegd indien
  relevant.
- Externe e-mailrouting (TecqGroep IT regelt continuïteit bij
  personeelswisselingen).

**Bewaring.** Gearchiveerde dossiers blijven onbeperkt toegankelijk
binnen Parify, onder een GDPR-bewaarbeleid dat nog gedefinieerd
moet worden.

---

## 15. Open punten voor productie

Punten die expliciet gemaakt moeten worden voordat dit naar
productie gaat. Verwijzingen naar de Asana Decision Log subtasks
in DL-0003.

1. **Tenancy-fix: holding-laag als eigen scope.** `tenantScope:
   'holding' | 'label'` introduceren met `holdingId`/`labelId`.
   v0.1 parkeerde holding-gebruikers onder Maintec; dat moet weg.
   *(DL-0003 subtask 3)*

2. **AM-scoping op data-laag, niet store-laag.** Row-level checks
   zodat directe URL-toegang nooit een klant van een collega kan
   benaderen. *(DL-0003 subtask 4)*

3. **AssignmentHistory + action snapshots.** Wisselingen vastleggen
   in een aparte tabel; uitvoerende user immutable opslaan op
   actie-niveau. *(DL-0003 subtask 1)*

4. **Customer multi-user data model.** Klant-organisatie als parent
   met N gebruikers in 3 sub-rollen. *(DL-0003 subtask 6)*

5. **Editing-overdracht implementatie.** Single-editor per dossier,
   acquire/release, AM-reclaim, geen idle-timeout. *(DL-0003 subtask 5)*

6. **Override-workflow als first-class state.** `requested_by`,
   `evidence_refs[]`, `approver_user_id`, `decision`,
   notification-wiring (in-app + email). *(DL-0003 subtask 7)*

7. **Effort-based dashboard metrics.** Verzonden, geopend, gereageerd,
   verlopen, override-aanvragen, goedkeuringen — als first-class data,
   niet afgeleid uit joins. *(DL-0003 subtask 8)*

8. **Rol-naming refactor.** `admin` → `hr-admin`, `owner` toevoegen,
   Platform Admin / System Admin uit tenant-UI verwijderen.
   *(DL-0003 subtask 2)*

9. **GDPR-bewaarbeleid voor archief.** Nog te definiëren.

10. **Tigris/Synergy-integratie.** Voor active/archive-detectie
    en team-/AM-structuur. Toekomst, niet blokkerend voor demo.

---

## 16. Wijzigingsproces

Wanneer je een rol of recht aanpast:

1. **Type** — wijzig `UserRole` of `RolePermissions` in
   `src/types/roles.ts`.
2. **Defaults** — update `roleLabels`, `roleDescriptions`,
   `rolePermissions`, en zo nodig `defaultRoute`.
3. **Sidebar** — pas `sidebarSections` aan in `src/stores/auth.ts`
   (of voeg een nieuwe `case` toe).
4. **Routes** — voeg `meta.roles` toe op de juiste route(s) in
   `src/router/index.ts`.
5. **Mock-data** — geef minimaal één `mockUser` met de nieuwe rol,
   zodat hij zichtbaar is in de cheat-login.
6. **Documenteer hier.** Zonder dit document is roles & rights niet
   meer terug te lezen.

---

## 17. Wijzigingen t.o.v. v0.1

- Customer split in 3 sub-rollen (Customer Admin / User / Signer)
- `admin` hernoemd naar `hr-admin` (holding-scope)
- `manager` hernoemd naar `team-manager` (label-scope, expliciet)
- `owner` toegevoegd (Mark Lander, CEO TecqGroep, holding-niveau)
- `system-admin` toegevoegd (Platform-niveau, naast Platform Admin)
- Holding-rollen krijgen `tenantScope: 'holding'` i.p.v. parkeren
  onder een label
- "Namens klant"-override workflow toegevoegd (blocking, twee-staps)
- Editing take-over flow toegevoegd (single-editor, AM-reclaim)
- AssignmentHistory + action snapshots als architectuur-vereiste
- 2FA vervangen door magic-link auth voor alle rollen
- Externe e-mailrouting expliciet uit scope (TecqGroep IT)
- Effort-based steering toegevoegd aan dashboards
