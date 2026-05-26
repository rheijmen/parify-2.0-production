# p3 — Salaris Page: Developer Changes

## Summary
Redesigned the salary/salaristabellen page to better support document analysis flows, calculation methodology selection, and future salary increase tracking.

## Key Changes

### Page Structure
- **Title**: "Salaristabellen" → "Salaris"
- **Removed**: "Beloningsfrequentie" checkbox block (month/4-weeks/hour selection moved to salary table modal during period selection)
- **Auto-show tables**: Salary tables now auto-display after AI analysis via `store.aiFoundSalaryTables` trigger

### Section B: Salaristabellen
- **Parry message update**: "Geen salaristabellen aangeleverd — dat is prima." → "Geen salaristabellen gevonden: wat nu?"
- Modal: Period selection ("Maand"/"4-weken"/"Uur") now required before confirming tables as "Wel van toepassing"
- New tables: "Opslaan" button enabled only when name + validFrom date + unit (period) are set; footer shows "Annuleren"/"Opslaan" (not "Niet/Wel van toepassing")

### Section C: Toekomstige salarisverhogingen (redesigned)
- **Title**: "Verhogingen binnen de tabel" → "Toekomstige salarisverhogingen"
- **Layout**: Vertical cards per increase type
  - Label + hint at top
  - Large blockquote with italic source text
  - Source reference ("Gevonden in [CAO + article]") right-aligned below quote
  - Buttons "Wijzig"/"Bevestig" left-aligned, edit mode toggles inline PInput
- **Data**: Each field includes `sourceDocument` property (e.g., "CAO Metaal & Techniek 2026 — art. 14 lid 3")

### Section D: Rekenmethodiek bruto uurloon (new)
- **Component**: `PRekenmethodiekBlock.vue`
- **Display**: White card with title (18px bold, custom color/letter-spacing), display field + "Aanpassen" button
- **Modal**:
  - Height: 70vh (max-height: 70vh, flex layout)
  - Dropdown with grouped optgroups:
    - NBBU-standaard (4 options)
    - Vierwekensalaris wordt omgerekend vanuit (5 options)
    - Overige (Overig, Anders, Niet van toepassing)
  - "Anders" → free text field for custom methodology
  - z-index: z-50 to prevent dropdown clipping by modal body
  - Footer: "Annuleren" + "Rekenmethodiek vaststellen"
  - Body uses `flex-1 overflow-y-auto` for flexible scrolling

### Spacing Refinements
- Rekenmethodiek wrapper: `pt-6` (24px top), no bottom padding
- Title paragraph: `mb-6` (24px bottom margin)
- White card: `px-5 pt-5 pb-8` (32px bottom for breathing room)

## Related Files
- `SmartFormPage3.vue` — main page component
- `PRekenmethodiekBlock.vue` — calculation methodology widget + modal
- `PSalaryTableEditor.vue` — updated modal footer logic for new/existing tables
- `page-definitions.ts` — added `p3.rekenmethodiek` field

## Notes for Future Development
- The "Gevonden in document" pattern (compact info block with source text + document reference) is now reusable across other pages
- Period selection moved from checkbox-based to modal-driven dropdown (reduces initial page clutter)
- Consider adding "preview berekening" feature to modal (shown in earlier design mocks) for bruto uurloon calculation verification
