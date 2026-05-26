# Dev Notes Setup Guide

This document explains how to set up the dev-notes feature for your Vue 3 + Supabase app.

## Step 1: Run the SQL Setup Script

Execute this SQL in your Supabase dashboard (SQL Editor):

```sql
-- Create dev_notes table
create table if not exists public.dev_notes (
  id uuid primary key default gen_random_uuid(),
  page_path text not null,
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- Create indexes for performance
create index if not exists dev_notes_page_path_idx on public.dev_notes (page_path);
create index if not exists dev_notes_created_at_idx on public.dev_notes (created_at);

-- Enable Row Level Security
alter table public.dev_notes enable row level security;

-- Create permissive RLS policies (no authentication required)
create policy "dev_notes_select_all" on public.dev_notes for select using (true);
create policy "dev_notes_insert_all" on public.dev_notes for insert with check (true);
create policy "dev_notes_update_all" on public.dev_notes for update using (true) with check (true);
create policy "dev_notes_delete_all" on public.dev_notes for delete using (true);
```

## Step 2: Add Environment Variables

Check that your `.env.local` file (or Vercel environment variables) includes:

```env
VITE_PUBLIC_SUPABASE_URL=your_supabase_url
VITE_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Note:** These should already be set up if Supabase is connected to your project. The variables are prefixed with `VITE_PUBLIC_` for Vue 3 + Vite.

## Step 3: Feature Overview

### Sticky-Note Bubble
- Located at the bottom-right of every page (except `/dev-notes`)
- Shows an amber badge with the count of open notes
- Click to expand the panel

### Per-Page Notes Panel
- Add notes with the text input at the bottom
- Click the checkbox to mark as done
- Click the trash icon to delete
- Footer shows "X open · Y total" and links to `/dev-notes`

### Global Dashboard (`/dev-notes`)
- View all notes grouped by page path
- Toggle done status and delete notes from this view
- Click "Open" to jump to that page

## Step 4: Customization

### Change Colors
Edit the hex colors in `DevNotesBubble.vue` and `DevNotesPanel.vue`:
- `#fef3c7` → background (light amber)
- `#f4c430` → border (darker amber)
- `#0f172a` → text (dark slate)

### Disable on Certain Routes
In `DevNotesBubble.vue`, modify the `scopedPath` computed property:

```typescript
const scopedPath = computed(() => {
  const path = route.path
  // Example: exclude admin pages
  if (path.startsWith('/admin')) return null
  if (path.startsWith('/dev-notes')) return null
  return path
})
```

### Change Position
In `DevNotesBubble.vue`, update the container classes:
```html
<!-- Default: bottom-right -->
<div class="fixed bottom-6 right-6 z-50">

<!-- Change to: top-right -->
<div class="fixed top-6 right-6 z-50">

<!-- Change to: bottom-left -->
<div class="fixed bottom-6 left-6 z-50">
```

## Files Created

- `src/lib/supabase-client.ts` — Supabase client singleton
- `src/composables/useDevNotes.ts` — Vue 3 composable for CRUD operations
- `src/components/dev/DevNotesBubble.vue` — Floating bubble component
- `src/components/dev/DevNotesPanel.vue` — Panel with notes list
- `src/views/dev/DevNotesPage.vue` — Global overview page at `/dev-notes`
- `src/App.vue` — Updated to mount `<DevNotesBubble />`
- `src/router/index.ts` — Added `/dev-notes` route

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Bubble doesn't appear | Check env vars are set in Supabase project settings |
| "Setup required" message | Run the SQL script in Supabase SQL Editor |
| Notes don't persist | Verify `dev_notes` table exists in Supabase dashboard |
| SVG icons look wrong | Make sure your CSS doesn't override inline SVG display |

## Features

✅ Floating sticky-note bubble (bottom-right)
✅ Per-page scoped to-do list
✅ Global `/dev-notes` dashboard
✅ Real-time sync via Supabase
✅ Optimistic UI (instant feedback)
✅ No authentication required
✅ Mobile responsive

Perfect for team feedback during development, client reviews, or tracking open questions!
