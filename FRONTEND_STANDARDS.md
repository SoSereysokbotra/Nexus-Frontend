# Frontend standards — Nexus data platform

> **Who this is for:** every person and AI agent that writes frontend code in this repository.
> **When to read it:** before the first edit, every session.
> **What we are building, and in what order:** [docs/PLAN.md](docs/PLAN.md).
> **Tools:** Next.js (App Router), React, TypeScript, Tailwind CSS.
> **Code location:** this repository. The data platform itself is in a separate one, `enterprise-data-lake`.
> **What the data means:** [docs/reference/](docs/reference/README.md).

The principles and the colours come from the Psara website's standards. The rules are rewritten for this project, which shows data to engineers and analysts instead of selling to customers. [Section 15](#15-what-differs-from-psara) lists the differences. Don't copy Psara's pages, layouts or texts.

## Two main rules

> **1. Define it once. Give it a clear name. Use that name everywhere.**
>
> **2. Never show a number the platform did not produce.**

Rule 1 means a change to a colour, a word or an address is one edit. Rule 2 means the screen repeats what the Data API says. It doesn't calculate, guess or fill gaps.

Rules are numbered (UI-1, UI-2 …) so a review can say "this breaks UI-3".

---

## 1. No hardcoded values

**UI-1. A value with a meaning has one home, and is used from there by name.**

| Value | Its one home | Wrong | Right |
|---|---|---|---|
| Colours, corners, shadows, layers | `src/styles/tokens.css` | `#111111`, `z-[999]` | `bg-primary`, `z-modal` |
| Text people read | `src/messages/en.json` | `<h1>Pipelines</h1>` | `<h1>{t('pipelines.title')}</h1>` |
| Metric names and definitions | `src/config/metrics.ts` | "Loss %" typed in a chart | `metrics.lossRatio` |
| Page addresses | `src/config/routes.ts` | `href="/datasets/customer_360"` | `routes.dataset(name)` |
| Settings and server addresses | `src/config/env.ts` | `http://localhost:8080` | `env.dataApiUrl` |
| Page sizes, refresh times | `src/config/limits.ts` | `setInterval(load, 30000)` | `limits.statusRefreshMs` |
| Run, rule and payment statuses | types made from the API contract | `status === 'COMITTED'` | a typed status, so a spelling mistake fails the build |
| Status label, icon and look | one map per kind of status | `if (status === 'FAILED')` in a page | `<StatusBadge status={status} />` |
| Icons | `src/components/ui/icon.tsx` | SVG pasted in a page | `<Icon name="failed" />` |

**UI-2. Only `src/config/env.ts` reads `process.env`.** If a required setting is missing, the app stops at start with a clear message. It never uses a hidden default.

**UI-3. Plain layout words are allowed.** `flex`, `grid`, `w-full` and `hidden` carry no design decision.

---

## 2. Colours

> **White, black and gray only.** These are Psara's colours, value for value. Don't add another colour, and don't suggest one unless the owner asks.

**UI-4. Colours have two levels.** The palette holds the real values and is used only inside `tokens.css`. Components use only the purpose names.

**UI-5. `src/styles/tokens.css` starts as exactly this file.**

