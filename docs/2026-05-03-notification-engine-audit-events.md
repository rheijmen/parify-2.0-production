# Notification Engine & Audit Events — Developer Reference

Date: 2026-05-03
Companion to: [2026-05-03-am-assistent-route-design.md](2026-05-03-am-assistent-route-design.md)
Audience: backend / fullstack developers

## Why this document exists

The AM-Assistent flow contains many "moments of effort" by the Account Manager. These moments serve **three** purposes:

1. **Legal proof** — when an AVP ends up in the override path ("ter kennisgeving aangenomen"), Parify must be able to show the auditable trail of effort the AM made. This is the difference between a defensible AVP and an unenforceable one.
2. **Internal accountability** — Team Managers and HR Admins need to see what their AMs are doing, where they are stuck, where they need help.
3. **Reminders & nudges** — AMs handle dozens of AVPs simultaneously. Without active nudges, drafts get abandoned, signature requests get forgotten, override approvals stall. The Notification Engine prevents this.

This document lists **every event we want to capture**, the data shape per event, and how the Notification Engine should react to it.

## Event taxonomy

Events fall into two complementary streams:

- **Audit-log events** — immutable, append-only, legal record. Stored forever.
- **Notification triggers** — derived from audit events, may produce in-app notifications, emails, or escalations.

A single domain action (e.g. "AM sends document request") typically produces ONE audit event AND zero-or-more scheduled notification triggers.

## Common event envelope

Every audit event shares this structure:

```ts
interface AuditEvent {
  id: string                   // ulid
  timestamp: string            // ISO 8601
  type: AuditEventType         // see enum below
  actor: {
    userId: string             // who triggered the event
    role: 'am' | 'team-manager' | 'hr-admin' | 'customer-admin' | 'customer-signer' | 'system'
    label?: 'maintec' | 'tecforce'
  }
  subject: {
    avpId: string              // which AVP this event belongs to
    customerId: string
    customerName: string       // denormalized for fast read in audit log
  }
  payload: Record<string, unknown>  // event-specific data, see per-event sections
  evidenceRefs?: EvidenceRef[]      // optional pointers to documents/files
}

interface EvidenceRef {
  kind: 'mail-thread' | 'uploaded-file' | 'phone-note' | 'meeting-note' | 'other'
  description: string
  externalId?: string          // e.g. Gmail thread id, file storage id
  uploadedFileId?: string      // when stored inside Parify
}
```

## Event catalog

### AVP lifecycle

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `avp.created` | AM clicks "Nieuwe AVP" + chooses route | Records who started the AVP, which route was chosen, when | None |
| `avp.route-changed` | AM toggles route from banner or dashboard | Records every route flip with timestamp + reason | If switched to `klant`, klant gets magic-link mail |
| `avp.deleted` | HR Admin only (rare) | Compliance — must always be auditable | Notify TM if AVP had any signature attempts |

#### `avp.created` payload

```ts
{
  route: 'klant' | 'assistent'
  contactPerson: { name: string; email: string }
}
```

#### `avp.route-changed` payload

```ts
{
  fromRoute: 'klant' | 'assistent'
  toRoute: 'klant' | 'assistent'
  reason?: string              // optional free-text from AM
}
```

### Document request flow (Assistent route only)

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `documents.request-sent` | AM clicks "Verzoek verzenden" in email-uitvraag modal | Proves the AM did initiate contact, with mail body snapshot | Schedule reminder: if no `documents.received` within N days, nudge AM |
| `documents.request-resent` | AM resends the same request | Proves repeated effort | Reset reminder timer |
| `documents.received` | AM uploads first document for this AVP, OR marks "received outside Parify" | Closes the request loop | Cancel pending reminders |
| `documents.client-replied-no-docs` | AM logs "client replied but did not send docs" | Captures soft-resistance signal | Schedule shorter reminder |

#### `documents.request-sent` payload

```ts
{
  recipientEmail: string
  recipientName: string
  subject: string
  bodyHash: string             // SHA-256 of the actual sent body
  bodySnapshot: string         // full body, stored for legal reference
  scheduledReminderAt: string  // ISO 8601
}
```

### Smart Form lifecycle

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `smartform.started` | AM (or klant) starts gather/p1 | Records start of intake | None |
| `smartform.page-confirmed` | Per-page "Bevestig" click | Granular timeline for legal proof | None (volume too high) |
| `smartform.completed` | Last page confirmed (p16) | Marks "AVP filled" milestone | Schedule reminder if no signature path chosen within N days |
| `smartform.field-overridden` | User changes a prefilled value to something different | Captures human judgement vs. AI suggestion | None |

### Signature path choice

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `signature.path-chosen` | AM picks one of 3 cards on end-screen | Locks in the route taken | Cancels "no path chosen" reminder |
| `signature.path-deferred` | AM clicks "Doe ik later" | Captures conscious deferral | Stronger reminder schedule |

#### `signature.path-chosen` payload

```ts
{
  path: 'klant-tekent' | 'akkoord-via-bron' | 'ter-kennisgeving'
}
```

### Path A — Customer signs

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `signature.request-sent` | System sends magic-link mail to klant | Records when klant was asked | Schedule reminder if no `signature.received` within N days |
| `signature.request-opened` | Klant clicks magic-link | Tracks engagement | Cancel reminder, set "opened" flag |
| `signature.received` | Klant submits signature | Closes the AVP | None — AVP final |
| `signature.declined` | Klant explicitly declines | Triggers fallback paths | Notify AM: "klant weigert; consider override" |
| `signature.expired` | Magic-link TTL elapses | Captures non-response | Notify AM, suggest override path |

