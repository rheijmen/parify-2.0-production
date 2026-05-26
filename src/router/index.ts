import { createRouter, createWebHistory } from 'vue-router'
import { setupGuards } from './guards'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/dev-notes',
      name: 'dev-notes',
      component: () => import('@/views/dev/DevNotesPage.vue'),
    },
    {
      path: '/platform-admin',
      component: () => import('@/layouts/PlatformAdminLayout.vue'),
      meta: { roles: ['platform-admin', 'system-admin'] },
      children: [
        { path: '', redirect: '/platform-admin/tenants' },
        { path: 'tenants', name: 'pa-tenants', component: () => import('@/views/platform-admin/TenantDashboardPage.vue'), meta: { roles: ['platform-admin'] } },
        { path: 'configuratie', name: 'pa-config', component: () => import('@/views/platform-admin/SystemConfigPage.vue') },
        { path: 'users', name: 'pa-users', component: () => import('@/views/platform-admin/GlobalUsersPage.vue'), meta: { roles: ['platform-admin'] } },
      ],
    },
    {
      path: '/app',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { roles: ['owner', 'director', 'hr-admin', 'team-manager', 'am'] },
      children: [
        { path: '', redirect: '/app/dashboard' },
        { path: 'dashboard', name: 'app-dashboard', component: () => import('@/views/app/DashboardPage.vue') },
        { path: 'klantbeheer', name: 'klantbeheer', component: () => import('@/views/app/KlantbeheerPage.vue') },
        // Klant-springboard — alleen ABC Metaal heeft demo-data; andere
        // :id-waarden vallen terug op de toast-fallback in KlantbeheerPage.
        { path: 'klanten/:id', name: 'klant-detail', component: () => import('@/views/app/KlantDetailPage.vue') },
        // Medewerker-springboard — fase-aware via ?fase=N&sub=substatus.
        { path: 'medewerkers/:id', name: 'medewerker-detail', component: () => import('@/views/app/MedewerkerDetailPage.vue') },
        { path: 'avp-uitvraag', name: 'avp-list', component: () => import('@/views/app/AvpUitvraagListPage.vue') },
        { path: 'avp-uitvraag/:id/wizard', name: 'avp-wizard', component: () => import('@/views/app/AvpWizardPage.vue') },
        { path: 'mavp-uitvraag', name: 'mavp-list', component: () => import('@/views/app/MavpUitvraagListPage.vue') },
        { path: 'mavp-uitvraag/:id/wizard', name: 'mavp-wizard', component: () => import('@/views/app/MavpWizardPage.vue') },
        { path: 'componentenwijzer', name: 'componentenwijzer', component: () => import('@/views/app/ComponentenwijzerPage.vue') },
        { path: 'getekend', name: 'getekend', component: () => import('@/views/app/GetekendPage.vue') },
        { path: 'documenten', name: 'documenten', component: () => import('@/views/app/DocumentenPage.vue') },
        { path: 'gebruikersbeheer', name: 'gebruikersbeheer', component: () => import('@/views/app/GebruikersbeheerPage.vue'), meta: { roles: ['hr-admin'] } },
        { path: 'verzekeringen', name: 'verzekeringen', component: () => import('@/views/app/VerzekeringenPage.vue'), meta: { roles: ['team-manager', 'hr-admin', 'director', 'owner'] } },
        { path: 'instellingen', name: 'instellingen', component: () => import('@/views/app/InstellingenPage.vue'), meta: { roles: ['hr-admin'] } },
        { path: 'audit-trail', name: 'audit-trail', component: () => import('@/views/app/AuditTrailPage.vue'), meta: { roles: ['hr-admin', 'director', 'owner'] } },
        { path: 'override-approvals', name: 'override-approvals', component: () => import('@/views/app/OverrideApprovalsPage.vue'), meta: { roles: ['team-manager', 'hr-admin'] } },
        { path: 'help', name: 'app-help', component: () => import('@/views/app/HelpPage.vue') },

        // ── Assistent-route: AM mount van het Smart Form ──────────
        // Hergebruikt exact dezelfde page-components als de
        // customer-side (/portal/smart-form/...). De AssistentBanner
        // in SmartFormPageRouter detecteert flowMode='assistent'
        // automatisch en rendert zichzelf — geen extra wrapping
        // nodig op router-niveau.
        { path: 'avp-assistent', redirect: '/app/avp-assistent/gather' },
        {
          path: 'avp-assistent/gather',
          name: 'app-avp-assistent-gather',
          component: () => import('@/views/portal/SmartFormGatherPage.vue'),
          meta: { roles: ['am'] },
        },
        {
          path: 'avp-assistent/p:pageId(\\d+)',
          name: 'app-avp-assistent-page',
          component: () => import('@/views/portal/SmartFormPageRouter.vue'),
          meta: { roles: ['am'] },
        },
        {
          path: 'avp-assistent/report',
          name: 'app-avp-assistent-report',
          component: () => import('@/views/portal/AvpReportPage.vue'),
          meta: { roles: ['am'] },
        },
      ],
    },
    {
      path: '/portal',
      component: () => import('@/layouts/PortalLayout.vue'),
      meta: { roles: ['customer-admin', 'customer-user', 'customer-signer', 'am'] },
      children: [
        { path: '', redirect: '/portal/inbox' },
        // Inbox — open werk en signalen (geen KPI-tegels)
        { path: 'inbox', name: 'portal-inbox', component: () => import('@/views/portal/PortalInboxPage.vue') },
        // AVP — status + actie
        { path: 'avp', name: 'portal-avp', component: () => import('@/views/portal/AvpPage.vue') },
        // Plaatsingen — aparte lijst
        { path: 'plaatsingen', name: 'portal-plaatsingen', component: () => import('@/views/portal/PlaatsingenPage.vue') },
        // M-AVP — gescheiden van plaatsingen
        { path: 'mavp', name: 'portal-mavp', component: () => import('@/views/portal/MavpPage.vue') },
        // Aanleveren — formulier voor documenten/meldingen
        { path: 'aanleveren', name: 'portal-aanleveren', component: () => import('@/views/portal/AanleverenPage.vue') },
        // Dossiercentrum — klantzichtbare documenten
        { path: 'dossiercentrum', name: 'portal-dossiercentrum', component: () => import('@/views/portal/DossiercentrumPage.vue') },
        // Gebruikersbeheer — admin only
        { path: 'gebruikersbeheer', name: 'portal-gebruikersbeheer', component: () => import('@/views/portal/GebruikersbeheerPage.vue'), meta: { roles: ['customer-admin'] } },
        // Help
        { path: 'help', name: 'portal-help', component: () => import('@/views/portal/HelpPage.vue') },
        // Design System - overzicht van alle UI componenten
        { path: 'design-system', name: 'portal-design-system', component: () => import('@/views/portal/DesignSystemPage.vue') },

        // Medewerker detail — per employee M-AVP + placement context
        { path: 'medewerker/:id', name: 'portal-medewerker-detail', component: () => import('@/views/portal/MedewerkerDetailPage.vue') },

        // ── Smart Form routes (klant-vult-zelf-in) ──
        { path: 'smart-form', redirect: '/portal/smart-form/gather' },
        {
          path: 'smart-form/gather',
          name: 'portal-smart-form-gather',
          component: () => import('@/views/portal/SmartFormGatherPage.vue'),
          meta: { roles: ['customer-admin', 'customer-user', 'am'] },
        },
        {
          path: 'smart-form/p:pageId(\\d+)',
          name: 'portal-smart-form-page',
          component: () => import('@/views/portal/SmartFormPageRouter.vue'),
          meta: { roles: ['customer-admin', 'customer-user', 'am'] },
        },
        {
          path: 'smart-form/report',
          name: 'portal-smart-form-report',
          component: () => import('@/views/portal/AvpReportPage.vue'),
          meta: { roles: ['customer-admin', 'customer-user', 'am'] },
        },

        // ── Signing inbox (voor Tonnie) ──
        {
          path: 'inbox',
          name: 'portal-signer-inbox',
          component: () => import('@/views/portal/SignerInboxPage.vue'),
          meta: { roles: ['customer-admin', 'customer-user', 'customer-signer'] },
        },
        {
          path: 'signer/report',
          name: 'portal-signer-report',
          component: () => import('@/views/portal/SignerReportPage.vue'),
          meta: { roles: ['customer-signer'] },
        },
        {
          path: 'signer/confirmation',
          name: 'portal-signer-confirmation',
          component: () => import('@/views/portal/SignedConfirmationPage.vue'),
          meta: { roles: ['customer-signer'] },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/portal/inbox' },
  ],
})

setupGuards(router)

export default router