```css
/* src/styles/tokens.css */
@import "tailwindcss";

@theme {
  --color-*: initial;                        /* turn off Tailwind's ready-made colours */
}

:root {
  /* Level 1: palette. Copied from Psara, value for value. Used only in this file. */
  --palette-white: #ffffff;
  --palette-gray-50: #fafafa;
  --palette-gray-100: #f4f4f5;
  --palette-gray-200: #e4e4e7;
  --palette-gray-300: #d4d4d8;
  --palette-gray-500: #71717a;
  --palette-gray-700: #3f3f46;
  --palette-gray-800: #27272a;
  --palette-black: #111111;

  /* Level 2: purpose names, same meaning as in Psara. */
  --primary: var(--palette-black);
  --primary-hover: var(--palette-gray-800);
  --on-primary: var(--palette-white);
  --background: var(--palette-white);
  --surface: var(--palette-white);
  --surface-muted: var(--palette-gray-100);
  --foreground: var(--palette-black);
  --foreground-muted: var(--palette-gray-500);
  --border: var(--palette-gray-200);
  --focus: var(--palette-black);
  --success: var(--palette-gray-800);
  --on-success: var(--palette-white);
  --warning: var(--palette-gray-200);
  --on-warning: var(--palette-black);
  --danger: var(--palette-black);
  --on-danger: var(--palette-white);
  --info: var(--palette-gray-100);
  --on-info: var(--palette-black);

  /* Added for this project. New purposes, no new colours. */
  --border-strong: var(--palette-gray-500);  /* edge of inputs: gray-200 is too faint to find */
  --chart-1: var(--palette-black);           /* the main series */
  --chart-2: var(--palette-gray-500);        /* the comparison series */
  --chart-context: var(--palette-gray-300);  /* background marks that always have a label */
  --chart-grid: var(--palette-gray-200);
}

@theme inline {
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-on-primary: var(--on-primary);
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-surface-muted: var(--surface-muted);
  --color-foreground: var(--foreground);
  --color-foreground-muted: var(--foreground-muted);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-focus: var(--focus);
  --color-success: var(--success);
  --color-on-success: var(--on-success);
  --color-warning: var(--warning);
  --color-on-warning: var(--on-warning);
  --color-danger: var(--danger);
  --color-on-danger: var(--on-danger);
  --color-info: var(--info);
  --color-on-info: var(--on-info);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-context: var(--chart-context);
  --color-chart-grid: var(--chart-grid);

  --font-sans: var(--font-inter), system-ui, sans-serif;
}

@theme {
  --radius-*: initial;
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;

  --shadow-*: initial;
  --shadow-sm: 0 1px 2px 0 rgb(17 17 17 / 0.05);
  --shadow-md: 0 4px 12px -2px rgb(17 17 17 / 0.08);

  --z-index-header: 20;
  --z-index-dropdown: 30;
  --z-index-modal: 50;
  --z-index-toast: 60;
}
```

**UI-6. Name a colour by purpose, not by appearance.** Use `primary`, never `black`. Use an existing purpose name first. A new one needs the owner's yes, and points to a colour already in the palette.

**UI-7. Gray text is for white backgrounds only.** `foreground-muted` on `surface-muted` has a contrast of 4.4, below the 4.5 that WCAG AA asks for. On a gray background, use `foreground`.

| Pair | Contrast | Use |
|---|---|---|
| `foreground` on white | 18.9 | All text |
| `foreground-muted` on white | 4.8 | Secondary text |
| `foreground-muted` on `surface-muted` | 4.4 | **Not allowed for text** |
| `border-strong` on white | 4.8 | Edge of inputs and selects |
| `border` on white | 1.3 | Dividers only. Never the only sign that something can be clicked |

**UI-8. Status is shown by shape, icon and word, never by shade.** `success` and `danger` are both nearly black, so people can't tell them apart as two filled boxes. The loudest look is kept for problems:

| Meaning | Look | Example |
|---|---|---|
| Problem, act now | Filled `danger` box, icon, word | Failed, Blocked |
| Needs attention | Filled `warning` box, icon, word | Stale, Warnings |
| In progress | `border-strong` outline, icon, word | Running |
| Healthy | No box: icon and word in normal text | Committed, Passed |
| Unknown | No box: icon and word in muted text | No run yet |

A page where everything is healthy looks calm. One failure is the darkest thing on it.

**UI-9. No one-off values.** No square brackets (`w-[347px]`) and no `style={{…}}` for design. The exception is a value known only while running, such as a bar's width or a point's position in a chart.

**UI-10. Light mode only for now.** If dark mode comes, it changes purpose names in `tokens.css` and nothing in the components.

---

## 3. Components

**UI-11. Each component lives in one file.** Every page imports that file. Never make the same component again under another name.

**UI-12. Search before you build:** `components/ui`, then `components/charts`, then `components/shared`, then the feature folder.

**UI-13. Add a variant, don't make a copy.** `<Button variant="quiet" size="sm" />`, not `<SmallGrayButton />`.

