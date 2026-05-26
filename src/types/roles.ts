import type { Component } from 'vue'

/**
 * Parify Roles & Rights v0.2.0
 *
 * Source of truth: docs/ROLES-AND-RIGHTS.md
 *
 * Three tenancy layers:
 *   - Platform (SaaS) — platform-admin, system-admin
 *   - Holding (TecqGroep) — owner, director, hr-admin
 *   - Label (Maintec / Tecforce) — team-manager, am
 *   - Customer-org — customer-admin, customer-user, customer-signer
 */
export type UserRole =
  | 'platform-admin'
  | 'system-admin'
  | 'owner'
  | 'director'
  | 'hr-admin'
  | 'team-manager'
  | 'am'
  | 'customer-admin'
  | 'customer-user'
  | 'customer-signer'

/** Tenancy scope of a user. Holding-rollen werken over labels heen,
 *  label-rollen zijn strikt gescoped op één label, klant-rollen op
 *  één klant-organisatie. */
export type TenantScope = 'platform' | 'holding' | 'label' | 'customer'

export interface SidebarItem {
  label: string
  icon: Component
  route: string
  tooltip?: string
  /**
   * Optionele action naam — als gezet, emit 'item-action' in plaats van
   * navigeren. Gebruikt voor sidebar items die een modal moeten openen.
   */
  action?: string
  /**
   * Tellbadge zoals "3" — komt rechts in beeld bij open sidebar.
   * Visueel neutraal (grijs/wit), bedoeld voor counts.
   */
  badge?: number
  /**
   * Status-badge: een klein groen rondje met een telwaarde dat over
   * het icoon heen wordt gerendered. Wordt zichtbaar zowel in
   * collapsed als open mode, en signaleert "er is iets gestart /
   * actief op deze route" (bv. een AVP in behandeling).
   */
  dotBadge?: number
  /**
   * Sub-items voor nested navigatie (bv. laatst geopende medewerker).
   * Worden alleen getoond als de parent actief is of expanded.
   */
  children?: SidebarSubItem[]
}

export interface SidebarSubItem {
  label: string
  route: string
  /** Optioneel: toon een X-knop om het sub-item te verwijderen */
  dismissable?: boolean
}

export interface SidebarSection {
  title: string
  items: SidebarItem[]
}

export interface RolePermissions {
  // dossier-acties
  canCreateAvp: boolean
  canCreateMavp: boolean
  canSignAvp: boolean
  canTakeOverDossier: boolean
  canRequestOverride: boolean
  canApproveOverride: boolean
  // beheer
  canManageUsers: boolean
  canManageCustomerUsers: boolean
  canViewAllTeams: boolean
  canViewAuditTrail: boolean
  canConfigureSystem: boolean
  canManageTenants: boolean
  // routing
  defaultRoute: string
}

export const roleLabels: Record<UserRole, string> = {
  'platform-admin': 'Platform Admin',
  'system-admin': 'System Admin',
  owner: 'Eigenaar',
  director: 'Directie',
  'hr-admin': 'Beheerder',
  'team-manager': 'Teammanager',
  am: 'Accountmanager',
  'customer-admin': 'Beheerder',
  'customer-user': 'Gebruiker',
  'customer-signer': 'Tekenbevoegd',
}

export const roleDescriptions: Record<UserRole, string> = {
  'platform-admin': 'SaaS-niveau tenant- en systeembeheer',
  'system-admin': 'Base values, integraties, emergency overrides',
  owner: 'Volledig systeemoverzicht over de holding',
  director: 'Strategisch overzicht en rapportages (read-only)',
  'hr-admin': 'Gebruikersbeheer, base values, overrides backstop',
  'team-manager': 'Team-aansturing, override-goedkeuring en take-over',
  am: 'Dagelijkse operatie: AVP/M-AVP aanmaken en beheren',
  'customer-admin': 'Beheert eigen klant-organisatie en gebruikers',
  'customer-user': 'Vult AVP/M-AVP in, kan niet tekenen',
  'customer-signer': 'Heeft tekenbevoegdheid op AVP en M-AVP',
}

/** Tenancy scope per rol — bepaalt welk data-bereik de rol mag zien. */
export const roleScopes: Record<UserRole, TenantScope> = {
  'platform-admin': 'platform',
  'system-admin': 'platform',
  owner: 'holding',
  director: 'holding',
  'hr-admin': 'holding',
  'team-manager': 'label',
  am: 'label',
  'customer-admin': 'customer',
  'customer-user': 'customer',
  'customer-signer': 'customer',
}

export const rolePermissions: Record<UserRole, RolePermissions> = {
  'platform-admin': {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: true,
    canManageCustomerUsers: false,
    canViewAllTeams: true,
    canViewAuditTrail: true,
    canConfigureSystem: true,
    canManageTenants: true,
    defaultRoute: '/platform-admin/tenants',
  },
  'system-admin': {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: true,
    canViewAuditTrail: true,
    canConfigureSystem: true,
    canManageTenants: false,
    defaultRoute: '/platform-admin/configuratie',
  },
  owner: {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: true,
    canViewAuditTrail: true,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/app/dashboard',
  },
  director: {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: true,
    canViewAuditTrail: true,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/app/dashboard',
  },
  'hr-admin': {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    // HR Admin als backstop voor override-goedkeuring
    canApproveOverride: true,
    canManageUsers: true,
    canManageCustomerUsers: false,
    canViewAllTeams: true,
    canViewAuditTrail: true,
    canConfigureSystem: true,
    canManageTenants: false,
    defaultRoute: '/app/dashboard',
  },
  'team-manager': {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: false,
    // Team Manager kan dossier overnemen van AM (single-editor)
    canTakeOverDossier: true,
    canRequestOverride: false,
    canApproveOverride: true,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: false,
    canViewAuditTrail: true,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/app/dashboard',
  },
  am: {
    canCreateAvp: true,
    canCreateMavp: true,
    canSignAvp: false,
    canTakeOverDossier: false,
    // AM vraagt namens-klant override aan
    canRequestOverride: true,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: false,
    canViewAuditTrail: true,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/app/dashboard',
  },
  'customer-admin': {
    canCreateAvp: true,
    canCreateMavp: true,
    canSignAvp: true,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: true,
    canViewAllTeams: false,
    canViewAuditTrail: false,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/portal/dashboard',
  },
  'customer-user': {
    canCreateAvp: true,
    canCreateMavp: true,
    canSignAvp: false,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: false,
    canViewAuditTrail: false,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/portal/dashboard',
  },
  'customer-signer': {
    canCreateAvp: false,
    canCreateMavp: false,
    canSignAvp: true,
    canTakeOverDossier: false,
    canRequestOverride: false,
    canApproveOverride: false,
    canManageUsers: false,
    canManageCustomerUsers: false,
    canViewAllTeams: false,
    canViewAuditTrail: false,
    canConfigureSystem: false,
    canManageTenants: false,
    defaultRoute: '/portal/dashboard',
  },
}

/** Convenience role groups — gebruikt in route-meta en sidebar-checks. */
export const STAFF_ROLES: UserRole[] = [
  'owner',
  'director',
  'hr-admin',
  'team-manager',
  'am',
]

export const CUSTOMER_ROLES: UserRole[] = [
  'customer-admin',
  'customer-user',
  'customer-signer',
]

export const PLATFORM_ROLES: UserRole[] = [
  'platform-admin',
  'system-admin',
]

export const HOLDING_ROLES: UserRole[] = ['owner', 'director', 'hr-admin']
