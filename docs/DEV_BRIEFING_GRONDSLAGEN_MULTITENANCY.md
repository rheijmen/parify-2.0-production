# Dev Briefing: Grondslagen Page Refactor & Multi-Tenancy

## Recent Changes: Grondslagen (SmartFormPage6)

### Removed
- **Peildatum panel** — Default is AVP-startdatum, no UI needed
- **"Niet van toepassing"** — Always a grondslag, never N/A

### Added
- **Anti-circularity filter** — Each grondslag block excludes itself from component list:
  - Pensioengrondslag → no "Pensioen" option
  - Vakantiegeldgrondslag → no "Vakantiegeld (8%)" option  
  - Ziektegrondslag → no "Ziektegeld" option

### Component List (fixed, from CAO M&T / PMT)
```
Bruto basisloon [locked]
Eindejaarsuitkering
Ploegendienst
Verschoven diensten
BHV-vergoeding
Vakantiegeld (8%)
Overwerk
Onregelmatigheidstoeslag
Consignatie
Fysieke belasting
```

### Behavior Fix
Bevestig button now shows when `status !== 'confirmed'` (was `=== 'pending'`).  
This ensures button reappears after checkbox toggle post-confirmation.

---

## Multi-Tenancy Configuration

### Concept
Per-tenant configuration of which SmartForm blocks and questions are visible.  
No value/calculation tweaks — purely show/hide.

### Data Model (proposed)

```typescript
interface TenantConfig {
  tenantId: string // e.g. 'tecqgroep', 'abc-metaal'
  
  // Topic-level toggles (15 topics)
  topics: {
    [topicId: string]: {
      enabled: boolean // false = entire topic hidden
      questions?: {
        [questionId: string]: boolean // false = question hidden
      }
    }
  }
}
```

### Example: TecqGroep Config
```typescript
const tecqGroepConfig: TenantConfig = {
  tenantId: 'tecqgroep',
  topics: {
    'grondslagen': { enabled: false }, // Skip entire page
    'pensioen': { 
      enabled: true,
      questions: {
        'leeftijdsafhankelijk': false // Hide this specific question
      }
    }
  }
}
```

### Implementation Approach

1. **Config store** — `useTenantConfigStore()` loads tenant config on app init
2. **Composable** — `useTenantVisibility(topicId, questionId?)` returns `boolean`
3. **Template usage**:
   ```vue
   <PDetailSection v-if="isVisible('pensioen')" title="Pensioen">
     <PFormField v-if="isVisible('pensioen', 'leeftijdsafhankelijk')" ...>
   ```

### MVP: TecqGroep Hardcoded
For MVP, hardcode TecqGroep exceptions:
```typescript
const isTecqGroep = computed(() => store.tenantId === 'tecqgroep')

// In template:
<SmartFormPage6 v-if="!isTecqGroep" />
```

### Future: Admin UI
- Tenant selector dropdown
- Checkbox grid: topics × questions
- Stored in Supabase `tenant_configs` table

---

## File References
- `src/views/portal/SmartFormPage6.vue` — Grondslagen
- `src/stores/smart-form.ts` — `grondslagComponents` getter
- `src/mock/grondslagen.ts` — Seeds with `base.*` component IDs