**UI-14. Basic elements exist only once, in `components/ui`:** Button, Input, Select, DateRange, Dialog, Card, Table, Pagination, Tabs, Tooltip, StatusBadge, Skeleton, EmptyState, ErrorState, Money, Ratio, Count, Duration and DateTime. Pages don't style a raw `<button>`, `<input>` or `<table>`.

**UI-15. Components in `ui` and `charts` only show what they receive.** They don't call the API and don't know what a pipeline or a policy is.

**UI-16. Share when the reason to change is the same.** Move something to a shared place the second time it is needed. Don't merge two things only because they look alike today.

**UI-17. One component, one job.** If it passes about 200 lines or collects many true/false options, split it.

**UI-18. `/styleguide` shows every `ui` and `charts` component with all its variants.** It exists in development only. A new component is added there in the same change.

---

## 4. Folders

```text
src/
├── app/                 pages and layouts only; small files that put features together
├── components/
│   ├── ui/              basic elements: Button, Table, StatusBadge …
│   ├── charts/          LineChart, BarChart, SmallMultiples, Sparkline
│   └── shared/          used by many features: AppShell, PageHeader, FreshnessNote
├── features/            one folder per area: overview, pipelines, quality, streaming,
│                        datasets, revenue, claims, delinquency, customers
├── lib/                 API client, formatting of money, numbers and time
│   └── api/generated/   types made from the contract; never edited by hand
├── config/              env, routes, limits, metrics
├── messages/            en.json
└── styles/              tokens.css
```

The stand-in API server is outside `src/`, in `mock-api/` (UI-26).

**UI-19. Imports go one way:** `app` → `features` → `components` → `lib` and `config`.

**UI-20. A feature doesn't import from another feature.** What two features need moves to `components/shared` or `lib`.

**UI-21. One naming style.** Files `run-table.tsx`, components `RunTable`, hooks `useRuns`. No `Table2`, `NewCard` or `temp`.

---

## 5. Getting data

**UI-22. The frontend talks to `data-api-service` only.** It never connects to Trino, PostgreSQL, Airflow, Prometheus or the object store, and never calls the four source services.

**UI-23. Types come from the contract.** Generate them from `contracts/data-api-v1.yaml`. Never type an API answer by hand.

**UI-24. One API client, on the server.** Every call goes through `lib/api`, which runs on the Next.js server and adds the API key. No `fetch()` in a component.

**UI-25. Don't invent an endpoint or a field.** If a page needs something the contract doesn't have, add it to the "Missing from the API" list in [PLAN.md](docs/PLAN.md) and stop that page.

**UI-26. Sample data never lives inside the site.** It comes from the stand-in server in `mock-api/`, which follows the contract's types and marks every answer as sample data. The site shows a "Sample data" bar whenever it sees that mark. No file in `src/` may hold sample numbers.

**UI-27. Every part that loads data handles five cases:** loading, empty, error, stale and success. One broken part doesn't blank the whole page.

**UI-28. Show errors by status and type.** The API answers with RFC 9457 `problem+json`. Match it to our own message with a next step. Never show a stack trace or raw server text.

| Answer | The page says |
|---|---|
| `401`, `403` | This key may not see this data |
| `404` | Not found, with the id that was asked for |
| `400` | Which filter is wrong, next to that filter |
| `503` | The data service can't answer right now. Try again |
| `200` with a stale `Warning` header | The data, plus the stale notice of UI-31 |

**UI-29. Automatic refresh is for running things only.** Pipeline and streaming status refresh on the interval in `limits.ts` and pause while the tab is hidden. Gold data is published once a day, so it doesn't refresh by itself. A refresh never moves the page or clears a filter.

---

## 6. Showing numbers honestly

**UI-30. The frontend never calculates a business number.** Totals, rates, averages, percentiles, loss ratio and overdue days come from the API. Adding up a column in the browser is how two screens end up with two different revenues. Sorting, filtering and paging are done by the API too.

**UI-31. Every page with data says how fresh it is.** `<FreshnessNote />` under the title shows the as-of date and the last publish time from the API. Stale data gets a visible warning, and is still shown.

