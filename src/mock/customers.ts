import type { Customer } from '@/types'

export const mockCustomers: Customer[] = [
  { id: 'c-001', name: 'ABC Metaal B.V.', contactPerson: 'Susanna Linker', email: 's.linker@abcmetaal.com', phone: '030-2345678', company: 'maintec', status: 'actief', assignedAM: 'u-am-02', caoName: 'Metaal & Techniek', createdAt: '2025-03-15' },
  // Smart Form-demo organisatie (ABC Metaal). Alleen gebruikt door de
  // Smart Form gather + wizard; verschijnt bewust niet in andere
  // overzichten zodat de demo geïsoleerd blijft.
  { id: 'cust-abc-metaal', name: 'ABC Metaal B.V.', contactPerson: 'Susanna Linker', email: 's.linker@abcmetaal.nl', phone: '040-7894561', company: 'maintec', status: 'actief', assignedAM: 'u-am-02', caoName: 'Metaal & Techniek', createdAt: '2025-09-15' },
  { id: 'c-002', name: 'ABS Boekhorst Almere B.V.', contactPerson: 'Hugo van der Velde', email: 'hugo@boekhorst.nl', phone: '036-5234567', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Bouw & Infra', createdAt: '2025-01-20' },
  { id: 'c-003', name: 'Adapteo B.V.', contactPerson: 'Lizzy van Helmond', email: 'hr.nl@adapteo.com', phone: '020-6789012', company: 'maintec', status: 'inactief', assignedAM: 'u-am-02', createdAt: '2024-11-05' },
  { id: 'c-004', name: 'Damicom B.V.', contactPerson: 'Invoices', email: 'inkoop@damicom.nl', phone: '013-4567890', company: 'tecforce', status: 'actief', assignedAM: 'u-am-04', caoName: 'ICT', createdAt: '2025-02-28' },
  { id: 'c-005', name: 'Audi B.V.', contactPerson: 'Marcel de Rooij', email: 'm.derooij@audi.nl', phone: '030-3456789', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Metaal & Techniek', createdAt: '2024-09-10' },
  { id: 'c-006', name: 'Spermo B.V.', contactPerson: 'Diny Schuitema', email: 'hr@spermo.nl', phone: '0545-234567', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Metaal & Techniek', createdAt: '2025-04-01' },
  { id: 'c-007', name: 'ZTESTyam B.V.', contactPerson: 'Test Contact', email: 'test@ztestyam.nl', phone: '010-1234567', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Metaal & Techniek', createdAt: '2026-04-01' },
  { id: 'c-008', name: 'Saputo Ned. B.V.', contactPerson: 'Martin de Ruud', email: 'hr@saputo.nl', phone: '033-5678901', company: 'tecforce', status: 'actief', assignedAM: 'u-am-03', caoName: 'Voedingsindustrie', createdAt: '2025-06-12' },
  { id: 'c-009', name: 'BMN Infra Telecom B.V.', contactPerson: 'Frank Pietersen', email: 'f.pietersen@bmn.nl', phone: '088-1234567', company: 'tecforce', status: 'actief', assignedAM: 'u-am-03', caoName: 'Telecom', createdAt: '2025-05-18' },
  { id: 'c-010', name: 'Nolian Industrial Chemicals B.V.', contactPerson: 'Richard Baas', email: 'r.baas@nolian.nl', phone: '078-6789012', company: 'maintec', status: 'actief', assignedAM: 'u-am-02', caoName: 'Chemische Industrie', createdAt: '2025-07-22' },
  { id: 'c-011', name: 'Achmea Interne Diensten B.V.', contactPerson: 'Karen Smit', email: 'k.smit@achmea.nl', phone: '055-5793100', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Verzekeringen', createdAt: '2025-08-01' },
  { id: 'c-012', name: 'Arba- en Veiligheidsconsult B.V.', contactPerson: 'Jeroen Willems', email: 'j.willems@arba.nl', phone: '030-2300100', company: 'tecforce', status: 'actief', assignedAM: 'u-am-04', caoName: 'Arbeidsbemiddeling', createdAt: '2025-09-14' },
  { id: 'c-013', name: 'ASME B.V.', contactPerson: 'A.E. Zin Dirgel', email: 'michael.amegas@asme.nl', phone: '020-4567890', company: 'maintec', status: 'actief', assignedAM: 'u-am-01', caoName: 'Engineering', createdAt: '2025-10-03' },
  { id: 'c-014', name: 'Autoschadereparatie Centrum B.V.', contactPerson: 'Tamara Broekhuizen', email: 't.broek@autoschade.nl', phone: '013-5432109', company: 'tecforce', status: 'actief', assignedAM: 'u-am-03', caoName: 'Carrosseriebedrijf', createdAt: '2025-11-20' },
  { id: 'c-015', name: 'Lavérap Service & Onderhoud B.V.', contactPerson: 'Nicole van Dam', email: 'n.vandam@laverap.nl', phone: '076-5678901', company: 'maintec', status: 'actief', assignedAM: 'u-am-02', caoName: 'Schoonmaak & Glazenwassers', createdAt: '2025-12-05' },
  { id: 'c-016', name: 'Leading Installatiemonteur B.V.', contactPerson: 'Pieter Achterberg', email: 'p.achterberg@leading.nl', phone: '040-2345678', company: 'tecforce', status: 'actief', assignedAM: 'u-am-04', caoName: 'Technisch Installatiebedrijf', createdAt: '2026-01-15' },
  { id: 'c-017', name: 'Schadebeheer Carrosserie B.V.', contactPerson: 'Henk Schuitema', email: 'h.schuitema@schadebeheer.nl', phone: '055-3456789', company: 'maintec', status: 'inactief', assignedAM: 'u-am-01', createdAt: '2024-06-01' },
  { id: 'c-018', name: 'Van Gelderen Transport B.V.', contactPerson: 'Rob van Gelderen', email: 'r.vangelderen@vgtransport.nl', phone: '0318-456789', company: 'tecforce', status: 'actief', assignedAM: 'u-am-03', caoName: 'Transport & Logistiek', createdAt: '2026-02-10' },
  { id: 'c-019', name: 'Mourik Infra B.V.', contactPerson: 'Sandra Vermeer', email: 's.vermeer@mourik.nl', phone: '0184-678901', company: 'maintec', status: 'actief', assignedAM: 'u-am-02', caoName: 'Bouw & Infra', createdAt: '2026-03-01' },
  { id: 'c-020', name: 'Strukton Civiel B.V.', contactPerson: 'Tom Verhoeven', email: 't.verhoeven@strukton.nl', phone: '030-2099200', company: 'tecforce', status: 'actief', assignedAM: 'u-am-04', caoName: 'Bouw & Infra', createdAt: '2026-03-20' },
]
