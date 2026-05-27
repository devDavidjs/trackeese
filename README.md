# 🌱 Trackeese

**Build habits. Track progress. Stay consistent.**

No accounts. No cloud. No subscriptions. Trackeese is a local-first habit tracker that lives entirely on your machine — your data stays yours.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite)

---

## Features

- **Habit tracking** — daily, weekly, or custom-day schedules; counter habits with configurable targets
- **Streak tracking** — current and longest streak per habit, auto-updated on each log
- **Statistics** — 365-day completion heatmap, weekly/monthly trend charts, category breakdown donut
- **Goals** — set a completion target for any habit by a deadline; auto-completes when reached
- **Categories** — group habits with custom icons and colours
- **Multi-profile** — create as many local profiles as you want; switch instantly with no sign-up
- **XP & levels** — earn XP for completing habits; level up as you build consistency
- **Export / Import** — full JSON backup and restore per profile
- **i18n** — English and French, switchable from Settings
- **Theme** — light, dark, and system (auto) modes

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 App Router |
| Language | TypeScript 5 |
| Database | SQLite via Prisma 7 + `@prisma/adapter-better-sqlite3` |
| Auth | next-auth v5 (profile-as-session pattern) |
| UI | shadcn/ui on `@base-ui/react`, Tailwind CSS v4 |
| Charts | Recharts |
| Forms | react-hook-form + Zod |
| i18n | next-intl v4 (cookie-based, no URL prefix) |
| State | Zustand (UI only) + React Server Components for data |

---

## Prerequisites

- **Node.js** 20+
- **npm** 10+ (or pnpm/yarn)

No external services, no database server, no API keys.

---

## Getting started

```bash
# 1. Clone the repository
git clone <repo-url>
cd trackeese

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local — generate NEXTAUTH_SECRET with:
#   openssl rand -base64 32

# 4. Push the database schema
npx prisma db push

# 5. (Optional) Seed with demo data
npx tsx prisma/seed.ts

# 6. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. On first run you will be prompted to create a profile.

---

## Environment variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite file path — default `file:./dev.db` |
| `NEXTAUTH_SECRET` | Random secret for session signing — generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | App URL — `http://localhost:3000` for local dev |

---

## Project structure

```
trackeese/
├── app/
│   ├── (app)/              # Protected app routes
│   │   ├── page.tsx        # Dashboard
│   │   ├── habits/
│   │   ├── categories/
│   │   ├── stats/
│   │   ├── goals/
│   │   └── settings/
│   ├── select-profile/     # Profile picker / creation
│   └── api/                # Auth route handler
├── components/
│   ├── features/           # Domain-specific components
│   └── ui/                 # shadcn/ui primitives
├── lib/
│   ├── actions/            # Server Actions (Zod-validated, return { data, error })
│   ├── utils/              # Date helpers, class utils
│   └── prisma.ts           # Prisma singleton
├── messages/               # i18n message files (en.json, fr.json)
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── stores/                 # Zustand UI stores
└── types/                  # Shared TypeScript types
```

---

## Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npx prisma db push` | Sync schema to database |
| `npx prisma studio` | Open visual database browser |
| `npx tsx prisma/seed.ts` | Seed with sample data |
| `npx tsc --noEmit` | Type-check without emitting |

---

## Profiles

Trackeese is multi-profile. Each profile has its own habits, categories, goals, and stats — nothing is shared. You can:

- Create a new profile from the profile picker
- Switch profiles at any time via the sidebar avatar
- Export a profile to JSON for backup
- Import a JSON backup to restore or migrate data
- Delete a profile (this is irreversible and removes all associated data)

---

## Architecture notes

- **Server Actions** in `lib/actions/` are the only way data mutations happen — no REST API routes for mutations.
- **Server Components by default** — client components are used only when interactivity requires it.
- **All queries are scoped to the active `profileId`** — there is no mechanism for cross-profile data access.
- **next-intl without URL routing** — locale is stored in a `NEXT_LOCALE` cookie and the active profile's settings. URLs never contain `/en/` or `/fr/` prefixes.

---

## Adding a language

1. Add a new message file `messages/<locale>.json` mirroring the structure of `messages/en.json`
2. Add the locale to the `Locale` type in `types/index.ts`
3. Add an entry to `LOCALES` in `components/features/settings/locale-switcher.tsx`
4. Update the locale resolution logic in `i18n/request.ts`

---

## License

MIT