**UI-32. Every metric can explain itself.** Its label has a short definition behind an info button, with the dataset it comes from. The words match the [Gold data dictionary](docs/reference/gold.md) and spec §7.4.1.

**UI-33. Null is not zero.** A missing value shows "–", with the reason in the tooltip. For example, a loss ratio with no earned premium has no value. Never turn null into `0`, and never draw a line through a gap.

**UI-34. Show what was left out.** When the API reports excluded, orphaned or quarantined records, the page says how many.

**UI-35. One way to format each kind of value,** from `components/ui`:

| Kind | Component | Example |
|---|---|---|
| Money | `<Money />` | `$1,234.50`. USD, always two decimals in tables |
| Large money in a headline | `<Money compact />` | `$1.2M`, exact value in the tooltip |
| Ratio | `<Ratio />` | `0.6231` is shown as `62.3%` |
| Count | `<Count />` | `157,665` |
| Duration | `<Duration />` | `4 min 12 s` |
| Date and time | `<DateTime />` | `2026-12-16 02:00 UTC` |

**UI-36. All times are UTC and say so.** The platform runs in UTC, so its months, as-of dates and schedules are UTC. Showing local time would move payments into another month.

**UI-37. Keep the platform's own names.** A dataset is `customer_360`, a rule is `PAY-001`, a run id is shown in full or with a copy button. An engineer must be able to search for exactly what the screen shows.

---

## 7. Charts

**UI-38. Pick the form by the question.**

| Question | Form |
|---|---|
| What is it now? | One large number, with its as-of date |
| How did it change over time? | Line |
| Which is bigger? | Horizontal bars, sorted, starting at zero |
| How does each type change over time? | Small multiples: one small chart per type, all with the same scale |
| What are the exact values? | Table |

No pie, gauge, 3D or stacked area.

**UI-39. One plot holds at most two series:** `chart-1` for the main one and `chart-2` for the comparison. There are five policy types, and five grays can't be told apart, so types go in small multiples.

**UI-40. Name the series on the chart.** Write the name at the end of the line or next to the bar, in text colour. Two lines also differ in style: solid and dashed. `chart-context` is too faint to stand alone, so it is used only for marks that have a label.

**UI-41. One scale per chart.** Never two y-axes. Two measures with different units are two charts.

**UI-42. Every chart can be read without seeing it.** It has a title that says what it shows, a hover and keyboard tooltip with exact values, and a "View as table" switch.

**UI-43. Charts are quiet.** Thin marks, a few light grid lines, no border, no shadow, no gradient, no entrance animation.

---

## 8. Tables

**UI-44. Numbers line up on the right** with equal-width digits. Text lines up on the left.

**UI-45. The header stays visible while scrolling,** and shows which column is sorted.

**UI-46. Long tables are paged by the API.** The page says how many rows there are when the API gives a total.

**UI-47. The address holds the state.** Filters, sorting and page number are in the URL, so a link opens the same view. Personal data never goes in the URL; a customer is addressed by id only.

---

## 9. One consistent, clean design

**UI-48. Every page uses the same shell.** `AppShell` sets the side menu, page width, title position and spacing. A page doesn't set its own.

**UI-49. One page answers one question,** written in its title area. The answer is the easiest thing to see. Details are below it.

**UI-50. The same thing looks the same everywhere.** Loading is `Skeleton`, empty is `EmptyState`, failure is `ErrorState`, freshness is `FreshnessNote`, and filters sit in one row above the content.

**UI-51. Keep the design limited.**

| Part | Limit |
|---|---|
| Font | Inter. A system monospace font for ids and code only |
| Text sizes | At most four on one page |
| Borders, shadows, backgrounds | Never all three on one item |
| Icons | One set, one line style, no emoji |
| Movement | Short, with a purpose, and off when the user asks for reduced motion |

**UI-52. Keep text short and real.** A button says what happens: "Show failed runs", not "Submit". No "Lorem ipsum", invented figures or "coming soon".

**UI-53. Use the glossary's words.** The [spec's glossary](docs/reference/spec-extract.md) (§19) and the data dictionary decide the term. If one page says "run", no page says "job execution".

