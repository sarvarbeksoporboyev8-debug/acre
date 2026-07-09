# ACRE — Design System & Screen Recipe

This document is the single source of truth for building new screens in ACRE. Every new page should follow these rules so screens stay consistent without sharing code or dependencies.

---

## 1. Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS v4 |
| UI Primitives | Custom (no Radix/Shadcn dep beyond tailwind config) |
| State | `useStore()` (React Context + localStorage) |
| Feedback | `useToast()` (global toast system) |
| Async Data | `useAsyncData()` (loading / error / retry pattern) |
| Icons | `lucide-react` |

---

## 2. Design Tokens

Colors, spacing, and radii are defined in `src/app/globals.css` as CSS variables. Do **not** hardcode raw colors. Always use Tailwind utilities mapped to these variables.

### Color Palette

| Token | Light | Dark | Tailwind Utility |
|-------|-------|------|------------------|
| Background | white | `oklch(0.145)` | `bg-background` |
| Foreground (text) | `oklch(0.145)` | `oklch(0.985)` | `text-foreground` |
| Primary | `oklch(0.205)` | `oklch(0.922)` | `bg-primary`, `text-primary-foreground` |
| Muted | `oklch(0.97)` | `oklch(0.269)` | `bg-muted`, `text-muted-foreground` |
| Card | white | `oklch(0.205)` | `bg-card` |
| Border | `oklch(0.922)` | `oklch(1 / 10%)` | `border-border` |
| Destructive | red | red | `bg-red-600`, `text-red-700` |

### Semantic Colors

| Meaning | Light | Tailwind |
|---------|-------|----------|
| Success / Low risk | emerald | `text-emerald-700`, `bg-emerald-50`, `border-emerald-200` |
| Warning / Medium risk | amber | `text-amber-700`, `bg-amber-50`, `border-amber-200` |
| Error / High risk | red | `text-red-700`, `bg-red-50`, `border-red-200` |
| Info | sky | `text-sky-700`, `bg-sky-50`, `border-sky-200` |

### Typography

| Element | Size | Weight | Tracking | Transform |
|---------|------|--------|----------|-----------|
| Page title (TopBar) | `text-base` | `font-semibold` | `tracking-tight` | — |
| Section heading | `text-sm` | `font-semibold` | `tracking-tight` | — |
| Card label | `text-xs` | — | `uppercase tracking-wide` | uppercase |
| Body | `text-sm` | — | — | — |
| Caption / meta | `text-[11px]` | `font-medium` | `uppercase tracking-wide` | uppercase |
| KPI value | `text-3xl` | `font-semibold` | `tracking-tight` | — |

### Spacing & Radius

- **Page padding**: `px-6 py-8`
- **Max content width**: `max-w-6xl` (forms/lists), `max-w-7xl` (dashboards)
- **Card padding**: `p-5`
- **Card gap**: `gap-6` between major sections
- **Inner card gap**: `space-y-4` or `space-y-3`
- **Border radius**: `rounded-xl` for cards, `rounded-md` for buttons/inputs, `rounded-full` for badges
- **Standard button height**: `h-10` (main), `h-9` (small/toolbar)
- **Input height**: `h-9` or `h-11`

---

## 3. Page Anatomy

Every screen follows this exact wrapper structure:

```tsx
export default function MyPage() {
  return (
    <>
      <TopBar
        title="Human-readable title"
        breadcrumb="Context • Detail • Date"
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          {/* content sections */}
        </div>
      </main>
    </>
  );
}
```

Rules:
- `TopBar` is always present on app screens (omit only on `/login`)
- `main` must have `flex-1 overflow-auto` so it scrolls independently
- Content wrapper: `mx-auto w-full max-w-6xl px-6 py-8 space-y-6`
- For dashboards with sidebars/heatmaps use `max-w-7xl`

---

## 4. Component Primitives

### Card

Standard container for any content block:

```tsx
<section className="rounded-xl border border-border bg-card p-5 space-y-4">
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-semibold tracking-tight">Section Title</h3>
    <span className="text-xs text-muted-foreground">Meta info</span>
  </div>
  {/* content */}
</section>
```

### Button — Primary

```tsx
<button className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60">
  Label
</button>
```

### Button — Secondary / Ghost

```tsx
<button className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-60">
  Label
</button>
```

### Input / Text Field

```tsx
<label className="flex flex-col gap-1.5">
  <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
    Label
  </span>
  <input
    type="text"
    className="h-9 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring/40"
    placeholder="Placeholder"
  />
</label>
```

### Badge

```tsx
<span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] bg-emerald-50 text-emerald-700 border-emerald-200">
  <span className="h-1.5 w-1.5 rounded-full bg-current" />
  Label
</span>
```

### Icon Button

Always include `aria-label`:

```tsx
<button
  aria-label="Редактировать"
  className="h-8 w-8 rounded-md hover:bg-accent grid place-items-center text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
>
  <Pencil className="h-3.5 w-3.5" />
</button>
```

---

## 5. Screen Patterns

### Pattern A: List / Table View

Used for: Functions, Uploads, Users, Audit log

Structure:
1. Summary banner (icon + title + mini stats)
2. Toolbar (search + filters + action buttons)
3. Data table with hover states
4. Pagination footer
5. Bottom navigation (Back / Next)