### Path B — Approval via other source

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `approval-via-source.recorded-incomplete` | AM clicks "Doe ik later" in modal | Proves AM started recording | Reminder to complete |
| `approval-via-source.recorded` | AM completes the modal (datum + bewijs verplicht) | Final legal record of off-platform approval | None — AVP final |

#### `approval-via-source.recorded` payload

```ts
{
  approvalDate: string         // when the klant gave approval
  channel: 'mail' | 'phone' | 'in-person' | 'other'
  description: string          // verplicht — references mail-thread / call-notes / etc
  evidenceRefs: EvidenceRef[]  // optional file uploads
}
```

### Path C — "Ter kennisgeving" override (TM-gated)

| Event type | Triggered by | Audit purpose | Notification side-effects |
|---|---|---|---|
| `override.requested` | AM submits override modal | Captures the request + AM's onderbouwing | Notify TM (in-app + email) |
| `override.approved` | TM clicks goedkeur in `/app/override-approvals` | Legal greenlight | Notify AM, set AVP to final |
| `override.rejected` | TM rejects with reason | Captures rejection + reason | Notify AM with TM's reason |
| `override.escalated-to-hr-admin` | After N days TM-no-response, auto-escalate | Backstop for TM availability | Notify HR Admin |

#### `override.requested` payload

```ts
{
  reasoning: string            // verplicht — what AM tried, what failed
  evidenceRefs: EvidenceRef[]  // mail screenshots, phone notes, etc
  requestedTeamManagerId: string
}
```

#### `override.approved` payload

```ts
{
  decisionBy: string           // userId of TM (or HR Admin if escalated)
  decisionAt: string
  decisionNote?: string        // optional remark from TM
}
```

## Notification Engine — reminder schedules

These are configurable per tenant. The defaults below are reasonable starting points; HR Admins can adjust them via system config.

| Trigger | Default delay | Action | Recipient |
|---|---|---|---|
| `documents.request-sent` → no docs received | 7 days | In-app + email reminder | AM |
| Same → still no docs after | 14 days | Stronger reminder + auto-add to TM weekly digest | AM + TM |
| `smartform.completed` → no signature path chosen | 3 days | In-app reminder | AM |
| `signature.request-sent` → not opened | 5 days | In-app reminder | AM |
| `signature.request-sent` → opened but not signed | 10 days | In-app + email reminder | AM |
| `approval-via-source.recorded-incomplete` → not completed | 7 days | In-app reminder | AM |
| `override.requested` → no TM decision | 3 days | In-app + email reminder | TM |
| Same → still no TM decision after | 7 days | Auto-escalate to HR Admin | HR Admin |
| AVP in `concept-wacht-op-docs` for X days | 30 days | "Stale draft" warning | AM + TM digest |

## Storage model

### Audit log table (immutable)

```sql
CREATE TABLE audit_events (
  id            TEXT PRIMARY KEY,        -- ulid
  timestamp     TIMESTAMPTZ NOT NULL,
  type          TEXT NOT NULL,
  actor_user_id TEXT NOT NULL,
  actor_role    TEXT NOT NULL,
  actor_label   TEXT,
  avp_id        TEXT NOT NULL,
  customer_id   TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  payload       JSONB NOT NULL,
  evidence_refs JSONB
);

CREATE INDEX idx_audit_avp ON audit_events(avp_id, timestamp DESC);
CREATE INDEX idx_audit_actor ON audit_events(actor_user_id, timestamp DESC);
CREATE INDEX idx_audit_customer ON audit_events(customer_id, timestamp DESC);
```

**Never UPDATE or DELETE.** Corrections are new events with type `audit.correction` referencing the original.

### Scheduled notifications table (mutable)

```sql
CREATE TABLE scheduled_notifications (
  id              TEXT PRIMARY KEY,
  scheduled_at    TIMESTAMPTZ NOT NULL,
  trigger_event_id TEXT NOT NULL REFERENCES audit_events(id),
  notification_type TEXT NOT NULL,
  recipient_user_id TEXT NOT NULL,
  channel         TEXT NOT NULL,         -- 'in-app' | 'email'
  status          TEXT NOT NULL,         -- 'pending' | 'sent' | 'cancelled'
  cancelled_reason TEXT
);

CREATE INDEX idx_scheduled_pending ON scheduled_notifications(status, scheduled_at) WHERE status = 'pending';
```

A trigger event firing (e.g. `documents.received`) cancels its corresponding pending notifications by setting `status = 'cancelled'` with reason `superseded-by-{event-id}`.

## Demo scope

For the demo, we don't need real email sending or DB storage. We **do** need:

1. The store (`useSmartFormStore` + new `useAuditStore`) tracks all events as in-memory entries
2. The dashboard's slide-over (or inline expander) shows the full event timeline per AVP
3. The Dev Jump panel can fast-forward time so reminders are visible without waiting days
4. The override-flow demo shows: AM submits → TM sees in `/app/override-approvals` → TM approves → AM sees notification

## Open questions for backend implementation

These are out of scope for the demo but listed here so they're not lost:

- **Idempotency** — what if a request is retried? Should we check for `(actor_user_id, type, avp_id, time-window)` uniqueness?
- **Notification deduplication** — if AM gets reminded about the same AVP twice in one day, do we collapse?
- **Tenant-isolation** — Maintec AMs should never see Tecforce events. Add tenant_id to events?
- **Retention** — audit events forever, but scheduled_notifications can be archived after N months?
- **GDPR** — when a customer requests deletion, what happens to evidence refs pointing to their docs?
