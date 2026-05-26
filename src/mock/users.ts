import type { User } from '@/types'

/**
 * Demo Users Database
 * Per spec: docs/2026-05-26-v0-floating-demo-bar.md
 *
 * Organization hierarchy:
 * - Parify (Platform)
 * - TecqGroep Holding (includes Maintec & Tecforce labels)
 * - ABC Metaal B.V. (Customer)
 */
export const mockUsers: User[] = [
  // ═══════════════════════════════════════════════════════════════════
  // PLATFORM: PARIFY
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'u-p-01',
    name: 'Sander Vos',
    initials: 'SV',
    email: 'sander.vos@parify.nl',
    role: 'platform-admin',
    tenantScope: 'platform',
  },
  {
    id: 'u-p-02',
    name: 'Iris Dekker',
    initials: 'ID',
    email: 'iris.dekker@parify.nl',
    role: 'platform-admin',
    tenantScope: 'platform',
  },

  // ═══════════════════════════════════════════════════════════════════
  // HOLDING: TECQGROEP
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'u-tg-director-01',
    name: 'Mark Lander',
    initials: 'ML',
    email: 'mark.lander@tecqgroep.nl',
    role: 'director',
    tenantScope: 'holding',
  },
  {
    id: 'u-tg-hr-01',
    name: 'Dennis Kuipers',
    initials: 'DK',
    email: 'dennis.kuipers@tecqgroep.nl',
    role: 'hr-admin',
    tenantScope: 'holding',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LABEL: MAINTEC
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'u-maintec-tm-01',
    name: 'Marieke de Jong',
    initials: 'MJ',
    email: 'marieke.dejong@tecqgroep.nl',
    role: 'team-manager',
    tenantScope: 'label',
    company: 'maintec',
  },
  {
    id: 'u-maintec-am-01',
    name: 'Sandra Meijer',
    initials: 'SM',
    email: 'sandra.meijer@maintec.nl',
    role: 'am',
    tenantScope: 'label',
    company: 'maintec',
  },

  // ═══════════════════════════════════════════════════════════════════
  // LABEL: TECFORCE
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'u-tecforce-am-01',
    name: 'Rik Heijmen',
    initials: 'RH',
    email: 'rik.heijmen@tecforce.nl',
    role: 'am',
    tenantScope: 'label',
    company: 'tecforce',
  },

  // ═══════════════════════════════════════════════════════════════════
  // CUSTOMER: ABC METAAL B.V.
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 'u-abc-user-01',
    name: 'Susanna Linker',
    initials: 'SL',
    email: 's.linker@abcmetaal.nl',
    role: 'customer-user',
    tenantScope: 'customer',
    customerOrgId: 'c-abc-metaal',
  },
  {
    id: 'u-abc-admin-01',
    name: 'Bart de Vries',
    initials: 'BV',
    email: 'b.devries@abcmetaal.nl',
    role: 'customer-admin',
    tenantScope: 'customer',
    customerOrgId: 'c-abc-metaal',
  },
  {
    id: 'u-abc-signer-01',
    name: 'Tonnie van Dijk',
    initials: 'TV',
    email: 'tonnie@abcmetaal.nl',
    role: 'customer-signer',
    tenantScope: 'customer',
    customerOrgId: 'c-abc-metaal',
  },
]

/**
 * Default demo user for auto-login on page refresh
 * Used when no URL params specify a different user
 */
export const DEFAULT_DEMO_USER = mockUsers.find(u => u.email === 's.linker@abcmetaal.nl')!
