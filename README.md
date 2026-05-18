# HireBlue Lion

> **Predictive AI-powered staffing platform for skilled trades.**
> Compliance-first matching engine for electricians, plumbers, HVAC technicians, welders, and CDL drivers.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15.1-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.1-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.15-2D3748)](https://www.prisma.io/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## Why HireBlue Lion

HireBlue Lion is **not a job board**. It's a predictive placement platform that uses a **6-factor weighted matching algorithm** combined with **psychometric quadrant assessments** to predict candidate-employer fit with 0–100% compatibility scores.

Built for staffing agencies and recruiters working in the skilled trades market, it orchestrates the complete hiring workflow — sourcing, matching, placement, MSA management, and invoicing — with built-in license/certification compliance tracking.

### The Matching Engine

| Factor | Weight | What it measures |
|---|---|---|
| **Motivation alignment** | 45% | Quadrant psychometric fit (intrinsic, growth, stability, switching) |
| **Wage compatibility** | 20% | Salary expectations vs. offer range |
| **Commute feasibility** | 15% | Distance / drive time from ZIP centroids |
| **Shift compatibility** | 10% | Schedule availability (overtime, weekends, nights) |
| **Certifications** | 5% | License & cert matching |
| **Hiring urgency** | 5% | Urgency tier alignment |

---

## Features

### Candidates
- Self-registration with multi-step trade-specific onboarding
- Quadrant psychometric assessment (16 questions across 4 motivation dimensions)
- AI-ranked job recommendations with match-score breakdown
- Saved jobs, application tracking, interview scheduling
- Quad Resume PDF generation with quadrant radar chart
- Google Calendar integration

### Employers
- Company registration with MSA (Master Service Agreement) workflow
- Job posting with trade-specific requirements (licenses, shifts, certs)
- Company-culture quadrant assessment
- AI-ranked candidate pipeline with explainable match scores
- Invoice generation on placement (percentage-of-comp or flat-fee)

### Recruiters
- **Market Heatmap** — interactive 100×60+ matrix of candidate-employer matches
- Drag-and-drop **placement pipeline** (Kanban)
- One-Pager PDF generation for candidates and employers
- Commission tracking and performance analytics
- Introduction workflow with score-based justification

### Admins
- User management for all roles
- Recruiter/admin invitation system with token registration
- System-wide analytics dashboard
- Trade configuration and matching-weight overrides
- Compliance export and audit tooling

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript 5.9, Tailwind CSS 3.4, Sass |
| **State** | Redux Toolkit, React Redux |
| **UI** | Ant Design 5, Headless UI, Heroicons, Chart.js, Recharts |
| **Backend** | Next.js API Routes (Node.js), Socket.io |
| **Database** | PostgreSQL + Prisma ORM 6.15 |
| **Auth** | NextAuth.js 4 (Prisma adapter) |
| **Email** | SendGrid |
| **Storage** | Vercel Blob |
| **Integrations** | Google Maps API, Google Calendar API |
| **Testing** | Jest 30, Testing Library, jsdom |
| **PDF** | jsPDF, jspdf-autotable, pdf-lib, html2canvas |

---

## Quick Start

### Prerequisites

- **Node.js** 18.x or 20.x LTS
- **PostgreSQL** 14+
- **npm** (or `yarn` / `pnpm`)

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/agile-AI-prods/HireBlue_PLATINUM.git
cd HireBlue_PLATINUM

# 2. Install dependencies (runs `prisma generate` automatically)
npm install

# 3. Configure environment variables
cp .env.example .env.local
# then edit .env.local with your values

# 4. Apply the database schema
npx prisma migrate deploy

# 5. (Optional) Open Prisma Studio to inspect the DB
npx prisma studio

# 6. Start the dev server
npm run dev
```

The app will be running at **http://localhost:3000**.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run Jest test suite |
| `npm run test:watch` | Watch-mode tests |
| `npm run test:coverage` | Coverage report |
| `npm run build:analyze` | Bundle-size analysis |
| `npm run css:purge` | Run PurgeCSS analysis |

---

## Environment Variables

See [.env.example](.env.example) for the full list. The essentials:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/hireblue

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<random 32+ char string>

# Email (SendGrid)
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=

# Google APIs
GOOGLE_MAPS_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Admin bootstrap (used to seed the first admin user)
DEFAULT_ADMIN_EMAIL=
DEFAULT_ADMIN_PASSWORD=
```

> **Never commit `.env.local` or any file containing real credentials.**
> Generate a fresh `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

---

## Project Structure

```
app/                          # Next.js App Router
  (others)/                   # Public pages (login, register, about, etc.)
  admin/                      # Admin portal
  candidates-dashboard/       # Candidate portal
  employers-dashboard/        # Employer portal
  recruiters-dashboard/       # Recruiter portal (heatmap, pipeline, analytics)
  api/                        # 40+ API route groups

components/                   # Reusable UI components
  matching/                   # MarketHeatmap, MatchScoreDetail, MatchVisualizer
  pdf/                        # PDF generation components
  dashboard-pages/            # Role-specific dashboard sections

lib/                          # Core libraries
  matching/                   # 6-factor match algorithm
  auth.ts, admin-auth.ts      # NextAuth setup
  prisma.ts                   # Prisma client singleton
  email.ts, sendgrid.ts       # Email templates
  geocoding.ts                # Google Maps API
  pdf/                        # PDF generators

prisma/
  schema.prisma               # 30+ domain models

data/                         # Static data (assessment questions, trades)
__tests__/                    # Jest test suites
```

---

## Domain Model (High Level)

- **Users & Roles** — `User`, `Candidate`, `Employer`, `Recruiter`
- **Hiring** — `Job`, `Application`, `MatchScore`, `SavedJob`, `Introduction`, `Placement`
- **Assessment** — `AssessmentResponse`, `TradeConfiguration`, `TradeWeightOverride`, `MatchConfiguration`
- **Profile** — `Document`, `Education`, `Experience`, `Skill`, `Certification`, `Award`
- **Operations** — `MSA`, `Invoice`, `Notification`, `MarketHeatmapData`, `ZipCentroid`, `ProviderLicense`

See [prisma/schema.prisma](prisma/schema.prisma) for the authoritative schema.

---

## Testing

```bash
npm test                    # full run
npm run test:watch          # watch mode
npm run test:coverage       # coverage report
```

Tests live in [__tests__/](__tests__/) and use Jest 30 with `jest-environment-jsdom`. See [jest.config.js](jest.config.js) for coverage paths and ignored directories.

---

## Roadmap

Current status snapshots live in [ReadMe/HIREBLUE_PROJECT_STATUS_AND_ROADMAP.md](ReadMe/HIREBLUE_PROJECT_STATUS_AND_ROADMAP.md) and [PROJECT_STATUS_VS_EXCEL_VISION.md](PROJECT_STATUS_VS_EXCEL_VISION.md). Highlights of what's planned:

- Batch PDF export (ZIP packaging across candidates)
- Employer-centric pipeline view
- Admin UI for trade-specific weight overrides
- Automated heatmap refresh scheduler
- Background match-recalculation jobs
- E2E test suite (Playwright)

---

## Contributing

We welcome contributions of all kinds. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

- **Bug reports** — open an issue using the bug template
- **Feature requests** — open an issue using the feature template
- **Security issues** — see [SECURITY.md](SECURITY.md) (do **not** open a public issue)

---

## License

[MIT](LICENSE) © HireBlue Lion contributors

---

## Acknowledgements

Built on the shoulders of the Next.js, Prisma, NextAuth, and the wider open-source community.
