# Costa Vista — Enterprise Finance DSA CRM (Phase 1)

[![Technology](https://img.shields.io/badge/Stack-React%2019%20%7C%20TypeScript%20%7C%20Vite%20%7C%20Tailwind%20v4-blue)](https://react.dev)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20Prisma%20ORM-indigo)](https://prisma.io)
[![Design](https://img.shields.io/badge/UI%2FUX-Stripe%20%2F%20Linear%20Fintech%20Design-navy)](#design-system)

Costa Vista is a production-quality enterprise Finance Direct Selling Agent (DSA) CRM built specifically for financial services firms, DSA brokerages, and loan sourcing channels. 

This is not a generic CRM. It models the complete Indian finance DSA workflow:
$$\text{Lead Capture} \rightarrow \text{Qualification} \rightarrow \text{Documents Pending} \rightarrow \text{Documents Verified} \rightarrow \text{Logged In} \rightarrow \text{Sanctioned} \rightarrow \text{Disbursed} \rightarrow \text{Payout}$$

---

## 1. Phase 1 Delivered Features

### 🏢 Core Application & Shell
- **Stripe / Linear-Grade Fintech Design**: Deep navy sidebar (`#14213D`), neutral surfaces (`#F7F8FA`), slate typography, and restrained blue accents.
- **Collapsible Navigation**: Persistent responsive sidebar with section grouping, live lead count badges, overdue alerts, and Indian Financial Year indicator (`FY 2024–25`).
- **Global Header**: Breadcrumb tracking, global search across names, phone numbers, and lead IDs, notification stream, and active role switcher.

### 🔐 Authentication & Role-Based Access Control (RBAC)
- **7 Distinct Organizational Roles**:
  1. **Super Admin**: Complete organizational access, data deletion, and administration.
  2. **Manager**: Team oversight, pipeline tracking, and escalation management.
  3. **Telecaller**: Inside sales lead qualification, customer profile intake, and callback logs.
  4. **Operations Executive**: Credit desk login, LAN tracking, and sanction updates.
  5. **Accounts Executive**: Disbursed file reconciliation and commission ledger.
  6. **Field Staff**: Field verification and site inspections.
  7. **Channel Partner / Connector**: Sourced file submission and status tracking.
- **One-Click Demo Role Switcher**: Switch roles on the fly from the top bar or settings to test role-specific views.

### 📊 Executive KPI Dashboard
- **Dynamically Derived Metrics** (zero hardcoded stats):
  - Total Leads, New Leads Today, Qualified Files, Active In-Progress Files, Converted (Disbursed), Conversion Rate (%), and Total Disbursed Volume in INR.
- **Interactive Recharts Visualizations**:
  - Daily Lead Sourcing Trend (14-day AreaChart)
  - 9-Stage Pipeline Distribution (horizontal BarChart)
  - Loan Product Mix (Donut PieChart)
  - Team Conversion Yield by Employee (BarChart)
- **Operational Escalation Widgets**:
  - Aging / Stuck Files Alert (flags files in current stage for $\ge 10$ days)
  - High-Priority & Urgent Files Queue
  - Upcoming and Overdue Follow-ups Queue
  - Live Chronological Audit Activity Stream

### 📁 Lead Master Management (Full CRUD)
- **Data Table View** (powered by `@tanstack/react-table`):
  - Columns: Lead ID, Borrower, Loan Product, Required Amount (₹), Current Stage, Priority, Assigned Staff, Created Date, and Action Bar.
  - Multi-column sorting, pagination, and instant client-side search.
  - Multi-dropdown filters for Stage, Loan Product, Priority, Source, and Assigned Staff.
- **Validation & Duplicate Protection**:
  - Form validation with Zod schemas and React Hook Form.
  - **Duplicate Mobile Detection**: Real-time warning if an incoming lead mobile matches an existing borrower.
  - Lead reassignment modal and archive confirmation dialog.

### 📌 Interactive Drag-and-Drop Kanban Pipeline
- **9 Sequential Workflow Stages**:
  `Lead Capture` $\rightarrow$ `Qualified` $\rightarrow$ `Documents Pending` $\rightarrow$ `Documents Verified` $\rightarrow$ `Logged In` $\rightarrow$ `Sanctioned` $\rightarrow$ `Disbursed` $\rightarrow$ `Rejected` $\rightarrow$ `Lost`
- Smooth drag-and-drop powered by `@hello-pangea/dnd`.
- **Mandatory Rejection / Loss Reason**: Dropping a card into *Rejected* or *Lost* triggers an audit dialog requiring an explicit explanation before the stage can transition.
- Immediate statistical updates to the KPI dashboard upon drop.

### 👤 Customer Master Profiles
- Directory of 20 unique borrower profiles with Indian phone numbers, PIN codes, and bureau CIBIL ranges (`800+`, `750-800`, `700-750`, etc.).
- Sliding drawer preview showing borrower residency, net monthly income, employment classification, and linked loan files.

### ⏰ Follow-up & Task Management
- Tabs: **Today's Queue**, **Overdue Reminders**, **Upcoming**, **Completed**, and **All Tasks**.
- Task scheduling modal with borrower link, interaction type (*Call*, *Meeting*, *Site Visit*, *Document Collection*), priority, and datetime.
- Complete task action recording timestamp and outcome resolution note.

### 📜 Comprehensive Audit Activity Logging
- Immutable chronological activity stream logging every lead creation, reassignment, stage movement, customer edit, and follow-up completion.
- Filterable by entity domain (*Lead*, *Customer*, *Follow-up*, *User*, *System*) and team member.

### 🗄️ Relational Database Architecture (PostgreSQL + Prisma)
- Complete relational schema (`prisma/schema.prisma`) with models: `User`, `Role`, `Customer`, `Lead`, `FollowUp`, `Activity`, `LeadAssignment`, `LeadStatusHistory`, `Lender`, and `ChannelPartner`.
- Decimal-safe financial values (`Decimal(14, 2)`) for all Indian Rupee amounts.
- Initial PostgreSQL DDL migration script (`prisma/migrations/0_init/migration.sql`).
- Executable seed script (`prisma/seed.ts`).

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | React 19, TypeScript, Vite 8 |
| **Styling & Theme** | Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` directives), Inter typography |
| **Routing** | React Router DOM v7 |
| **State & Persistence** | Zustand v5 (`persist` middleware with LocalStorage hydration) |
| **Data Tables** | TanStack Table v8 (`@tanstack/react-table`) |
| **Charts & Analytics** | Recharts v3 (ResponsiveContainer, AreaChart, BarChart, PieChart) |
| **Forms & Validation** | React Hook Form v7, Zod v4, `@hookform/resolvers` |
| **Drag and Drop** | `@hello-pangea/dnd` |
| **Icons & Notifications** | Lucide React, `react-hot-toast` |
| **Backend API Server** | Node.js, Express v5, TypeScript (`tsx`) |
| **Database & ORM** | PostgreSQL 14+, Prisma ORM v5 (`@prisma/client`) |

---

## 3. Demo Credentials Matrix

Click any account on the login screen or use the quick switcher in the top bar:

| Role | Demo Email | Password | Name | Department / Team |
|---|---|---|---|---|
| **Super Admin** | `rajesh@costavista.in` | `admin123` | Rajesh Kumar | Executive Management |
| **Manager** | `priya@costavista.in` | `manager123` | Priya Sharma | Sales Management |
| **Telecaller** | `amit@costavista.in` | `sales123` | Amit Patel | Inside Sales |
| **Telecaller** | `sneha@costavista.in` | `sales123` | Sneha Reddy | Inside Sales |
| **Operations** | `vikram@costavista.in` | `ops123` | Vikram Singh | Credit & Bank Logins |
| **Accounts** | `rahul@costavista.in` | `accounts123` | Rahul Joshi | Disbursements & Accounts |
| **Field Staff** | `deepak@costavista.in` | `field123` | Deepak Verma | Field Verification |
| **Channel Partner** | `mohit@agarwalassoc.demo` | `partner123` | Mohit Agarwal | Agarwal Associates |

---

## 4. Getting Started & Installation

### Prerequisites
- Node.js 18.0.0 or higher
- npm 9.0.0 or higher

### Step 1: Install Dependencies
```bash
cd Costa_Vista
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```
Open your browser at [http://localhost:5173](http://localhost:5173).

### Step 3: Run the Backend Express API Server (Optional / Dual Mode)
```bash
npm run server
```
Runs at [http://localhost:4000](http://localhost:4000).

Health check:
```bash
curl http://localhost:4000/api/health
```

### Step 4: PostgreSQL Database Setup (When PostgreSQL is available)
1. Set your `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/costa_vista?schema=public"
   ```
2. Generate Prisma Client:
   ```bash
   npx prisma generate
   ```
3. Run the migrations:
   ```bash
   npx prisma migrate deploy
   ```
4. Seed the database:
   ```bash
   npm run prisma:seed
   ```

*Note on Local Development Fallback:* If a PostgreSQL database is not running, the application and Express server automatically fall back to the built-in, local memory store with full synthetic demo data.

---

## 5. Architectural Directory Layout

```
Costa_Vista/
├── prisma/
│   ├── schema.prisma                  # Complete PostgreSQL Prisma schema
│   ├── seed.ts                        # Seed script for 30 leads, 20 customers, 25 tasks, 50 logs
│   └── migrations/
│       └── 0_init/
│           └── migration.sql          # Raw PostgreSQL DDL migration
├── server/
│   ├── index.ts                       # Express REST API application
│   ├── db.ts                          # Dual DB wrapper (Prisma or Local In-Memory)
│   ├── middleware/
│   │   ├── auth.ts                    # RBAC authorization & JWT/Session middleware
│   │   └── errorHandler.ts            # Centralized API error handler
│   └── routes/
│       ├── auth.routes.ts             # Auth endpoints (/api/auth/login, /api/auth/me)
│       ├── leads.routes.ts            # Lead CRUD, stage patch, duplicate check
│       ├── customers.routes.ts        # Customer master records
│       ├── followups.routes.ts        # Follow-up scheduling & resolution
│       ├── activities.routes.ts       # Audit event retrieval
│       └── dashboard.routes.ts        # Dynamic KPI computation
├── src/
│   ├── types/
│   │   └── index.ts                   # Core TypeScript domain interfaces
│   ├── data/
│   │   └── index.ts                   # 30 synthetic leads, 20 customers, 25 follow-ups, formatters
│   ├── store/
│   │   └── index.ts                   # Zustand store with persistence & CRUD operations
│   ├── layouts/
│   │   └── MainLayout.tsx             # Deep navy collapsible sidebar & header navigation
│   ├── components/
│   │   └── ui/
│   │       ├── KPICard.tsx            # KPI metric cards with trends & icons
│   │       ├── StatusBadge.tsx        # Pill badges with status dots
│   │       ├── DataTable.tsx          # Reusable TanStack data table
│   │       ├── Modal.tsx              # Accessible dialog overlay
│   │       ├── ConfirmDialog.tsx      # Confirmation dialog with mandatory reason support
│   │       ├── Drawer.tsx             # Sliding profile inspection sheet
│   │       ├── EmptyState.tsx         # Empty state placeholder
│   │       └── LoadingSkeleton.tsx    # Pulse loading animations
│   ├── pages/
│   │   ├── LoginPage.tsx              # Split-panel enterprise login with demo accounts
│   │   ├── Dashboard.tsx              # Executive KPI dashboard & Recharts
│   │   ├── LeadManagement.tsx         # Full CRUD lead table with Zod validation
│   │   ├── LeadPipeline.tsx           # Drag-and-drop Kanban board (9 stages)
│   │   ├── LeadDetail.tsx             # Multi-tab deep lead dossier
│   │   ├── Customers.tsx              # Borrower master database & profile drawer
│   │   ├── FollowUps.tsx              # Follow-up task queues & completion modal
│   │   ├── ActivityLog.tsx            # Chronological audit timeline
│   │   ├── UsersRoles.tsx             # Staff directory & RBAC permission matrix
│   │   ├── Settings.tsx               # Demo data reset & system metadata
│   │   └── PlaceholderPage.tsx        # Clean roadmap view for future Phase 2 modules
│   ├── App.tsx                        # Router configuration & protected routes
│   ├── index.css                      # Tailwind v4 theme & Inter typography
│   └── main.tsx                       # React DOM root entry
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 6. Phase 1 vs Phase 2 Scope Demarcation

| Capability | Phase 1 (Delivered & Verified) | Phase 2 (Roadmap Architecture) |
|---|---|---|
| **Lead Sourcing & CRUD** | Fully functional with Zod validation | Bulk CSV/Excel importer |
| **Pipeline Workflow** | Interactive drag-and-drop with mandatory reasons | Automated aging SLAs & webhook alerts |
| **Borrower Master** | 20 master profiles + mobile duplicate check | Aadhaar/PAN OCR & Digilocker API |
| **Task Management** | 5 queue tabs with resolution logs | Automated WhatsApp API trigger |
| **Audit Stream** | 50 chronological activity logs | CloudWatch / Datadog log export |
| **Lenders & Logins** | 8 sample lenders & file cross-referencing | Multi-bank parallel login API sync |
| **Disbursements & Payouts** | Data models & roadmap placeholder screens | Automated payout calculator & GST ledger |
| **Database** | PostgreSQL schema, DDL migration & Prisma seed | Production AWS RDS / Supabase deployment |
| **Field Staff & Attendance** | Role & data structure | Browser GPS camera check-in & geofencing |

---

## 7. License & Credits

Built as a specialized Finance DSA CRM prototype. Designed with enterprise fintech principles inspired by modern banking dashboards.