**UI-54. Don't guess the design.** Look in this document, then `/styleguide`, then existing pages. If the answer isn't there, ask the owner, with two or three choices and a recommendation. An approved answer is added here first, then used.

---

## 10. TypeScript and code

**UI-55. Strict TypeScript.** No `any`, no `@ts-ignore`, and no unexplained `as`.

**UI-56. Server components by default.** Use `'use client'` only for parts that need clicks, typing or hover, and keep them small.

**UI-57. Ask before adding a package.** Don't add one for something a few lines can do.

**UI-58. No dead code.** No commented-out code, unused files or forgotten `console.log`.

---

## 11. For every user

**UI-59. Desktop first, and nothing breaks on a phone.** Engineers work on wide screens, so design for 1280 px, then check 768 px and 375 px. On a phone, a wide table scrolls inside its own box and the page doesn't.

**UI-60. Everyone can use it.** Everything works with a keyboard, focus is visible, inputs have labels, and contrast meets WCAG AA.

**UI-61. English only, in one file.** All text is in `messages/en.json`, so another language can be added without touching components.

---

## 12. Security

**UI-62. The API key never reaches the browser.** It is a server setting. Nothing that starts with `NEXT_PUBLIC_` may hold a secret, because anyone can read it.

**UI-63. Personal data is shown as the API sends it.** Masked stays masked. It is never logged, stored in the browser, put in a URL or added to a page title.

**UI-64. Read-only.** The frontend has no button that changes data, starts a pipeline or runs SQL.

**UI-65. Hiding is not security.** The Data API must refuse what a role may not see.

**UI-66. No raw HTML from data.** `dangerouslySetInnerHTML` is not allowed. Error messages and quarantined values can contain anything.

---

## 13. How the rules are checked

The computer checks what it can. These checks exist **before the first real page**, and run in CI on every change.

| Check | Rules |
|---|---|
| TypeScript strict build | UI-1 (statuses), UI-23, UI-55 |
| Generated types match the contract | UI-23, UI-25 |
| Tailwind's ready-made colours turned off | UI-4 |
| Lint: colour codes, square brackets, text written in components | UI-1, UI-9, UI-61 |
| Lint: import direction; `fetch` and `process.env` outside their home | UI-2, UI-19, UI-20, UI-24 |
| Nothing in `src/` imports from `mock-api/`; the browser files contain no API key | UI-26, UI-62 |
| Unit tests for formatting, including null, zero, negative and very large values | UI-33, UI-35, UI-36 |
| Component tests for the five loading cases | UI-27 |
| Accessibility tests, and browser tests at three sizes | UI-42, UI-59, UI-60 |
| Screenshot tests of `/styleguide` and the main pages | UI-8, UI-48, UI-50 |

A reviewer checks the rest. Don't turn a check off to make a change pass.

## 14. Questions before finishing a change

- [ ] Did I search for an existing component first?
- [ ] Does every number come from the API, with its as-of date on the page?
- [ ] Do null, zero, empty, error and stale each look right?
- [ ] Can someone who sees only shapes and words tell failed from healthy?
- [ ] Are all colours, texts, addresses and limits used by name?
- [ ] Does it work with a keyboard, and at 1280, 768 and 375 px?
- [ ] Did I guess any design or any field? If yes, ask the owner.
- [ ] Do all checks pass?

## 15. What differs from Psara

| Topic | Psara | This project | Why |
|---|---|---|---|
| Colours | White, black, gray | **The same values** | Owner's decision |
| Extra purpose names | – | `border-strong`, `chart-*` | Inputs and charts need them; they reuse Psara's grays |
| Screen size | Phone first | Desktop first | Engineers compare wide tables |
| Language | Khmer and English | English only | Every document and data name here is English |
| Time | Cambodia time | UTC | The platform's months and schedules are UTC |
| Loading cases | Four | Five, with "stale" | The Data API can answer with older data (spec §7.6) |
| Layer names | `--z-modal` | `--z-index-modal` | Tailwind creates no class from `--z-modal` |
| Khmer font | Noto Sans Khmer | Not loaded | English only |
