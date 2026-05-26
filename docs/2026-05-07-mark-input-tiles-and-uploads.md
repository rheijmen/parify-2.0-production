# Mark-input 2026-05-07 — tegels, uploads + AI-analyse, proactieve notificaties

**Bron:** mondelinge feedback Mark, 2026-05-07
**Status:** verwerkt in `2026-05-06-am-dashboard-user-stories.md` v0.3 (deltas NEW-11 t/m NEW-13). Klant-portal-deel geparkeerd in `2026-05-07-klant-portal-parking-lot.md`.
**Eigenaar:** Rik

---

## 1. Tegelformaat in procesweergave (design-feedback)

**Observatie Mark:** de tegels in de procesweergave op de huidige interfaces (AM-dashboard + klant-portal) zijn te groot. Daardoor valt te veel screen real estate weg en krijgt het procesoverzicht een onevenredig zware visuele nadruk.

**Actie:**
- Tegelformaat verkleinen in beide dashboards (AM + klant-portal).
- Voorstel: max ~25–30% van vertical viewport voor de procesweergave-tegel-rij, zodat het primaire werkgebied dominant blijft.
- Doorvoeren in DESIGN-SYSTEM (§6 Layout) zodra een design-pass is gemaakt — voor nu: ontwerpvariant testen in v0/Vercel preview, ratio verifiëren.

---

## 2. Document-uploads + AI-moment-detectie

Mark wil dat documenten die over een specifieke medewerker gaan (beoordelingsgesprekverslag, schriftelijke afspraak, contractwijziging, etc.) worden geanalyseerd op datumgevoelige momenten en doorvloeien naar de Notification Engine.

### 2.1 AM-zijde (verwerkt in v0.3)
Wanneer een document binnenkomt via de bestaande inlener-medewerker-document-flow (§3.4 — inlener stuurt naar AM, AM is gatekeeper), wordt het document door AI geanalyseerd op relevante momenten. AM krijgt een voorstel ter **bevestiging** of voegt **handmatig** een moment toe. Bevestigde momenten landen in de Notification Engine. Stories: AM-024a, AM-088a (zie §1.5 NEW-11).

### 2.2 Klant-zijde (parking lot — niet in v0.3)
Mark wil daarnaast dat de klant in de klant-portal medewerker-omgeving zélf kan uploaden, dat AI-detectie hetzelfde werkt, maar dat de **bevestiging bij de klant ligt**. Dit is een **policy-conflict** met de huidige §3.4 design-beslissing ("géén ad-hoc upload-knop in klant-portal", AM blijft gatekeeper). Niet bijgesneden in v0.3 — staat geparkeerd in `2026-05-07-klant-portal-parking-lot.md` voor de Klant Portal user stories iteratie. **Workshop W14** (nieuw).

---

## 3. Proactieve notificaties op AVP-/arbeidsvoorwaardenmomenten

Mark vraagt of de AM ruim van tevoren (ordegrootte: **2 maanden vooraf**, default) een notificatie krijgt wanneer een datumgevoelig moment uit het AVP of de arbeidsvoorwaardendocumentatie nadert.

**Verificatie tegen v0.2:** AM-082 dekt reminder-windows en (M-)AVP-niet-geopend, AM-087 dekt aging-check bij AVP > 2 jaar onveranderd, AM-088 dekt CCE/CAO-indexering. **Niet** gedekt: een proactieve, configureerbare leadtime-notificatie op datumgevoelige momenten in (M-)AVP / inhoudelijke documentatie. Toegevoegd als **AM-088a** (zie §1.5 NEW-12).

---

## 4. Klant-portal — geen plaatsings- of opdrachtbevestiging

Mark wil expliciet dat de klant-portal géén plaatsingsbevestiging en géén opdrachtbevestiging toont. Reden: voorkomen dat Parify lijkt op een traditionele inleners-/orderportal — dat is niet de scope.

**Status:** scope-uitsluiting voor de Klant Portal. Niet in AM-dashboard relevant (alleen vermelding ter context). Geparkeerd in `2026-05-07-klant-portal-parking-lot.md`.
