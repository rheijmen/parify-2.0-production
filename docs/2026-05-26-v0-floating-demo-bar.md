# v0 Brief: Floating Demo Control Bar

## Goal

Replace the current demo springboard/login scenario chooser with one floating demo control bar that is available on every demo page.

The actual Parify interface should remain clean. The demo controls are demo chrome, not product navigation.

## Core Instruction For v0

Remove the current scenario-selection springboard from the login/start page. Do not ask demo users to choose a scenario before entering the app.

Instead, add a collapsible floating demo bar that controls the current demo context from every page.

## Floating Bar Requirements

The floating bar must contain only these controls, in English:

- `Environment`
- `Role`
- `Scenario`
- `Demo explanation`
- `Refresh`

Do not add extra controls such as search, view selector, reset, debug notes, or route shortcuts.

## Behavior

### Collapsed State

The bar should start as a compact floating pill/button.

Suggested collapsed label:

`Demo`

Optional secondary text:

`Customer environment - Customer admin - AVP signed`

### Expanded State

When opened, the bar shows:

- Environment select
- Role select
- Scenario select
- Demo explanation button
- Refresh button

The expanded bar should feel like a temporary control panel. It should not visually compete with the application header.

## Placement

Use a fixed floating position.

Recommended:

- Top center or top right
- High enough z-index to stay above the app
- Enough offset so it does not cover the real Parify page header

The bar should be easy to collapse when reviewing screenshots or recording demos.

## State Handling

Use one central demo state source.

Recommended implementation:

- Create a demo control store, for example `src/stores/demo-control.ts`
- Store:
  - `environment`
  - `role`
  - `scenario`
  - `isDemoBarOpen`
- Sync state to URL query params so demo URLs can be shared.

Example URL:

```txt
/portal/dashboard?env=customer&role=customer-admin&scenario=avp-signed
```

URL params should be readable on page load and should update when a demo control changes.

Use local storage only as fallback, not as the primary sharing mechanism.

## Refresh Button

The `Refresh` button should reload the current demo state.

Acceptable first implementation:

```ts
window.location.reload()
```

Better implementation later:

- Re-read the current scenario
- Reset any transient UI state
- Keep the same route, environment, role, and scenario

## Demo Explanation

`Demo explanation` opens a small modal or popover.

It should explain only:

- What this scenario is showing
- Which role the viewer is seeing
- What the demo does not include

Keep this outside the production UI. This is demo guidance, not product copy.

Example:

```txt
This scenario shows the customer admin view after the AVP has been signed.
The customer can view the active AVP and archived AVP versions, but cannot see internal Componentenwijzers, TAP documents, or placement confirmations.
```

## Production Safety

The floating demo bar must be hidden in production unless explicitly enabled.

Recommended:

```ts
const showDemoBar = import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_BAR === 'true'
```

Do not let demo controls become part of the real user interface.

## Replace Existing Springboard

The current v0 springboard/login scenario chooser should be removed or reduced to a normal demo login.

Old behavior:

- User chooses scenario before entering the portal.

New behavior:

- User enters the portal.
- Demo context is controlled from the floating bar.

If a login page is still needed, keep it minimal:

- Select demo user, or
- Enter directly as default demo user

Do not duplicate scenario controls on the login page.

## Environments

Use these environment values:

| Value | Label |
| --- | --- |
| `customer` | `Customer environment` |
| `internal` | `TecqGroep internal` |

## Roles

### Customer Environment

| Value | Label |
| --- | --- |
| `customer-user` | `Customer user` |
| `customer-admin` | `Customer admin` |

### TecqGroep Internal

| Value | Label |
| --- | --- |
| `account-manager` | `Account manager` |
| `team-manager` | `Team manager` |
| `hr-admin` | `HR admin` |
| `director` | `Director` |

Only show roles that belong to the selected environment.

## Scenarios

For the Customer environment, use the concrete scenario definitions from:

- `docs/2026-05-26-inlener-demo-scenarios.md`

### Customer Environment Scenarios

| Value | Label |
| --- | --- |
| `avp-request-open` | `AVP request open` |
| `avp-ready-for-signing` | `AVP ready for signing` |
| `signer-action` | `Signer action` |
| `avp-signed` | `AVP signed` |
| `mavps-open` | `M-AVPs open` |
| `karim-mavp-signed` | `Karim M-AVP signed` |
| `karim-start-placement` | `Karim start placement` |
| `karim-placement-active` | `Karim placement active` |
| `karim-end-placement` | `Karim end placement` |
| `document-under-review` | `Document under review` |
| `all-clear` | `All clear` |

### TecqGroep Internal Scenarios

| Value | Label |
| --- | --- |
| `normal` | `Normal` |
| `customer-upload` | `Customer upload` |
| `cao-change` | `CAO change` |
| `hr-review` | `HR review` |
| `tm-fiat` | `TM fiat` |
| `cw-mapping` | `CW mapping` |
| `all-clear` | `All clear` |

Only show scenarios that belong to the selected environment.

## Base Demo Users

### Customer Users

| Name | Email | Role | Company |
| --- | --- | --- | --- |
| Susanna Linker | s.linker@abcmetaal.nl | Customer user | ABC Metaal B.V. |
| Bart de Vries | b.devries@abcmetaal.nl | Customer admin | ABC Metaal B.V. |
| Tonnie van Dijk | tonnie@abcmetaal.nl | Signing authority capability | ABC Metaal B.V. |

Tonnie van Dijk is not a separate primary demo role. Signing authority is a capability that can be assigned per AVP or M-AVP.

### TecqGroep Users

| Name | Email | Role |
| --- | --- | --- |
| Rik Heijmen | rik.heijmen@tecqgroep.nl | Account manager |
| Marieke de Jong | marieke.dejong@tecqgroep.nl | Team manager |
| Dennis Kuipers | dennis.kuipers@tecqgroep.nl | HR admin |
| Mark Lander | mark.lander@tecqgroep.nl | Director |

## Base Demo Companies

| Company | Label | Account manager |
| --- | --- | --- |
| ABC Metaal B.V. | Maintec | Rik Heijmen |
| Nolian Industrial Chemicals | Tecforce | Rik Heijmen |
| Spermo B.V. | Maintec | Rik Heijmen |
| Van Dijk Constructie | Maintec | Rik Heijmen |

## Hard Product Rules For Demo Data

Customer-visible:

- AVP
- M-AVP
- CV
- Customer-owned uploads

Never customer-visible:

- Componentenwijzer / CW
- TAP
- Plaatsingsbewijs / plaatsingsbevestiging
- Internal classification terms such as major, minor, patch, TM fiat, akkoord via bron

Terminology:

- Use `start plaatsing`
- Use `plaatsing actief`
- Use `einde plaatsing`
- Do not use `indienst`, `uitdienst`, `in dienst`, or `uit dienst`

Logic:

- A placement can only be active on a definitive/signed M-AVP basis.
- If a new M-AVP version is open or unsigned, an existing active placement may still refer to the previous definitive M-AVP.
- Customer cannot download AVP or M-AVP reports in the demo; customer can only view them.

## Suggested File/Component Names

Use names like:

- `src/components/demo/DemoControlBar.tsx`
- `src/stores/demo-control.ts`
- `src/mock/demo-users.ts`
- `src/mock/demo-scenarios.ts`

Keep demo data centralized. Do not scatter scenario logic through individual pages.
