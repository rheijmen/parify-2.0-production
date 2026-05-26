import type { UserRole } from '@/types'

/**
 * Personen in de Smart Form-demoflow:
 *  - Susanna Linker — Klantcontactpersoon (`customer-admin`),
 *    vult de form in en bevestigt velden.
 *  - Tonnie van Dijk — Tekenbevoegd (`customer-signer`),
 *    ontvangt het rapport en tekent.
 *
 * De rolnamen volgen `roles.ts` v0.2.0.
 */
export interface SmartFormPerson {
  id: string
  name: string
  initials: string
  email: string
  phone?: string
  jobTitle: string
  role: UserRole
}

export const smartFormFiller: SmartFormPerson = {
  id: 'sf-susanna',
  name: 'Susanna Linker',
  initials: 'SL',
  email: 's.linker@abcmetaal.nl',
  phone: '+31 6 12 34 56 78',
  jobTitle: 'HR-manager',
  role: 'customer-admin',
}

export const smartFormSigner: SmartFormPerson = {
  id: 'sf-tonnie',
  name: 'Tonnie van Dijk',
  initials: 'TD',
  email: 't.vandijk@abcmetaal.nl',
  phone: '+31 6 87 65 43 21',
  jobTitle: 'Algemeen Directeur',
  role: 'customer-signer',
}

export const smartFormPersons: SmartFormPerson[] = [
  smartFormFiller,
  smartFormSigner,
]
