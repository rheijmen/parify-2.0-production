import type { CheatScenario } from '@/types'

/**
 * Demo-scenarios voor de cheat-login.
 * Rolnamen volgen Roles & Rights v0.2.0.
 */
export const mockScenarios: CheatScenario[] = [
  // Accountmanager
  { id: 'am-dashboard', role: 'am', label: 'AVP Smart Form - Namens-klant-route', description: 'Start op het AM-dashboard met 12 klanten en openstaande acties. Klik op [+ Nieuwe AVP] om de namens-klant Smart Form te starten.', route: '/app/dashboard', icon: 'LayoutDashboard' },
  { id: 'am-klantbeheer', role: 'am', label: 'AM - Klantbeheer', description: 'Overzicht van alle klanten met zoek- en filtermogelijkheden', route: '/app/klantbeheer', icon: 'Users' },
  { id: 'am-avp-list', role: 'am', label: 'AM - AVP Overzicht', description: 'Lijst van alle AVP uitvragen met diverse statussen', route: '/app/avp-uitvraag', icon: 'FileText' },
  { id: 'am-avp-wizard-1', role: 'am', label: 'AM - AVP Wizard (Stap 1)', description: 'Start een nieuwe AVP uitvraag: klantgegevens & CAO selectie', route: '/app/avp-uitvraag/avp-001/wizard', queryParams: { step: '0' }, icon: 'Wand2' },
  { id: 'am-avp-wizard-3', role: 'am', label: 'AM - AVP Wizard (Stap 3)', description: 'AVP halverwege: componentenbepaling op basis van uitvraag', route: '/app/avp-uitvraag/avp-001/wizard', queryParams: { step: '2' }, icon: 'Wand2' },
  { id: 'am-mavp-list', role: 'am', label: 'AM - M-AVP Overzicht', description: 'Medewerker-specifieke uitvragen met plaatsingen', route: '/app/mavp-uitvraag', icon: 'UserCheck' },
  { id: 'am-mavp-wizard', role: 'am', label: 'AM - M-AVP Wizard', description: 'Nieuwe M-AVP aanmaken voor een medewerker', route: '/app/mavp-uitvraag/mavp-017/wizard', queryParams: { step: '0' }, icon: 'Wand2' },
  { id: 'am-componentenwijzer', role: 'am', label: 'AM - Componentenwijzer', description: 'Alle 45 salariscomponenten doorzoeken en bekijken', route: '/app/componentenwijzer', icon: 'Calculator' },
  { id: 'am-getekend', role: 'am', label: 'AM - Getekende documenten', description: 'Overzicht van alle ondertekende AVPs en M-AVPs', route: '/app/getekend', icon: 'FileSignature' },
  { id: 'am-documenten', role: 'am', label: 'AM - Documenten', description: 'Documentbeheer per klant', route: '/app/documenten', icon: 'FolderOpen' },
  // Assistent-route shortcuts (zie spec
  // docs/2026-05-03-am-assistent-route-design.md).
  // De page-componenten detecteren het /app/avp-assistent-prefix en
  // schakelen flowMode='assistent' automatisch in.
  { id: 'am-assistent-gather', role: 'am', label: 'AM - Assistent (Gather)', description: 'Start de assistent-route — AM vult AVP namens ABC Metaal in vanaf de upload-fase', route: '/app/avp-assistent/gather', icon: 'Wand2' },
  { id: 'am-assistent-form', role: 'am', label: 'AM - Assistent (Smart Form)', description: 'Spring midden in de assistent-Smart-Form (stap 1) met de banner zichtbaar', route: '/app/avp-assistent/p1', icon: 'Wand2' },
  { id: 'am-assistent-finish', role: 'am', label: 'AM - Assistent (Tekenkeuze)', description: 'Ga direct naar het rapport met de drie tekenkeuze-cards (klant tekent / akkoord via bron / ter kennisgeving)', route: '/app/avp-assistent/report', icon: 'FileSignature' },

  // ─── Demo - Lifecycle Springboards (TecqGroep praatstuk) ─────────
  // Klant- en medewerker-springboard met fase-aware demo-content.
  // De medewerker-pagina rendert volledig anders per fase × sub-status
  // (zie src/lib/medewerker-lifecycle.ts en src/mock/medewerker-karim.ts).
  // Acties die nog niet geïmplementeerd zijn vallen terug op een
  // demo-toast met uitleg van wat er zou moeten gebeuren.
  { id: 'am-klant-springboard', role: 'am', label: 'AM - ABC Metaal Springboard', description: 'Klant-detailpagina met portfolio-overzicht, AVP-status en de 5 medewerkers waaronder Karim', route: '/app/klanten/abc-metaal', icon: 'Building2' },
  { id: 'am-karim-fase0-klantbreed', role: 'am', label: 'AM - Karim Fase 0 (Klantbreed)', description: 'AVP-basis vastgesteld op klantniveau; nog geen M-AVP voor Karim', route: '/app/medewerkers/karim', queryParams: { fase: '0', sub: 'klantbreed' }, icon: 'FileText' },
  { id: 'am-karim-fase0-basis', role: 'am', label: 'AM - Karim Fase 0 (Basis voor M-AVP)', description: 'AVP klaar om naar M-AVP te vertalen voor Karim', route: '/app/medewerkers/karim', queryParams: { fase: '0', sub: 'basis-voor-mavp' }, icon: 'FileText' },
  { id: 'am-karim-fase1-mavp', role: 'am', label: 'AM - Karim Fase 1 (M-AVP getekend)', description: 'M-AVP getekend door tekenbevoegde van ABC Metaal', route: '/app/medewerkers/karim', queryParams: { fase: '1', sub: 'mavp-getekend' }, icon: 'FileSignature' },
  { id: 'am-karim-fase1-cw', role: 'am', label: 'AM - Karim Fase 1 (CW gereed)', description: 'Componentenwijzer gegenereerd; klaar voor commerciële opvolging', route: '/app/medewerkers/karim', queryParams: { fase: '1', sub: 'cw-gereed' }, icon: 'Calculator' },
  { id: 'am-karim-fase2-bevestiging', role: 'am', label: 'AM - Karim Fase 2 (Bevestiging geüpload)', description: 'Plaatsingsbevestiging als PDF toegevoegd; OCR draait', route: '/app/medewerkers/karim', queryParams: { fase: '2', sub: 'bevestiging-geupload' }, icon: 'Upload' },
  { id: 'am-karim-fase2-startdatum', role: 'am', label: 'AM - Karim Fase 2 (Startdatum herkend)', description: 'Parify heeft de ingangsdatum herkend; plaatsing staat klaar', route: '/app/medewerkers/karim', queryParams: { fase: '2', sub: 'startdatum-herkend' }, icon: 'FileText' },
  { id: 'am-karim-fase3-dossier', role: 'am', label: 'AM - Karim Fase 3 (Actief, dossier vindbaar)', description: 'Karim is geplaatst sinds 1-2-2026; alle stukken zijn vindbaar', route: '/app/medewerkers/karim', queryParams: { fase: '3', sub: 'dossier-vindbaar' }, icon: 'UserCheck' },
  { id: 'am-karim-fase3-tap', role: 'am', label: 'AM - Karim Fase 3 (Actief, TAP beschikbaar)', description: 'Karim actief; TAP gegenereerd of op verzoek opvraagbaar', route: '/app/medewerkers/karim', queryParams: { fase: '3', sub: 'tap-beschikbaar' }, icon: 'UserCheck' },
  { id: 'am-karim-fase4-uitdienst', role: 'am', label: 'AM - Karim Fase 4 (Uitdienst extern)', description: 'Uitdienstmelding verwerkt in extern HR; plaatsing nog actief in Parify', route: '/app/medewerkers/karim', queryParams: { fase: '4', sub: 'uitdienst-extern' }, icon: 'UserCheck' },
  { id: 'am-karim-fase4-uit', role: 'am', label: 'AM - Karim Fase 4 (Plaatsing afgesloten)', description: 'Plaatsing uitgezet in Parify; dossier beschikbaar voor naslag', route: '/app/medewerkers/karim', queryParams: { fase: '4', sub: 'plaatsing-uit' }, icon: 'UserCheck' },

  // Teammanager
  { id: 'tm-dashboard', role: 'team-manager', label: 'Teammanager - Team overzicht', description: 'Dashboard met team KPIs, opvolgingsmonitor en statusverdeling', route: '/app/dashboard', icon: 'LayoutDashboard' },
  { id: 'tm-overrides', role: 'team-manager', label: 'Teammanager - Override-goedkeuringen', description: 'Beoordeel "namens klant"-aanvragen van AMs', route: '/app/override-approvals', icon: 'ShieldCheck' },
  { id: 'tm-verzekeringen', role: 'team-manager', label: 'Teammanager - Verzekeringsmonitor', description: 'Welke verzekeringen zijn opgenomen in actieve AVPs', route: '/app/verzekeringen', icon: 'Shield' },

  // Owner / Directie
  { id: 'owner-dashboard', role: 'owner', label: 'Eigenaar - Holding-overzicht', description: 'Volledig systeemoverzicht over Maintec en Tecforce', route: '/app/dashboard', icon: 'LayoutDashboard' },
  { id: 'dir-dashboard', role: 'director', label: 'Directie - Strategisch overzicht', description: 'Read-only dashboard met compliance KPIs en trends per label', route: '/app/dashboard', icon: 'BarChart3' },

  // HR Admin (Beheerder)
  { id: 'hr-dashboard', role: 'hr-admin', label: 'Beheerder - Dashboard', description: 'Holding-overzicht met openstaande HR-acties', route: '/app/dashboard', icon: 'LayoutDashboard' },
  { id: 'hr-users', role: 'hr-admin', label: 'Beheerder - Gebruikersbeheer', description: 'TecqGroep-gebruikers aanmaken, wijzigen en off-boarden', route: '/app/gebruikersbeheer', icon: 'Settings' },
  { id: 'hr-audit', role: 'hr-admin', label: 'Beheerder - Audit trail', description: 'Volledige audit log met alle dossier- en HR-acties', route: '/app/audit-trail', icon: 'ScrollText' },
  { id: 'hr-settings', role: 'hr-admin', label: 'Beheerder - Instellingen', description: 'Base values, mappings en systeemconfiguratie', route: '/app/instellingen', icon: 'SlidersHorizontal' },

  // Klant — drie sub-rollen
  { id: 'cu-smart-form', role: 'customer-user', userId: 'u-cu-abc-01', label: 'AVP Smart Form - Klant-vult-zelf-in-route', description: 'Coöperatieve AVP-flow voor ABC Metaal: eerst documenten verzamelen & analyseren, daarna 16 stappen', route: '/portal/smart-form/gather', icon: 'Wand2' },
  { id: 'cu-dashboard-concept', role: 'customer-user', label: 'Status: Klaar voor beoordeling (AM)', description: 'Klant Dashboard demo: AVP getekend', route: '/portal/dashboard?demo=concept', icon: 'LayoutDashboard' },
  { id: 'cu-dashboard-pending', role: 'customer-user', label: 'Klant - Dashboard (Wacht op verzending)', description: 'Klant Dashboard demo: AVP concept klaar, wacht op ondertekening', route: '/portal/dashboard?demo=pending-send', icon: 'LayoutDashboard' },
  { id: 'cu-dashboard-signed', role: 'customer-user', label: 'Klant - Dashboard (Getekend)', description: 'Klant Dashboard demo: AVP getekend en gearchiveerd', route: '/portal/dashboard?demo=signed', icon: 'LayoutDashboard' },
  { id: 'cu-dashboard', role: 'customer-user', label: 'Klant - Dashboard', description: 'Actiepaneel, meldingen en AM contact', route: '/portal/dashboard', icon: 'LayoutDashboard' },
  { id: 'cu-avp', role: 'customer-user', label: 'Klant - Arbeidsvoorwaardenprofiel', description: 'Laatste geldende AVP + archief', route: '/portal/avp', icon: 'FileText' },
  { id: 'cu-medewerkers', role: 'customer-user', label: 'Klant - Medewerkers', description: 'Medewerkertabel met dossier slide-over', route: '/portal/medewerkers', icon: 'Users' },
  { id: 'cu-dossiercentrum', role: 'customer-user', label: 'Klant - Dossiercentrum', description: 'Alle documenten met koppelingen', route: '/portal/dossiercentrum', icon: 'FolderOpen' },
  { id: 'ca-contactpersonen', role: 'customer-admin', label: 'Klantcontactpersoon - Contactpersonen', description: 'Beheer eigen organisatie en gebruikers', route: '/portal/contactpersonen', icon: 'Settings' },
  { id: 'cs-tekenen', role: 'customer-signer', label: 'Klant-tekenbevoegd - Ondertekenen', description: 'Openstaande AVP en M-AVP ter ondertekening', route: '/portal/avp', icon: 'FileSignature' },
  { id: 'cs-smart-form-inbox', role: 'customer-signer', userId: 'u-cs-abc-01', label: 'Klant-tekenbevoegd - Smart Form inbox', description: 'AVP v1.0 ter ondertekening na Smart Form-flow', route: '/portal/inbox', icon: 'FileSignature' },

  // Platform
  { id: 'pa-tenants', role: 'platform-admin', label: 'Platform - Tenants', description: 'Beheer van tenants en hun labels', route: '/platform-admin/tenants', icon: 'Building2' },
  { id: 'pa-config', role: 'platform-admin', label: 'Platform - Configuratie', description: 'Globale systeeminstellingen en feature flags', route: '/platform-admin/configuratie', icon: 'Server' },
  { id: 'pa-users', role: 'platform-admin', label: 'Platform - Gebruikers', description: 'Cross-tenant gebruikersbeheer', route: '/platform-admin/users', icon: 'UsersRound' },
  { id: 'sa-config', role: 'system-admin', label: 'System - Configuratie', description: 'Base values, integraties en emergency overrides', route: '/platform-admin/configuratie', icon: 'Server' },
]
