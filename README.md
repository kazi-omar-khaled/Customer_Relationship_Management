# CRM SaaS — Lead Tracking & Pipeline Management

A production-ready, multi-tenant CRM built with the MERN stack — similar to HubSpot, Salesforce, Zoho CRM, and Pipedrive.

## Modules

### Lead Tracking
- Full CRUD, search, filters, sorting, pagination
- Notes, activity timeline, tags
- CSV import/export, bulk actions
- Archive/restore, dashboard stats, follow-up reminders

### Pipeline Management
- Custom pipelines with configurable stages
- Kanban board with drag-and-drop (`@dnd-kit`)
- Deal CRUD with lead linking
- Notes, attachments, activity timeline
- Sales forecast (weighted pipeline), analytics
- Close deals (Won/Lost), bulk actions

### Email Integration
- SMTP accounts, compose/send/draft/schedule
- Templates + merge variables
- Email analytics and CRM linking

### Activity Timeline
- Centralized immutable audit log (`CrmActivity`)
- Auto-logging from Leads, Deals, Pipelines, Emails, Auth
- Global / entity / user timelines
- Realtime Socket.IO updates
- Analytics, CSV/JSON export, pin/bookmark, admin delete

### Sales Reports & Analytics
- Executive dashboard with KPI cards, trend indicators, and toggleable widgets
- Lead, Pipeline, Revenue, Sales Rep, Forecast, Activity, and Email reports
- Custom reports with filters; save / favorite / share / duplicate
- Goals tracking and scheduled report configs (admin/manager)
- Recharts (line, bar, area, pie, donut, funnel, stacked)
- Date presets + multi-filters; CSV/JSON export; drill-down into CRM lists
- Aggregations over existing Lead / Deal / Email / CrmActivity collections (same MongoDB)
- Role scope: admin (full), manager (team), sales (personal)

## Tech Stack

**Frontend:** React, React Router, Axios, React Hook Form, React Hot Toast, React Icons, Tailwind CSS, @dnd-kit, Recharts, date-fns

**Backend:** Express, MongoDB, Mongoose, JWT, bcrypt, express-validator, multer, json2csv, date-fns

## Getting Started

```bash
# Backend
cd server && npm install && npm run seed && npm run dev

# Frontend (new terminal)
cd client && npm install && npm run dev
```

Open **http://localhost:3000** — login with `admin@crm.com` / `admin123`

## API Endpoints

### Leads
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | /api/leads | List / Create |
| GET/PATCH/DELETE | /api/leads/:id | Read / Update / Delete |
| PATCH | /api/leads/archive/:id, /restore/:id | Archive / Restore |
| GET | /api/leads/stats/dashboard | Lead dashboard |

### Pipelines & Stages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | /api/pipelines | List / Create |
| GET/PATCH/DELETE | /api/pipelines/:id | CRUD |
| GET/POST | /api/stages | List / Create |
| PATCH | /api/stages/reorder | Reorder stages |
| PATCH/DELETE | /api/stages/:id | Update / Delete |

### Deals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | /api/deals | List / Create |
| GET | /api/deals/kanban | Kanban board data |
| GET/PATCH/DELETE | /api/deals/:id | CRUD |
| PATCH | /api/deals/move/:id | Move deal to stage |
| PATCH | /api/deals/close/:id | Mark Won/Lost |
| PATCH | /api/deals/archive/:id, /restore/:id | Archive / Restore |
| GET | /api/deals/stats/dashboard | Sales analytics |
| POST/GET | /api/deals/:id/notes | Deal notes |
| POST/GET | /api/deals/:id/attachments | File attachments |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reports/dashboard | Full executive dashboard |
| GET | /api/reports/kpis | KPI cards + trends |
| GET | /api/reports/leads | Lead reports |
| GET | /api/reports/pipeline | Pipeline / funnel reports |
| GET | /api/reports/revenue | Revenue reports |
| GET | /api/reports/sales-reps | Reps + leaderboards |
| GET | /api/reports/forecast | Weighted forecast |
| GET | /api/reports/activities | Activity reports |
| GET | /api/reports/emails | Email performance |
| GET | /api/reports/export | Export CSV/JSON |
| POST/GET/PATCH/DELETE | /api/reports/custom | Custom saved reports |
| POST | /api/reports/custom/run | Run unsaved custom report |
| GET/POST | /api/reports/goals | Goals (create: admin/manager) |
| GET/POST | /api/reports/schedules | Scheduled reports |

## Environment Variables

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```
