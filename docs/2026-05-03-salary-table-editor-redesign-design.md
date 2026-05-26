# Salaristabel-editor — direct manipulation redesign

Datum: 2026-05-03
Auteur: brainstorm-sessie Rik + Claude
Component: `src/components/wizard/PSalaryTableEditor.vue`
Mock data: `src/mock/salary-tables.ts`

## Probleemstelling

De huidige editor schakelt tussen een aparte view-mode en edit-mode, met expliciete "Rij toevoegen", "Kolom toevoegen", "Wijzigingen opslaan" en "Wijzigingen verwerpen" knoppen. Dit voelt als een form builder, niet als een spreadsheet. Voor een non-technische gebruiker (HR-medewerker bij ABC) is het cognitief onnodig zwaar.

Doel: editor laten voelen als Excel-light. Klikken werkt, hover toont acties, lege grijze cellen suggereren waar je kunt uitbreiden.

## Scope

**In scope:**
- Volledige rewrite van [`PSalaryTableEditor.vue`](../../../src/components/wizard/PSalaryTableEditor.vue) template + mode-logica
- Update van `seedToSnapshot` en `emptySnapshot` in [`mock/salary-tables.ts`](../../../src/mock/salary-tables.ts) (Schaal-naming, 2x2 default)

**Out of scope:**
- Andere edit-tabellen in het project (functie-toewijzing op p4, kanban-cards op p9/p11/p12/p14). Patronen kunnen later overgenomen worden, maar niet in deze iteratie.
- "Genereer bedragen"-feature uit briefing (lege cel met `€` volstaat).
- Wijzigingen aan de salaristabel-cards op p3 zelf — die staan los.

## Beslissingen (uit brainstorm)

| Beslispunt | Keuze |
|---|---|
| View/edit mode-onderscheid | **Weg.** Alles is altijd direct editable. |
| Save-trigger | **Bij sluiten/navigeren** (incl. klik op Wel/Niet van toepassing). Buffer leeft in component. |
| Confirm-bij-delete | **Alleen** als rij/kolom minstens één gevulde cel bevat. |
| Footer-knoppen | "Bewerken" + "Opslaan/Verwerpen" weg. "Tabel verwijderen" (custom only) + "Niet/Wel van toepassing" blijven. |
| Toon-hint "Klik op grijze rij/kolom om uit te breiden" | **Eén keer tonen, dismissable** (per-modal session in component-state). |
| Genereer-bedragen-feature | Skip. |

## Layout

```
┌─ MODAL ─────────────────────────────────────────────────────────┐
│ [Maand · BBL_____________________]      8/13  ‹ ›  ✕            │
│ Geldig: [01/04/2026] – [31/12/2026]   Periode: [Maand][4w][Uur] │
│ Bron: cao-mt-2026  (alleen bij CAO-tabellen via POriginChip)    │
├─────────────────────────────────────────────────────────────────┤
│ ⓘ Klik op de grijze rij of kolom om uit te breiden          ✕  │
├─────────────────────────────────────────────────────────────────┤
│           ┃ TREDE 1   │ TREDE 2   │ TREDE 3   │ + TREDE         │
│ Schaal 5  │   1.880   │   1.945   │   2.015   │      €          │
│ Schaal 6  │   2.040   │   2.115   │   2.195   │      €          │
│ Schaal 7  │   2.220   │   2.300   │   2.390   │      €          │
│ + SCHAAL  │     €     │     €     │     €     │      €          │
└─────────────────────────────────────────────────────────────────┘
│ [🗑 Tabel verwijderen*]  [✕ Niet van toepassing] [✓ Wel van toepassing] │
└──────────────────────────────────────────────────────────────────┘
                                  * alleen voor custom tabellen
```

### Header (ongewijzigd t.o.v. huidige edit-mode)

- Tabelnaam = altijd `<PInput>` (was: `<h2>` in view, input in edit)
- Geldigheidsdatums = altijd date-inputs
- Periode-toggles = altijd zichtbaar
- Bron-chip = alleen voor CAO-tabellen
- Navigatie ‹ N/M › + sluitknop ✕ rechtsboven

### Hint-banner

- Eén regel boven de tabel: *"Klik op de grijze rij of kolom om uit te breiden"*
- Dismissable (✕ rechtsboven in de banner)
- Dismiss-state leeft per modal-open (geen localStorage). Bij volgende tabel weer zichtbaar tot dismiss.

### Tabel — header rij

- Linker hoek-cel: label `Schaal` met info-tooltip *"Functieniveau"*
- Per trede-kolom: label is `<input>` met tekst (klik en bewerk)
- Hover op trede-header: trash-icoon verschijnt boven de kolom-label
- Laatste kolom rechts: lichtgrijze cel met `+ TREDE`. Hover-tooltip: *"Voeg trede toe"*. Klik: nieuwe Trede actief, automatisch nieuwe grijze ervoor.

### Tabel — body rijen

- Schaal-cel (links, sticky): label is `<input>` (klik en bewerk)
- Hover op rij: trash-icoon verschijnt rechts naast de schaal-cel
- Per cel: text-input met inputmode `decimal`. Lege cel toont placeholder `€`. Gevulde cel toont `€ X.XXX` (`nl-NL` locale, geen decimalen tenzij waarde non-integer).
- Laatste rij onderaan: lichtgrijze rij `+ SCHAAL`. Hover-tooltip: *"Voeg schaal toe"*. Klik: nieuwe Schaal actief, automatisch nieuwe grijze ervoor.

