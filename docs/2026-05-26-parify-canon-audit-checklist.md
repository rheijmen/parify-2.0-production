# Parify 2.0 Canon Audit Checklist

**Datum:** 2026-05-26  
**Doel:** herstelkaart om opgebouwde kennis te borgen en gaten zichtbaar te maken.  
**Gebruik:** eerst deze checklist langs, dan pas nieuwe mockups of v0-prompts maken.

## 1. Canonieke Documenten

Gebruik deze volgorde:

1. `docs/2026-05-26-parify-deep-reference-statusmatrix.md`
2. `docs/2026-05-26-inlener-demo-scenarios.md`
3. `docs/2026-05-25-v0-brief-interface-lab.md`
4. `docs/2026-05-26-v0-floating-demo-bar.md`
5. `docs/2026-05-25-parify-interface-lab-handoff.md`
6. `docs/2026-05-11-parify-product-context-handover.md`
7. `docs/ROLES-AND-RIGHTS.md`

De deep reference is de inhoudelijke bron. De scenario-doc is de demo-bron. De v0-brief vertaalt dit naar uitvoering.

## 2. Werkwijze Vanaf Nu

Elke nieuwe beslissing krijgt één label:

- `Rule`: productregel of guardrail
- `State`: mogelijke status
- `Scenario`: demo-toestand
- `Screen`: scherm of modal
- `Visibility`: wie mag wat zien
- `Open decision`: nog niet besloten

Elke beslissing moet in minimaal één canoniek document landen.

## 3. Klant / Inlener Omgeving

| Domein | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Rollen klant-gebruiker / klant-admin | Ja | deep reference, inlener scenarios | Nog checken tegen `ROLES-AND-RIGHTS.md` |
| Tekenbevoegdheid als capability | Ja | deep reference, inlener scenarios | Nog modal/detailflow tekenen |
| Accountmodal | Ja | inlener scenarios, v0 brief, handoff | v0 moet dit expliciet bouwen |
| Gebruikersbeheer | Gedeeltelijk | deep reference, handoff | Detailflow invite/rol/deactiveer nog uitwerken |
| Minimaal 1 klant-admin | Ja | deep reference, scenarios, handoff | Guardrail UI nog visueel specificeren |
| Inbox klant | Ja, nu explicieter | inlener scenarios | Mogelijk nog prioriteit/sortering bepalen |
| Zoekmodal | Gedeeltelijk | inlener scenarios | Visuele modal, keyboardgedrag, empty states nog uitwerken |
| Dossiercentrum | Ja, basis | inlener scenarios, deep reference | Documentmodal-actions per documenttype nog scherp maken |
| Documentmodal | Ja, basis | v0 brief, deep reference, scenarios | Zoom/scroll visueel nog laten ontwerpen |
| Help & Contact | Nee, alleen genoemd | v0 brief/deep reference | Nog apart specificeren |

## 4. AVP

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| AVP is eerste verplichte stap | Ja | deep reference, scenarios | Geen |
| Geen M-AVP zonder definitief/getekend AVP | Ja | deep reference, scenarios | Als guard in dev-brief opnemen |
| Klant ziet alleen getekend/niet getekend | Ja | deep reference | Geen |
| AVP request open | Ja | inlener scenarios | Geen |
| AVP klaar voor Tonnie | Ja | inlener scenarios | Geen |
| Tonnie tekenactie | Ja | inlener scenarios | Rapportmodal nog uitwerken |
| AVP signed / v2.0 actief / v1.0 archief | Ja | inlener scenarios, v0 brief | Geen |
| AVP rapportmodal | Gedeeltelijk | documentmodal-regel | Inhoud/tekenactie nog specificeren |
| Major/minor/patch klantzicht | Ja | deep reference | Klantlabels bij wijziging nog uitbreiden |

## 5. M-AVP

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| M-AVP pas na AVP | Ja | deep reference, scenarios | Geen |
| Klantlabels niet geopend/niet getekend/getekend | Ja | deep reference, scenarios | Geen |
| M-AVP en plaatsing gescheiden | Ja | deep reference, scenarios | v0 scherp instrueren op layout |
| M-AVPs open scenario | Ja | inlener scenarios | Geen |
| Karim M-AVP signed | Ja | inlener scenarios | Geen |
| M-AVP rapportmodal | Gedeeltelijk | scenarios/documentmodal | Inhoud, tekenen, geen download nog visueel maken |
| Profiel/shortcut idee | Ja, conceptueel | deep reference | Nog niet demo-ready |

## 6. Plaatsingen

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Terminologie start/actief/einde plaatsing | Ja | deep reference, scenarios, v0 brief | Geen |
| Geen indienst/uitdienst | Ja | deep reference | Geen |
| Klant ziet geen plaatsingsbevestiging | Ja | deep reference, scenarios | Geen |
| Karim start placement | Ja | inlener scenarios | Geen |
| Karim placement active | Ja | inlener scenarios | Geen |
| Karim end placement | Ja | inlener scenarios | Geen |
| Medewerkerdetail klant | Gedeeltelijk | scenarios/v0 brief | Definitieve layout nog in v0 laten maken |