Table row hover: `hover:bg-muted/30`
Table header: `bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground`
Table dividers: `divide-y divide-border`

### Pattern B: Form / Wizard Step

Used for: Questionnaire, Upload metadata, Settings

Structure:
1. Progress indicator (optional)
2. Form fields in cards
3. Sticky sidebar with score / context / AI tips
4. Bottom action bar (Save draft + Primary action)

Form layout: `grid grid-cols-1 sm:grid-cols-2 gap-4`
Radio groups: pill-style buttons with `rounded-full border px-3 py-1.5`

### Pattern C: Detail / Report View

Used for: Risk report, Document viewer

Structure:
1. Hero section (score gauge + level badge + actions)
2. Two-column layout: `lg:grid-cols-[1fr_360px]`
3. Left: triggers, recommendations, generated items
4. Right: breakdown bars, related links, CTA buttons

### Pattern D: Dashboard / Overview

Used for: Executive dashboard, Analytics

Structure:
1. KPI tiles: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`
2. Leaderboard table + Chart side by side
3. Heatmap or matrix at bottom

---

## 6. Data Flow Rules

### State — `useStore()`

Import: `import { useStore } from "@/components/providers/store-provider";`

```tsx
const { auth, functions, setFunctions, answers, setAnswers } = useStore();
```

- **Read** from store for any data that must persist across navigation
- **Write** to store immediately on user action (don’t wait for API)
- The store auto-saves to `localStorage`

### Feedback — `useToast()`

Import: `import { useToast } from "@/components/providers/toast-provider";`

```tsx
const { toast } = useToast();
toast("Сообщение", "success");   // or "error", "warning", "info"
```

Every mutating action must show a toast:
- Save → success toast
- Delete → info toast
- Validation fail → warning toast
- Network error → error toast

### Async Loading — `useAsyncData()`

Import: `import { useAsyncData } from "@/hooks/use-async-data";`

```tsx
const { state, refetch } = useAsyncData(async () => {
  // fetch logic
  return data;
});

if (state.status === "loading") return <SkeletonTable rows={5} />;
if (state.status === "error") return <ErrorState onRetry={refetch} />;
const data = state.data;
```

### API — `src/lib/api.ts`

When backend is ready, replace the mock functions in `src/lib/api.ts` with real `fetch()` calls. Pages use these functions inside `useAsyncData` — no page code needs to change.

---

## 7. Accessibility Checklist

Every new screen must pass this list:

- [ ] All icon-only buttons have `aria-label`
- [ ] All form inputs have associated `<label>`
- [ ] Color is not the only indicator of state (add text/icons)
- [ ] Focus rings are visible: `focus:outline-none focus:ring-2 focus:ring-ring`
- [ ] Dialogs trap focus and close on `Escape`
- [ ] Toasts use `aria-live="polite"`
- [ ] Page has a unique `<title>` (via `metadata` export in server wrapper)
- [ ] Tables have `<thead>` with `scope` or visual headers
- [ ] Reduced motion respected (no custom animations override `prefers-reduced-motion`)

---

## 8. File Naming

| What | Convention | Example |
|------|------------|---------|
| Page (client) | `page.tsx` or `{name}-client.tsx` | `report-client.tsx` |
| Page wrapper (server) | `page.tsx` | exports `generateStaticParams` + `metadata` |
| Reusable UI | `src/components/ui/{name}.tsx` | `dialog.tsx` |
| App-level component | `src/components/app/{name}.tsx` | `top-bar.tsx` |
| Hook | `src/hooks/use-{name}.ts` | `use-async-data.ts` |
| Shared data/lib | `src/lib/{name}.ts` | `questionnaire-data.ts` |

---

## 9. Quick Templates

### New Page — Server Wrapper

```tsx
import type { Metadata } from "next";
import MyClient from "./my-client";

export const metadata: Metadata = {
  title: "Page Title — ACRE",
};

export default function MyPage() {
  return <MyClient />;
}
```

### New Page — Client Component

```tsx
"use client";

import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";

export default function MyClient() {
  const { toast } = useToast();
  const { auth } = useStore();

  return (
    <>
      <TopBar title="Title" breadcrumb="Context" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          {/* content */}
        </div>
      </main>
    </>
  );
}
```

### New Dialog

```tsx
import { Dialog } from "@/components/ui/dialog";

<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="Title"
  description="Description"
>
  {/* form or content */}
  <div className="flex justify-end gap-2 pt-4">
    <button onClick={() => setOpen(false)} className="...secondary...">
      Отмена
    </button>
    <button onClick={handleConfirm} className="...primary...">
      Подтвердить
    </button>
  </div>
</Dialog>
```

---

## 10. Copy-Paste Color Reference

For quick lookup when writing inline styles:

```
Success:  text-emerald-700  bg-emerald-50  border-emerald-200
Warning:  text-amber-700   bg-amber-50    border-amber-200
Error:    text-red-700     bg-red-50      border-red-200
Info:     text-sky-700     bg-sky-50      border-sky-200
Muted:    text-muted-foreground bg-muted border-border
```

---

**Rule of thumb:** If a new screen looks like it belongs in ACRE without needing to see any other page, this document is working.