### Footer

```
[🗑 Tabel verwijderen]      [✕ Niet van toepassing] [✓ Wel van toepassing →]
   (alleen custom)          (= status na, sluit)    (= status confirmed, ga door)
```

## Auto-save mechanisme

Buffer leeft in `buffer.ref<SalaryTableSnapshot>` zoals nu. Save wordt getriggerd in:

1. `goNext()` — voor het emit('navigate', ...)
2. `goPrev()` — idem
3. `emit('close')` — bij klik op ✕, backdrop, of Escape
4. `confirmTable()` — voor de `confirmSalaryTable` call
5. `naTable()` — voor de `markSalaryTableNotApplicable` call

Save = `store.saveSalaryTableSnapshot(props.tableKey, buffer.value)`. Geen-op als `buffer === null` of `tableKey === null`.

Geen explicit `commit()` of `cancelEdit()` functies meer — `mode` ref verdwijnt.

## Naming-update in mock data

In `seedToSnapshot()`:
- Row-id prefix `groep-` → `schaal-`
- Row-label `Groep N` → `Schaal N`
- Cell-keys volgen automatisch (gebruiken `${row.id}_${col.id}`)

In `emptySnapshot()`:
- Default: 2 rows × 2 cols (`Schaal 1`, `Schaal 2` × `Trede 1`, `Trede 2`)
- Cells initieel allemaal `null`

## Delete-flow

```
Klik trash op rij/kolom
        ↓
Heeft rij/kolom ≥1 gevulde cel?
        │
   ┌────┴────┐
   ja        nee
   │          │
   ↓          ↓
Confirm-     Direct
modal       verwijderen
"Verwijder
N gevulde
waarden?"
   │
   ↓
Bevestig → verwijder
Annuleer → niets
```

Bestaande `removeRow()` / `removeCol()` blijven, maar krijgen een wrapper die eerst checkt of de rij/kolom data heeft. Als data: open een minimale `PConfirmDialog` (al beschikbaar in project).

Edge: minimaal 1 rij + 1 kolom moeten blijven (huidige guard `length <= 1` blijft).

## Bestanden die geraakt worden

| File | Wijziging |
|---|---|
| `src/components/wizard/PSalaryTableEditor.vue` | Volledige template + script-rewrite (geen `mode`, geen save/cancel functies, nieuwe expand-cells, hint-banner, hover-trash, auto-save) |
| `src/mock/salary-tables.ts` | `seedToSnapshot` (Schaal-naming) + `emptySnapshot` (2x2 default) |

## Edge cases

- **Single-row of single-col tabel**: trash-icoon verbergen (kan toch niet verwijderd worden door bestaande guard)
- **Lege custom tabel** (alleen `Schaal 1` × `Trede 1` zonder gevulde cellen): "Tabel verwijderen" werkt direct, geen confirm
- **Naam leeg laten**: input mag leeg, geen blocking error. Wordt opgeslagen als lege string. Footer-knop "Wel van toepassing" blijft bruikbaar (validatie volgt later in app-laag, niet hier)
- **Datum-inputs leeg**: idem — geen blocking
- **Klik op `+ SCHAAL` of `+ TREDE` cel**: focus gaat direct naar de nieuwe label-input zodat gebruiker meteen kan typen

## Wat verdwijnt

- `mode` ref + alle `if mode === 'edit'/'view'` branches
- `startEdit()`, `cancelEdit()`, `commit()` functies
- Toolbar met "Rij toevoegen" / "Kolom toevoegen" knoppen + uitlegtekst
- Pencil-iconen achter cellen
- "Bewerken" / "Wijzigingen opslaan" / "Wijzigingen verwerpen" footer-knoppen
- "Aangepast"-badge in header
- "RIJEN ↓ / kolommen →"-cel tekst → wordt simpel `Schaal`
- "Functiegroep" header → `Schaal`
- `Pencil` import uit `lucide-vue-next` (mag weg als nergens anders gebruikt)
- `Save`, `Undo2` imports — niet meer nodig

## Wat blijft

- Buffer-pattern (`loadBuffer`, `JSON.parse(JSON.stringify(...))`)
- Esc + body-scroll-lock watchers
- `formatDate`, `cellDisplay`, `cellFormatted` helpers
- `addRow`, `addCol`, `removeRow`, `removeCol` mutaties (intern, alleen call-sites veranderen)
- Periode-staat / context-melding (archief/toekomst Parry)
- `< N/M >` navigatie + sluiten
- Origin-chip + bron-attributie
- `confirmTable()`, `naTable()`, `deleteCustomTable()` — krijgen alleen een save-call vóór de actie

## Demo-acceptatie

Werkt zoals verwacht als een gebruiker:
1. Een nieuwe custom tabel opent → ziet 2x2 grid met Schaal 1/2 × Trede 1/2 + grijze + rij/kolom rondom
2. Klik op `Schaal 2` → input is meteen actief, kan label hernoemen
3. Klik op een lege cel → kan bedrag intikken, sluit modal, opent opnieuw → bedrag staat er nog
4. Klik op `+ SCHAAL` → krijgt Schaal 3 + nieuwe lege grijze rij eronder
5. Hover op een schaal-rij met data → trash icoon zichtbaar → klik → confirm modal → bevestig → rij weg
6. Hover op lege schaal-rij → trash icoon → klik → direct weg, geen confirm
7. Klik op ✕ rechtsboven → modal sluit, alle wijzigingen zijn opgeslagen