## 7. Dossiercentrum En Documenten

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Klant ziet AVP/M-AVP/CV/eigen uploads | Ja | deep reference, scenarios | Geen |
| Klant ziet geen CW/TAP/plaatsingsbevestiging | Ja | deep reference, scenarios | Geen |
| Statussen getekend/niet getekend/beschikbaar/in behandeling/gearchiveerd | Ja | scenarios | Geen |
| Dossiercentrum per scenario | Ja | scenarios | Mogelijk nog concrete rows per scenario aanvullen |
| Documentmodal groot/scroll/zoom | Ja, basis | v0 brief, deep reference, scenarios | Visuele uitwerking door v0 |
| Downloadrechten | Gedeeltelijk | deep reference | Later per documenttype en rol exact maken |
| Dossierpakket | Open | deep reference | Definiëren voor HR/admin/audit, niet klant |

## 8. Zoeken

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Role-aware zoeken | Ja | scenarios | Geen |
| Scopes Alles/AVP/M-AVP/Plaatsingen/Documenten | Ja | scenarios | Geen |
| Resultaatcontext met geboortedatum | Ja | scenarios | Geen |
| Geen verboden klantresultaten | Ja | scenarios | Geen |
| Zoekresultaten per scenario | Gedeeltelijk | scenarios | Concrete result rows nog aanvullen |
| Visuele zoekmodal | Nee | genoemd | Apart specificeren |
| Recente zoekopdrachten/keyboard/empty state | Nee | niet vastgelegd | Beslissen of nodig voor eerste v0-run |

## 9. Wijzigingsmachine

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Klantupload -> AM intake -> HR duiding -> AM opvolging | Ja | deep reference, scenarios | Geen |
| AM is case owner/klantcontact | Ja | deep reference | TG AM states nog uitwerken |
| HR-admin arbeidsvoorwaardelijke duiding | Ja | deep reference | TG HR states nog uitwerken |
| TM fiat/override | Ja | deep reference | TG TM states nog uitwerken |
| Major/minor/patch intern-only | Ja | deep reference | Interne UI nog uitwerken |
| Impact-preview | Ja, conceptueel | deep reference | Schermspec nog maken |
| Klant major/minor/patch labels | Gedeeltelijk | deep reference | Klantkennisgeving bij wijziging nog scherper maken |

## 10. Componentenwijzer / Mapping

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| CW ontstaat na definitieve M-AVP | Ja | deep reference | Geen |
| CW intern-only | Ja | deep reference/scenarios | Geen |
| AM/HR mogen openen/exporteren | Ja | deep reference | Interne schermen nog uitwerken |
| Immutable versies | Ja | deep reference | Dev datamodel nodig |
| Niet gevonden items | Ja | deep reference | Interne HR screen verder uitwerken |
| Mapping/SETU/grondslagen complexiteit | Ja, waarschuwing | deep reference | Dev-brief moet domeinmodel vragen |
| CW niet retroactief bij mappingfix | Ja | deep reference | Geen |

## 11. Audit En Bewijs

| Onderdeel | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| Audit niet primaire UI | Ja | deep reference | Geen |
| Audit als bewijs achteraf | Ja | deep reference | Geen |
| Te loggen events | Gedeeltelijk | deep reference | Event names technisch specificeren |
| Dossierpakket | Open | deep reference | Definiëren |
| Download/export audit | Gedeeltelijk | deep reference | Alleen interne rollen uitwerken |

## 12. TecqGroep Views

| View | Vastgelegd? | Waar | Gaten / Actie |
| --- | --- | --- | --- |
| TG AM | Conceptueel | deep reference | Scenario's en schermen nog maken |
| TG HR-admin | Conceptueel | deep reference | Scenario's en schermen nog maken |
| TG TM | Conceptueel | deep reference | Scenario's en schermen nog maken |
| TG Directie | Conceptueel | deep reference | Scenario's en schermen nog maken |

Volgorde na inlener:

1. TG AM states
2. TG HR-admin states
3. TG TM states
4. TG Directie states

## 13. Huidige Hoogste Risico's

1. v0 bouwt pagina's zonder scenario-state.
2. Klant krijgt per ongeluk interne documenten of interne termen te zien.
3. M-AVP en plaatsing worden weer gemengd.
4. Inbox wordt te leeg of juist een auditlog.
5. Dossiercentrum wordt een dashboard in plaats van documentplek.
6. Zoekfunctie wordt alleen filter op Dossiercentrum in plaats van globale vindlaag.
7. Accountmodal/rollen worden vergeten.
8. Documentmodal wordt te klein of als aparte pagina gebouwd.
9. Interne wijzigingsmachine wordt te simpel voorgesteld.
10. Mapping/CW wordt onderschat als dropdown in plaats van domeinmodel.

## 14. Eerstvolgende Herstelacties

1. Klant-inboxcatalogus controleren met Rik.
2. Zoekmodal als aparte korte spec maken.
3. Rapportmodal AVP/M-AVP als aparte korte spec maken.
4. Dossiercentrum concrete rows per scenario aanvullen.
5. Daarna v0 eerste customer scenario-run laten maken.
6. Daarna TG AM scenario's uitschrijven.

