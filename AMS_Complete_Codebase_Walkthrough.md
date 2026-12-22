# AMS (Attendance Management System & Labor Compliance Portal)
## Complete Project Understanding, Architecture, Codebase Walkthrough & Tech Stack Reference

---

## 1. Project Overview

### What is this project about?
**AMS (Attendance Management System & Labor Compliance Portal)** is a full-stack, enterprise-grade industrial workforce management system built specifically for contract labor administration, on-site biometric/QR attendance tracking, digital KYC verification, and statutory labor law compliance under Indian labor legislation (such as the Building and Other Construction Workers Act — BOCW, Factories Act, and Contract Labour Regulation & Abolition Act).

### What problem does it solve?
In industrial manufacturing facilities, construction projects, and large infrastructure sites:
1. **Contractor & Labor Disorganization:** Hundreds of contract laborers move between multiple independent labor contractors without standardized documentation, photo verification, or centralized KYC records.
2. **Ghost Workers & Time Leakage:** Proxy attendance and fabricated muster rolls lead to financial losses and legal liability.
3. **Complex Statutory Compliance:** Indian labor regulations mandate strict operational registers (Muster Roll Form II, Form 90/Form IX 90-Day Continuous Work Certificate for BOCW welfare cess benefits, Overtime Register, Fine Register, Damage/Loss Register, Advance Register, and Provident Fund (PF) Chalan returns). Calculating these manually across various contractor margins, daily wage rates, and deductions is labor-intensive and error-prone.
4. **Poor On-Site Network Connectivity:** Remote construction sites and basement entry gates frequently experience cellular dead zones, making purely cloud-dependent attendance systems fail.

AMS solves these challenges by providing:
- Multi-tenant role-based access control (**Admin**, **Supervisor**, **Contractor**).
- Centralized digital worker onboarding with Aadhaar, PAN, voter ID, photo, and background attestation records.
- Instant QR-code-based camera scanning for site check-in and check-out with an **offline-first IndexedDB synchronization queue**.
- Automated 90-day continuous attendance calculations with auto-generated bilingual (Marathi/English) statutory certificates.
- Automated payroll calculations, PF Chalans with statutory ceilings, and one-click PDF/CSV export.
- Background cron automation monitoring missing worker KYC, expiring contractor licenses (Shop Act, BOCW, WC Policy, Labour License), and gate mismatch anomalies.

### Intended Users & Roles
1. **System Administrator (ADMIN):** Full supervisory authority over all contractors, site supervisors, workers, wage categories, compliance records, system audit logs, and reports.
2. **Site Supervisor (SUPERVISOR):** Field manager who scans worker QR codes for check-in/check-out, marks daily attendance, logs gate movements, and verifies worker records.
3. **Labor Contractor (CONTRACTOR):** Restricted portal access to register and manage their own workforce, review worker attendance, track active insurance policies, and monitor compliance status.

---

## 2. Complete Project Structure

```
AMS project/
├── .archify/                         # Architecture snapshot documentation
├── .claude/                          # Claude Code workspace configuration & locks
├── ams_database_backup.sql           # Raw PostgreSQL DB dump for seeding/restores
├── AMS_Demo_Gap_Analysis.docx        # Product Gap Analysis specification
├── AMS_Master_PRD.docx               # Master Product Requirements Document
├── DEPLOYMENT.md                     # Deployment guide (Docker & bare-metal)
├── docker-compose.yml                # Multi-container orchestration (Postgres, Node, Nginx)
├── package.json                      # Workspace / root metadata
├── schema.prisma                     # Root-level schema snapshot (archival/reference)
├── schema-1.prisma                   # Secondary schema snapshot (archival/reference)
├── tunnel.log                        # Cloudflare tunnel logs for mobile HTTPS testing
│
├── client/                           # Frontend React (Vite) Single Page Application
│   ├── Dockerfile                    # Multi-stage Dockerfile (Node build -> Nginx Alpine)
│   ├── nginx.conf                    # Nginx reverse proxy configuration (/api & /uploads)
│   ├── package.json                  # Frontend dependencies & build scripts
│   ├── vite.config.js                # Vite build tool and development proxy configuration
│   └── src/
│       ├── main.jsx                  # Application bootstrap (DOM root, StrictMode, ErrorBoundary)
│       ├── App.jsx                   # Master routing configuration, lazy loading, role guards
│       ├── index.css                 # Global styling & Tailwind CSS v4 directives
│       ├── api/                      # Axios HTTP client & domain-specific API service modules
│       │   ├── axios.js              # Central Axios instance with Bearer token & 401 interceptors
│       │   ├── auth.js, workers.js, attendance.js, contractors.js, supervisors.js, ...
│       ├── components/               # Reusable UI component library
│       │   ├── AppShell.jsx          # Master application layout (Topbar, Sidebar, Responsive Drawer)
│       │   ├── Navbar.jsx            # Role-aware sidebar navigation links
│       │   ├── Topbar.jsx            # Header with user profile, unread notification badges, logout
│       │   ├── DataTable.jsx         # Generic tabular data viewer with search and pagination
│       │   ├── QrScannerModal.jsx    # ZXing-powered live video camera QR scanner
│       │   ├── OfflineQueueBadge.jsx # Live indicator & manual trigger for pending offline records
│       │   ├── FormField.jsx, Button.jsx, Modal.jsx, ConfirmDialog.jsx, ...
│       ├── context/                  # React Context providers
│       │   ├── AuthContext.jsx       # Authentication state, login, logout, profile hydration
│       │   └── ToastContext.jsx      # Global alert and notification banner system
│       ├── pages/                    # Routed page views (organized strictly by domain)
│       │   ├── auth/ (Login)
│       │   ├── dashboard/ (Dashboard, SupervisorDashboard, ContractorDashboard)
│       │   ├── workers/ (Workers, WorkerForm, WorkerView)
│       │   ├── attendance/ (Attendance, AttendanceForm, AttendanceView)
│       │   ├── contractors/ (Contractors, ContractorForm, ContractorView)
│       │   ├── supervisors/ (Supervisors, SupervisorForm, SupervisorView)
│       │   ├── verifications/ (VerificationList, VerificationForm)
│       │   ├── kyc/ (KycLookup)
│       │   ├── reports/ (MusterRoll, NinetyDaysForm, PfChalan, StatutoryRegisters, WorkerIdCard)
│       │   ├── damages/, fines/, accidents/, advances/, overtimes/, policies/, holidays/
│       │   └── activity/ (ActivityLog), notifications/ (Notifications), profile/ (ProfilePage)
│       ├── routes/
│       │   └── ProtectedRoute.jsx    # Auth token verification & role-based route guard
│       └── utils/
│           ├── offlineQueue.js       # IndexedDB persistence layer for offline attendance
│           ├── offlineSync.js        # Background replay & sync manager for cached submissions
│           ├── printExport.js        # jsPDF & html2canvas-pro document export helpers
│           ├── transliterate.js      # Indic script transliteration (English to Devanagari)
│           ├── devanagariDigits.js   # Conversion utility for Marathi numerical printing
│           └── validators.js         # Client-side input validation helpers
│
└── server/                           # Backend Node.js / Express REST API
    ├── Dockerfile                    # Containerization setup for Node 20 runtime
    ├── package.json                  # Backend dependencies, scripts, and allowScripts config
    ├── prisma/
    │   ├── schema.prisma             # Active, production Prisma ORM schema (521 lines)
    │   ├── seed.js                   # Database seeder (Admin, default users, roles)
    │   └── migrations/               # Immutable SQL migration history
    │       ├── 20260826161859_init/
    │       ├── 20260902171617_phase1_gap_fixes/
    │       ├── 20260902191856_form90_reference/
    │       ├── 20260902192439_notifications/
    │       ├── 20260904140235_add_contractor_scope_to_audit_log/
    │       └── 20261002183555_worker_verification/
    ├── uploads/                      # Local filesystem storage for uploaded files
    │   ├── workers/, contractors/, damages/, accidents/, policies/
    └── src/
        ├── server.js                 # HTTP listener & background job scheduler startup
        ├── app.js                    # Express app configuration, middleware pipeline, static routing
        ├── config/
        │   ├── env.js                # Environment variable parsing & validation
        │   ├── db.js                 # Singleton PrismaClient instance
        │   ├── payrollConstants.js   # Statutory PF ceiling, employee/employer rates, shift timings
        │   └── notificationConfig.js # Thresholds for license expiry and 90-day compliance
        ├── controllers/              # HTTP request parsing and response dispatchers
        ├── services/                 # Pure business logic and database interactions
        ├── routes/                   # Endpoint definitions, rate limiters, and middleware wiring
        ├── middlewares/
        │   ├── auth.js               # JWT authentication & requireRole RBAC guard
        │   ├── errorHandler.js       # Centralized error mapping (Zod, Prisma, Multer, ApiError)
        │   └── validate.js           # Generic Zod validation middleware
        ├── validators/               # Zod schemas for request validation
        ├── templates/
        │   └── form90Marathi.js      # Legal Marathi boilerplate text for BOCW Form 90
        ├── jobs/
        │   └── notificationJob.js    # Node-cron daily scheduled task (02:00 AM)
        └── utils/
            ├── ApiError.js           # Custom Operational Error class with HTTP status codes
            ├── asyncHandler.js       # Express async route wrapper catching Promise rejections
            ├── auditLog.js           # Audit trail logger writing snapshots to Prisma AuditLog
            ├── auditMessage.js       # Human-readable sentence generator from audit logs
            ├── codeGenerator.js      # Auto-sequencing utility (CON001, SUP001, WRK001)
            ├── dateRange.js          # UTC calendar and month range math
            ├── scope.js              # Multi-tenant contractor data scoping helper
            └── upload.js             # Multer disk storage and file validation engine
```

### Unused, Duplicate, or Archival Files Identified
- `schema.prisma` & `schema-1.prisma` at the project root: These are older snapshots of the database schema. The real, active schema used by Prisma CLI and the running application is strictly `server/prisma/schema.prisma`.
- `files.zip`: A compressed archive of sample assets/documents.
- `tunnel.log`: A local runtime log generated during Cloudflare Tunnel execution for mobile testing; safe to ignore or clean up in production.

---

## 3. Architecture and System Design

The system implements a **Decoupled Client-Server Architecture** utilizing a **Layered (N-Tier) Pattern** in the backend and a **Reactive Component Hierarchy with Context-driven State** on the frontend.

### High-Level System Architecture

```mermaid
graph TD
    ClientBrowser["Client Browser / Mobile PWA<br/>(React 19 + Vite + Tailwind CSS)"]
    NginxProxy["Nginx Reverse Proxy<br/>(Port 80 / 3000)"]
    ExpressServer["Express.js Server<br/>(Node 20 runtime - Port 5000)"]
    PostgreSQL[("PostgreSQL 16 Database")]
    LocalDisk["Disk Storage<br/>(uploads/)"]
    CronWorker["Node-Cron Scheduler<br/>(02:00 AM Daily)"]

    ClientBrowser -->|"HTTP / Web Traffic"| NginxProxy
    NginxProxy -->|"Static SPA Files"| ClientBrowser
    NginxProxy -->|"/api Proxy"| ExpressServer
    NginxProxy -->|"/uploads Proxy"| LocalDisk
    ExpressServer -->|"Prisma ORM (Connection Pool)"| PostgreSQL
    ExpressServer -->|"Multer File Writes"| LocalDisk
    CronWorker -->|"Triggers Compliance & License Scans"| ExpressServer
```

### Architectural Layering

```mermaid
flowchart TD
    subgraph Frontend["Frontend Layer (Client)"]
        UI["React Pages & Modals"]
        Ctx["Contexts (Auth, Toast)"]
        AxiosClient["Axios HTTP Client with Interceptors"]
        IDB["IndexedDB (Offline Queue)"]
    end

    subgraph Gateway["Gateway / Ingress Layer"]
        Nginx["Nginx Reverse Proxy"]
        RateLimiter["Express Rate Limiters (Global + Login Escalation)"]
    end

    subgraph Backend["Backend Layer (Server)"]
        Routes["Express Routers"]
        MW["Middlewares (auth, validate, errorHandler)"]
        Controllers["Controllers (HTTP Parsing)"]
        Services["Services (Business Logic & Wage Math)"]
        PrismaORM["Prisma Client ORM"]
    end

    subgraph Storage["Data & File Layer"]
        DB[(PostgreSQL)]
        FS["File System (/uploads)"]
    end

    UI --> Ctx
    UI --> AxiosClient
    UI -.->|"Network Offline"| IDB
    IDB -.->|"Auto-Flush on Reconnect"| AxiosClient
    AxiosClient --> Nginx
    Nginx --> RateLimiter
    RateLimiter --> Routes
    Routes --> MW
    MW --> Controllers
    Controllers --> Services
    Services --> PrismaORM
    Services --> FS
    PrismaORM --> DB
```

---

## 4. Complete End-to-End Application Flow

### Workflow A: Application Startup & User Authentication

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser
    participant Main as client/src/main.jsx
    participant App as client/src/App.jsx
    participant AuthCtx as client/src/context/AuthContext.jsx
    participant AuthApi as client/src/api/auth.js
    participant Server as server/src/app.js
    participant Limiter as server/src/routes/authRoutes.js
    participant AuthCtrl as server/src/controllers/authController.js
    participant AuthSvc as server/src/services/authService.js
    participant Prisma as server/src/config/db.js
    participant DB as PostgreSQL

    User->>Browser: Enters URL (http://localhost:3000)
    Browser->>Main: Loads bundle & mounts root DOM
    Main->>App: Executes App component
    App->>AuthCtx: Initializes AuthProvider
    AuthCtx->>Browser: Checks localStorage.getItem('ams_token')
    alt Token Exists
        AuthCtx->>AuthApi: getProfile()
        AuthApi->>Server: GET /api/auth/me (Bearer Token)
        Server->>AuthCtrl: me(req, res)
        AuthCtrl->>AuthSvc: getProfile(userId)
        AuthSvc->>Prisma: prisma.user.findUnique({ id })
        Prisma->>DB: SELECT * FROM "User"
        DB-->>AuthSvc: User record
        AuthSvc-->>AuthCtrl: Profile + Assigned Contractor
        AuthCtrl-->>Browser: 200 OK (User object)
        AuthCtx->>App: setUser(data), loading = false
        App->>Browser: Render protected route (Dashboard)
    else No Token Found
        AuthCtx->>App: setUser(null), loading = false
        App->>Browser: Render Login page (/login)
    end
```

### Workflow B: QR-Code Attendance Scan (Check-In / Check-Out)

```mermaid
sequenceDiagram
    autonumber
    actor Supervisor
    participant UI as client/src/components/QrScannerModal.jsx
    participant ClientAPI as client/src/api/attendance.js
    participant Axios as client/src/api/axios.js
    participant IDB as client/src/utils/offlineQueue.js
    participant Express as server/src/app.js
    participant Router as server/src/routes/attendanceRoutes.js
    participant MW as server/src/middlewares/auth.js
    participant Val as server/src/middlewares/validate.js
    participant Ctrl as server/src/controllers/attendanceController.js
    participant Svc as server/src/services/attendanceService.js
    participant Scope as server/src/utils/scope.js
    participant Audit as server/src/utils/auditLog.js
    participant DB as PostgreSQL

    Supervisor->>UI: Points camera at worker's QR code
    UI->>UI: ZXing library decodes raw string "AMS:WRK004"
    UI->>ClientAPI: scanAttendance({ code: "AMS:WRK004" })
    ClientAPI->>Axios: POST /api/attendance/scan

    alt Network Is Offline
        Axios-->>ClientAPI: Network Error
        ClientAPI->>IDB: enqueueAttendance({ payload, isScan: true })
        IDB-->>UI: Stored in IndexedDB (Status: Queued Offline)
    else Network Is Online
        Axios->>Express: POST /api/attendance/scan (Bearer JWT)
        Express->>Router: Routes to attendanceRoutes.js
        Router->>MW: authenticate(req, res, next)
        MW->>MW: jwt.verify(token, secret) -> Populates req.user
        MW->>Router: requireRole('ADMIN', 'SUPERVISOR', 'CONTRACTOR')
        Router->>Val: validate(scanSchema)
        Val->>Ctrl: scan(req, res)
        Ctrl->>Svc: scan(code, req.user.id, req.user)
        Svc->>Svc: extractWorkerCode("AMS:WRK004") -> "WRK004"
        Svc->>Scope: resolveScope(user) -> Scoped contractor check
        Svc->>DB: prisma.worker.findFirst({ where: { workerCode: "WRK004" } })
        DB-->>Svc: Worker active record found
        Svc->>DB: Check today's attendance record (workerId, date)
        
        alt No attendance today
            Svc->>DB: prisma.attendance.create({ inTime: "09:05", status: "PRESENT", source: "QR_SCAN" })
            Svc->>Audit: recordAudit("CREATE_ATTENDANCE")
            Svc-->>Ctrl: { action: "CHECK_IN", worker: { name, code, photoUrl } }
        else Attendance exists with NO outTime
            Svc->>DB: prisma.attendance.update({ outTime: "18:10" })
            Svc->>Audit: recordAudit("UPDATE_ATTENDANCE")
            Svc-->>Ctrl: { action: "CHECK_OUT", worker: { name, code, photoUrl } }
        else Attendance already has inTime AND outTime
            Svc-->>Ctrl: { action: "ALREADY_COMPLETE", worker: { name, code, photoUrl } }
        end

        Ctrl-->>Axios: 200 OK with JSON response
        Axios-->>UI: Response received
        UI->>Supervisor: Displays success banner & plays confirmation sound
    end
```

---

## 5. Major Feature Modules

### Module 1: Authentication & Role-Based Access Control
- **Purpose:** Secure multi-role access (Admin, Supervisor, Contractor) with custom rate-limiting.
- **Frontend Files:** `client/src/pages/auth/Login.jsx`, `client/src/context/AuthContext.jsx`, `client/src/routes/ProtectedRoute.jsx`.
- **Backend Files:** `server/src/routes/authRoutes.js`, `server/src/controllers/authController.js`, `server/src/services/authService.js`, `server/src/validators/authValidator.js`.
- **Database Tables:** `User`, `Contractor`, `Supervisor`.
- **Flow Details:** User submits Login ID, Password, and selected role. Server executes case-insensitive lookup, compares bcrypt hash, verifies the selected role matches `user.role`, updates `lastLoginAt`, and signs an 8-hour JWT payload `{ id, role, loginId, supervisorId, contractorId }`.

### Module 2: Contractor & Supervisor Management
- **Purpose:** Onboards labor contractors with regulatory license numbers (Shop Act, Labour License, WC Policy, BOCW) and assigns site supervisors.
- **Frontend Files:** `client/src/pages/contractors/ContractorForm.jsx`, `client/src/pages/contractors/ContractorView.jsx`, `client/src/pages/supervisors/SupervisorForm.jsx`.
- **Backend Files:** `server/src/services/contractorService.js`, `server/src/services/supervisorService.js`, `server/src/utils/codeGenerator.js`.
- **Database Tables:** `Contractor`, `Supervisor`, `ContractorDocument`, `User`.
- **Special Logic:** When a Contractor or Supervisor is registered, the system automatically runs `codeGenerator.js` to create codes like `CON001` or `SUP001` and opens an active linked `User` record inside a single atomic database `$transaction`.

### Module 3: Worker Lifecycle & Digital KYC
- **Purpose:** Worker onboarding with photograph, Aadhaar front/back scans, bank passbook scans, Devanagari name transliteration, and designation/wage category assignment.
- **Frontend Files:** `client/src/pages/workers/WorkerForm.jsx`, `client/src/pages/workers/WorkerView.jsx`, `client/src/utils/transliterate.js`.
- **Backend Files:** `server/src/routes/workerRoutes.js`, `server/src/services/workerService.js`, `server/src/utils/upload.js`.
- **Database Tables:** `Worker`, `Designation`, `LabourCategory`, `AuditLog`.
- **Special Logic:** Multer handles 4 multipart upload slots (`idFront`, `idBack`, `bankPassbook`, `photo`). An explicit `enforceFieldSizes` middleware enforces 700KB limits on Aadhaar documents while permitting standard image sizes for portraits.

### Module 4: Daily Attendance & Offline Queue
- **Purpose:** QR-code check-in/out and manual fallback attendance tracking.
- **Frontend Files:** `client/src/pages/attendance/Attendance.jsx`, `client/src/components/QrScannerModal.jsx`, `client/src/utils/offlineQueue.js`, `client/src/utils/offlineSync.js`.
- **Backend Files:** `server/src/routes/attendanceRoutes.js`, `server/src/services/attendanceService.js`.
- **Database Tables:** `Attendance`, `AuditLog`.
- **Special Logic:** Uses IndexedDB (`ams-offline-queue`) to capture scans during site network outages. A `window.addEventListener('online')` handler flushes the queue sequentially upon signal recovery.

### Module 5: BOCW 90-Day Continuous Compliance & Form 90
- **Purpose:** Under the Building and Other Construction Workers (BOCW) Act, workers completing 90 days of work become eligible for state welfare fund benefits.
- **Frontend Files:** `client/src/pages/reports/NinetyDaysForm.jsx`, `client/src/utils/devanagariDigits.js`.
- **Backend Files:** `server/src/services/reportService.js`, `server/src/templates/form90Marathi.js`.
- **Database Tables:** `ComplianceTracker`, `Attendance`, `Worker`.
- **Special Logic:** Traverses daily attendance backwards from the most recent day to compute `continuousDaysCount`. Generates standard statutory Marathi legal certificate with reference sequence `F90/YYYY/XXX`.

### Module 6: Statutory Registers & Wage Calculations
- **Purpose:** Generates Muster Roll, statutory deductions, and PF Chalan reports.
- **Frontend Files:** `client/src/pages/reports/MusterRoll.jsx`, `client/src/pages/reports/PfChalan.jsx`, `client/src/pages/reports/StatutoryRegisters.jsx`.
- **Backend Files:** `server/src/services/wageCalculationService.js`, `server/src/services/musterRollService.js`, `server/src/services/pfChalanService.js`, `server/src/config/payrollConstants.js`.
- **Database Tables:** `Attendance`, `Overtime`, `Fine`, `Damage`, `Advance`, `AdvanceRepayment`, `Holiday`, `LabourCategory`.
- **Special Logic:** Calculates basic wages and net pay with deductions. Enforces statutory PF wage ceiling (₹15,000) and computes employee contribution (12%) and employer contribution (12%).

### Module 7: Operational Incident Tracking (Damage, Fine, Accident, Advance, Overtime)
- **Purpose:** Logs disciplinary fines, equipment damage deductions, workplace accidents, wage advances with repayment installment tracking, and extra working hours.
- **Backend Files:** `damageService.js`, `fineService.js`, `accidentService.js`, `advanceService.js`, `overtimeService.js`.
- **Database Tables:** `Damage`, `Fine`, `Accident`, `Advance`, `AdvanceRepayment`, `Overtime`.

### Module 8: Notifications & Automated Background Compliance Auditing
- **Purpose:** Nightly scheduled cron sweep detecting missing worker KYC, 90-day BOCW milestones, gate log discrepancies, and expiring contractor licenses.
- **Backend Files:** `server/src/jobs/notificationJob.js`, `server/src/services/notificationService.js`.
- **Database Tables:** `Notification`, `ComplianceTracker`, `GateLog`, `Contractor`, `Worker`.

---

## 6. Frontend Deep Dive

### React Component Hierarchy & Layout Tree

```mermaid
graph TD
    Main["main.jsx (StrictMode)"] --> EB["ErrorBoundary.jsx"]
    EB --> App["App.jsx (BrowserRouter)"]
    App --> AuthP["AuthProvider (AuthContext)"]
    AuthP --> ToastP["ToastProvider (ToastContext)"]
    ToastP --> Susp["React.Suspense (Lazy Route Loading)"]
    Susp --> PR["ProtectedRoute.jsx (Role Guard)"]
    PR --> Shell["AppShell.jsx (Main Layout)"]
    
    Shell --> Topbar["Topbar.jsx"]
    Shell --> Navbar["Navbar.jsx (Collapsible Navigation)"]
    Shell --> MainContent["Page Component (e.g., Workers, MusterRoll)"]
    Shell --> OfflineB["OfflineQueueBadge.jsx"]
    
    MainContent --> FilterBar["FilterBar.jsx"]
    MainContent --> DataTable["DataTable.jsx"]
    MainContent --> Modals["Modals (QrScannerModal, ConfirmDialog)"]
```

### Key Frontend Mechanisms
1. **Entry Point & State Hydration:** `client/src/main.jsx` initializes `client/src/App.jsx`. `AuthProvider` in `AuthContext.jsx` runs an initial `useEffect` inspecting `localStorage.getItem('ams_token')`. If present, it executes `/api/auth/me` to hydrate current user profile details; if expired or invalid, it purges the token and redirects to `/login`.
2. **Routing & Role Guarding:** `ProtectedRoute.jsx` intercepts route transitions. If the user's role is not contained in the route's allowed `roles` array, it redirects them to their designated home (`/dashboard` for Admin, `/supervisor/dashboard` for Supervisor, `/contractor/dashboard` for Contractor).
3. **Axios Interceptor Architecture:** `client/src/api/axios.js` automatically injects `Authorization: Bearer <token>` on all outbound requests. On any HTTP 401 response, it clears local storage and forces a redirect to `/login`.
4. **QR Scanning Engine:** Uses `@zxing/browser` and `@zxing/library` to acquire camera feeds, process video frames continuously, identify barcodes, and parse `AMS:<workerCode>` tokens.
5. **Indic Language Transliteration:** Incorporates `@indic-transliteration/sanscript` inside `client/src/utils/transliterate.js` to convert English names into Devanagari script for official Marathi statutory forms.

---

## 7. Backend Deep Dive

### Request Processing Lifecycle Pipeline

```mermaid
flowchart LR
    A["Inbound HTTP Request"] --> B["trust proxy (app.js)"]
    B --> C["helmet() & compression()"]
    C --> D["cors({ origin: clientUrl })"]
    D --> E["rateLimit()"]
    E --> F["express.json() & express.static()"]
    F --> G["Router (src/routes/index.js)"]
    G --> H["authenticate Middleware (JWT)"]
    H --> I["requireRole Middleware (RBAC)"]
    I --> J["validate Middleware (Zod)"]
    J --> K["Controller (asyncHandler)"]
    K --> L["Service Layer (Business Logic)"]
    L --> M["Prisma Client (PostgreSQL)"]
    L --> N["Audit Trail Utility"]
    M --> O["JSON Response"]
    K -.->|"Exception Thrown"| P["errorHandler Middleware"]
```

### Backend Architecture Highlights
1. **Server Initialization:** `server/src/server.js` boots Express on the configured port and starts the background `scheduleNotificationJob()` cron schedule.
2. **Multi-Tenant Contractor Scoping:** `server/src/utils/scope.js` provides `scopedContractorId(user)`. Whenever a Contractor or Supervisor performs queries or mutations, data is scoped strictly to their linked `contractorId`. Admins bypass this filter and view all records.
3. **Audit Logging Subsystem:** `server/src/utils/auditLog.js` commits structured entries into `AuditLog` within the primary database transaction (`tx`), recording old and new snapshots for full traceability.
4. **Error Handling Architecture:** `server/src/middlewares/errorHandler.js` handles `ApiError`, Multer file size errors, and Prisma error codes (`P2002` Unique Constraint, `P2025` Record Not Found, `P2003` Foreign Key Constraint) and converts them into predictable JSON responses.

---

## 8. Database Deep Dive

The database is PostgreSQL 16 managed via Prisma ORM (`server/prisma/schema.prisma`).

### Entity Relationship (ER) Diagram

```mermaid
erDiagram
    User ||--o| Contractor : "assigned to"
    User ||--o| Supervisor : "assigned to"
    User ||--o{ Attendance : "marks"
    User ||--o{ WorkerVerification : "verifies"
    User ||--o{ AuditLog : "triggers"

    Contractor ||--o{ Supervisor : "employs"
    Contractor ||--o{ Worker : "employs"
    Contractor ||--o{ ContractorDocument : "owns"
    Contractor ||--o{ Policy : "holds"
    Contractor ||--o{ Holiday : "observes"
    Contractor ||--o{ Notification : "receives"
    Contractor ||--o{ ComplianceTracker : "tracks"

    Designation ||--o{ Worker : "classifies"
    LabourCategory ||--o{ Worker : "wages for"

    Worker ||--o{ Attendance : "logs"
    Worker ||--o{ GateLog : "passes"
    Worker ||--o{ Damage : "incurs"
    Worker ||--o{ Fine : "receives"
    Worker ||--o{ Accident : "involved in"
    Worker ||--o{ Advance : "receives"
    Worker ||--o{ Overtime : "works"
    Worker ||--o{ IdCard : "issued"
    Worker ||--o| ComplianceTracker : "accumulates"
    Worker ||--o{ WorkerVerification : "undergoes"

    Advance ||--o{ AdvanceRepayment : "split into"
```

### Core Database Entities

| Table | Primary Key | Key Fields | Foreign Keys / Relations |
|---|---|---|---|
| `User` | `id` (UUID) | `loginId`, `passwordHash`, `role`, `fullName`, `isActive` | `contractorId` -> Contractor, `supervisorId` -> Supervisor |
| `Contractor` | `id` (UUID) | `contractorCode`, `contractorName`, `aadhaarNo`, `panNo`, `status`, licenses | 1:M with Worker, Supervisor, Policy, Notification |
| `Supervisor` | `id` (UUID) | `supervisorCode`, `fullName`, `contactNo`, `aadhaarNo`, `status` | `assignedContractorId` -> Contractor |
| `Worker` | `id` (UUID) | `workerCode`, `firstName`, `lastName`, `idNumber`, `photoUrl`, `joinDate` | `contractorId` -> Contractor, `designationId`, `labourCategoryId` |
| `Attendance` | `id` (UUID) | `date`, `day`, `inTime`, `outTime`, `status`, `source` | `workerId` -> Worker, `markedByUserId` -> User |
| `GateLog` | `id` (UUID) | `direction` (INWARD/OUTWARD), `gateNo`, `timestamp` | `workerId` -> Worker |
| `ComplianceTracker` | `id` (UUID) | `continuousDaysCount`, `form90Generated`, `form90ReferenceNo` | `workerId` -> Worker (1:1), `contractorId` -> Contractor |
| `Advance` | `id` (UUID) | `advanceDate`, `amount`, `installmentsCount`, `purpose` | `workerId` -> Worker, 1:M with AdvanceRepayment |
| `AdvanceRepayment` | `id` (UUID) | `installmentNo`, `dueDate`, `amount`, `paidStatus` | `advanceId` -> Advance (Cascade Delete) |
| `WorkerVerification`| `id` (UUID) | `type` (AADHAAR/POLICE), `status`, `referenceNo`, `verifiedAt` | `workerId` -> Worker, `verifiedByUserId` -> User |
| `AuditLog` | `id` (UUID) | `action`, `entityType`, `entityId`, `oldValue`, `newValue`, `timestamp` | `userId` -> User, `contractorId` -> Contractor |

---

## 9. Authentication & Security Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Express as Express Rate Limiter
    participant Route as POST /api/auth/login
    participant Service as authService.js
    participant Bcrypt as bcrypt.compare()
    participant JWT as jwt.sign()
    participant DB as PostgreSQL

    Client->>Express: Inbound Login Request
    Note over Express: Checks loginRateLimiter (Max 7 then 5 min ban; then 5 & 10 min ban)
    Express->>Route: Passes to handler
    Route->>Service: login(loginId, password, selectedRole)
    Service->>DB: prisma.user.findFirst({ loginId (case-insensitive) })
    DB-->>Service: User record
    Service->>Bcrypt: bcrypt.compare(password, user.passwordHash)
    alt Password Mismatch or User Inactive
        Bcrypt-->>Service: false
        Service-->>Client: 401 Unauthorized ("Invalid login ID or password")
    else User Role Mismatch
        Service-->>Client: 401 Unauthorized ("This ID is not registered as a [Role]")
    else Valid Credentials
        Bcrypt-->>Service: true
        Service->>DB: UPDATE "User" SET lastLoginAt = now()
        Service->>JWT: jwt.sign({ id, role, loginId, supervisorId, contractorId }, secret, { expiresIn: '8h' })
        JWT-->>Service: Signed JWT
        Service-->>Client: 200 OK { token, user: { id, loginId, role, fullName, assignedContractorId } }
    end
```

### Security Safeguards Implemented
- **Layered Rate Limiting:** Global limiter (300 req / 15 min), sensitive endpoint limiter (5 req / 10 min), and a custom in-memory escalating brute-force blocker on `/api/auth/login`.
- **IP-Based Tracking:** Rate limiters key off IP rather than username to avoid account lockouts caused by third parties.
- **SQL Injection Immunity:** Parametrized queries and object mapping via Prisma ORM.
- **Strict Role Scoping:** Supervised queries verify ownership using `scopedContractorId(user)`.
- **File Upload Defenses:** Multer discards files with unapproved extensions, and post-upload sizing filters unlink oversized payloads.

---

## 10. API Reference Documentation

| Method | Endpoint | Purpose | Role Auth | Request Body / Query | Success Response |
|---|---|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticates user & issues JWT | Public | `{ loginId, password, selectedRole }` | `{ token, user }` |
| `GET` | `/api/auth/me` | Fetches current user profile | Authenticated | None | `{ id, loginId, role, fullName }` |
| `POST` | `/api/auth/change-password` | Updates user password | Authenticated | `{ currentPassword, newPassword, confirmPassword }` | `{ message: "Password updated successfully" }` |
| `GET` | `/api/dashboard/counts` | Aggregated dashboard KPI counts | `ADMIN` | None | `{ contractorCount, supervisorCount, workerCount, presentTodayCount }` |
| `GET` | `/api/dashboard/alerts` | License expiry and KYC alerts | `ADMIN` | None | `Array<Alert>` |
| `GET` | `/api/contractors` | Lists labor contractors | `ADMIN` | `?search=&status=&page=&limit=` | `{ data: [...], total, page, limit }` |
| `POST` | `/api/contractors` | Registers contractor + user login | `ADMIN` | Form data (fields + docs) | `{ ...contractor, loginId }` |
| `GET` | `/api/workers` | Lists workers (scoped) | `ADMIN`, `CONTRACTOR` | `?search=&contractorId=&page=` | `{ data: [...], total, page, limit }` |
| `POST` | `/api/workers` | Registers worker with file uploads | `ALL_ROLES` | Multipart form (photo, Aadhaar, info) | Worker object |
| `GET` | `/api/attendance` | Lists attendance records | `ALL_ROLES` | `?date=&workerId=&contractorId=` | `{ data: [...], total, page, limit }` |
| `POST` | `/api/attendance/scan` | QR Code Scan (Check-in/out) | `ALL_ROLES` | `{ code: "AMS:WRK001" }` | `{ action: "CHECK_IN"|"CHECK_OUT", worker }` |
| `POST` | `/api/attendance` | Creates manual attendance | `ALL_ROLES` | `{ workerId, date, inTime, outTime, status }` | Attendance object |
| `GET` | `/api/reports/id-card/:workerCode` | Returns Worker ID Card & QR | `ADMIN`, `CONTRACTOR` | None | `{ worker, idCard }` |
| `POST` | `/api/reports/id-card/:workerId/generate` | Generates worker ID Card | `ADMIN` | `{ validityMonths: 12 }` | IdCard record |
| `GET` | `/api/reports/90-days/:workerCode` | Calculates BOCW 90-day Form | `SHARED_ROLES` | None | `{ worker, tracker, legalText }` |
| `GET` | `/api/reports/muster-roll` | Computes monthly Muster Roll | `ADMIN` | `?contractorId=&month=YYYY-MM` | Array of computed wage rows |
| `GET` | `/api/reports/pf-chalan` | Computes monthly PF Chalan | `ADMIN` | `?contractorId=&month=YYYY-MM` | Array of PF contributions |
| `GET` | `/api/verifications/:type` | Lists Aadhaar/Police verifications | `SHARED_ROLES` | `?status=&contractorId=&search=` | `{ data: [...], total, page, limit }` |
| `POST` | `/api/verifications/:type/:workerId` | Records manual verification | `SHARED_ROLES` | Form data / document upload | WorkerVerification record |
| `GET` | `/api/geo/states` | Lists Indian States | Authenticated | None | `[{ code: "MH", name: "Maharashtra" }, ...]` |
| `GET` | `/api/geo/cities` | Lists Cities within State | Authenticated | `?state=Maharashtra` | `["Mumbai", "Pune", ...]` |

---

## 11. Important Code Explanation

### 1. Multi-Stage QR Attendance Scanner
**File:** `server/src/services/attendanceService.js`  
**Function:** `scan(code, userId, user)`

```javascript
// Extracts worker code, verifying prefix compatibility ('AMS:WRK001' or legacy 'WRK001')
const workerCode = extractWorkerCode(code);
if (!workerCode) throw new ApiError(400, 'Not a valid AMS QR code');

// Enforces multi-tenant contractor scope
const worker = await prisma.worker.findFirst({ where: { workerCode: { equals: workerCode, mode: 'insensitive' } } });
const scopedContractorId = await resolveScope(user);
if (!worker || (scopedContractorId && worker.contractorId !== scopedContractorId)) {
  throw new ApiError(404, 'Worker not found or not under your contractor');
}

// Check for existing record today
const date = todayDateOnly();
const existing = await prisma.attendance.findUnique({ where: { workerId_date: { workerId: worker.id, date } } });

if (!existing) {
  // First scan of the day -> Check In
  await prisma.$transaction(async (tx) => {
    const result = await tx.attendance.create({
      data: { workerId: worker.id, date, day: dayOf(date), inTime: nowTimeString(), status: 'PRESENT', source: 'QR_SCAN', markedByUserId: userId },
    });
    await recordAudit({ userId, action: 'CREATE_ATTENDANCE', entityType: 'Attendance', entityId: result.id, contractorId: worker.contractorId, newValue: { ...result, worker } }, tx);
  });
  return { action: 'CHECK_IN', worker: workerSummary(worker) };
}

if (!existing.outTime) {
  // Second scan of the day -> Check Out
  await prisma.$transaction(async (tx) => {
    const result = await tx.attendance.update({ where: { id: existing.id }, data: { outTime: nowTimeString() } });
    await recordAudit({ userId, action: 'UPDATE_ATTENDANCE', entityType: 'Attendance', entityId: existing.id, contractorId: worker.contractorId, oldValue: { ...existing, worker }, newValue: { ...result, worker } }, tx);
  });
  return { action: 'CHECK_OUT', worker: workerSummary(worker) };
}

// Subsequent scans
return { action: 'ALREADY_COMPLETE', worker: workerSummary(worker) };
```

---

### 2. Statutory Wage Computation Engine
**File:** `server/src/services/wageCalculationService.js`  
**Function:** `computeWageRows({ contractorId, month })`

```javascript
// Resolves monthly date boundary
const range = monthRange(month);

// Gathers active workers under contractor
const workers = await prisma.worker.findMany({
  where: { contractorId, status: 'ACTIVE' },
  include: { designation: true, labourCategory: true },
  orderBy: { workerCode: 'asc' },
});
const workerIds = workers.map((w) => w.id);

// Parallel query for attendance, overtime, fines, damages, advance repayments, and holidays
const [attendances, overtimes, fines, damages, repayments, holidays] = await Promise.all([
  prisma.attendance.findMany({ where: { workerId: { in: workerIds }, date: range } }),
  prisma.overtime.findMany({ where: { workerId: { in: workerIds }, otDate: range } }),
  prisma.fine.findMany({ where: { workerId: { in: workerIds }, offenceDate: range } }),
  prisma.damage.findMany({ where: { workerId: { in: workerIds }, damageDate: range } }),
  prisma.advanceRepayment.findMany({
    where: { dueDate: range, advance: { workerId: { in: workerIds } } },
    include: { advance: { select: { workerId: true } } },
  }),
  prisma.holiday.findMany({ where: { date: range, OR: [{ contractorId }, { contractorId: null }] } }),
]);

// Maps every worker into a normalized wage breakdown row
return workers.map((worker, index) => {
  const workerAttendance = attendances.filter((a) => a.workerId === worker.id);
  const presentCount = workerAttendance.filter((a) => a.status === 'PRESENT').length;
  const halfDayCount = workerAttendance.filter((a) => a.status === 'HALF_DAY').length;
  const presentDays = resolvePresentDays({ presentCount, halfDayCount });
  const ratePerDay = Number(worker.labourCategory.ratePerDay);

  const otEarnings = overtimes.filter((o) => o.workerId === worker.id).reduce((sum, o) => sum + Number(o.otEarnings), 0);
  const fineAmount = fines.filter((f) => f.workerId === worker.id).reduce((sum, f) => sum + Number(f.fineAmount), 0);
  const damageAmount = damages.filter((d) => d.workerId === worker.id).reduce((sum, d) => sum + Number(d.deductionAmount), 0);
  const advanceDeduction = repayments.filter((r) => r.advance.workerId === worker.id).reduce((sum, r) => sum + Number(r.amount), 0);

  const basicWage = presentDays.pending ? null : presentDays.value * ratePerDay;
  const netPay = presentDays.pending ? null : basicWage + otEarnings - advanceDeduction - fineAmount - damageAmount;

  return { srNo: index + 1, worker, presentDays, basicWage, otEarnings, advanceDeduction, fineAmount, damageAmount, netPay };
});
```

---

### 3. Client-Side Offline Queue & Auto-Flushing
**Files:** `client/src/utils/offlineQueue.js` & `client/src/utils/offlineSync.js`  
**Functions:** `enqueueAttendance(entry)` & `flushAttendanceQueue()`

```javascript
// IndexedDB Object Store wrapper
export function enqueueAttendance(entry) {
  return withStore('readwrite', (store) => store.add(entry));
}

// Background sync worker
export async function flushAttendanceQueue() {
  if (flushing || !navigator.onLine) return;
  flushing = true;
  try {
    const items = await getQueuedAttendance();
    for (const item of items) {
      try {
        if (item.isScan) await scanAttendance(item.payload);
        else if (item.isEdit) await updateAttendance(item.editId, item.payload);
        else await createAttendance(item.payload);
        await removeQueuedAttendance(item.id);
        await notify();
      } catch (err) {
        // If still a network drop, pause and retry later
        if (isNetworkError(err)) break;
        // If rejected by server logic (e.g., duplicate), discard to avoid queue blockages
        await removeQueuedAttendance(item.id);
        await notify();
      }
    }
  } finally {
    flushing = false;
    await notify();
  }
}
```

---

## 12. Execution Diagrams

### 90-Day BOCW Continuous Working Compliance Flow

```mermaid
flowchart TD
    Start["User navigates to /reports/90-days/:workerCode"] --> CallAPI["GET /api/reports/90-days/:workerCode"]
    CallAPI --> LoadWorker["Load Worker & linked Contractor"]
    LoadWorker --> FetchAttendances["Fetch all past Attendance records for Worker"]
    FetchAttendances --> ReverseTraverse["Traverse backwards day-by-day from most recent date"]
    
    ReverseTraverse --> IsPresent{"Was worker PRESENT?"}
    IsPresent -- Yes --> Increment["continuousDaysCount += 1"] --> MovePrevious["Step back 1 day"] --> ReverseTraverse
    IsPresent -- No / Break in Service --> CheckCount{"Is continuousDaysCount >= 90?"}
    
    CheckCount -- Yes --> GenRef["Generate Form 90 Ref No: F90/YYYY/XXX"]
    GenRef --> UpsertTracker["Upsert ComplianceTracker: continuousDaysCount, form90Generated = true"]
    CheckCount -- No --> UpsertTracker
    
    UpsertTracker --> RenderReport["Render Marathi Statutory Form 90 Certificate"]
    RenderReport --> Print["User clicks Export PDF / Print"]
```

---

## 13. How to Run the Project

### Option A: Running with Docker (Recommended)
Prerequisites: Docker Engine and Docker Compose installed.

1. **Clone & Setup Environment:**
   ```bash
   # From the project root
   docker compose up --build -d
   ```
2. **Accessing the Applications:**
   - Web App: `http://localhost:3000`
   - Backend API: `http://localhost:5000/api`
   - Initial Seed Credentials: Login ID `admin`, Password `Admin@123`

---

### Option B: Running Locally (Development Mode)
Prerequisites: Node.js 20+, PostgreSQL 16+ running locally or in Docker.

1. **Run PostgreSQL Instance:**
   ```bash
   docker run -d --name ams-postgres -e POSTGRES_USER=ams_user -e POSTGRES_PASSWORD=ams_password -e POSTGRES_DB=ams_db -p 5432:5432 postgres:16-alpine
   ```

2. **Configure & Start Server:**
   ```bash
   cd server
   cp .env.example .env
   # Ensure DATABASE_URL="postgresql://ams_user:ams_password@localhost:5432/ams_db?schema=public"
   # Ensure JWT_SECRET="your-super-secret-key"
   npm install
   npx prisma migrate dev
   npm run seed
   npm run dev
   ```

3. **Configure & Start Client:**
   ```bash
   cd ../client
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

---

## 14. Codebase Audit: Issues, Risks, & Architectural Recommendations

### Confirmed Issues
1. **Concurrency Gap in Sequence Code Generation:**  
   `server/src/utils/codeGenerator.js` performs `findMany` followed by `parseInt` and `+ 1`. Under concurrent worker registrations, two threads can calculate the same ID. While `workerService.js` contains a retry loop, `contractorService.js` and `supervisorService.js` lack this safeguard.  
   *Fix:* Use PostgreSQL sequences or atomic counters (`SELECT nextval(...)`).
2. **Volatile In-Memory Login Rate Limiter:**  
   `server/src/routes/authRoutes.js` stores login attempt maps in a local JavaScript `Map()`. Restarting the server resets attempt counts, and this approach does not scale across multiple process instances.  
   *Fix:* Back the rate-limiting state with Redis.
3. **Local Filesystem Upload Storage:**  
   Uploads are written to local disk directories (`server/uploads/`). In multi-container or cloud deployments, local files are not shared between instances unless mounted to persistent network volumes.  
   *Fix:* Migrate to an S3-compatible object store (AWS S3, Cloudflare R2, or MinIO).

### Potential Risks & Enhancements
1. **Absence of True Shift Configuration:** Standard site hours (`09:00 - 18:00`) are hardcoded in `musterRollService.js`. Industrial deployments with night shifts require configurable shift templates.
2. **Backward Continuous Attendance Scanning:** The 90-day compliance counter decrements single calendar days in memory. As attendance history grows, moving this aggregation logic into a specialized database query or cached counter will improve performance.

---

## 15. Final Complete Project Summary & Learning Guide

### Summary
AMS is a specialized workforce and statutory compliance platform designed for Indian industrial and construction operations. It replaces paper registers with authenticated, role-scoped workflows, QR attendance with offline capabilities, automated wage and PF calculations, and statutory compliance certifications (Form 90, Muster Roll Form II, PF Chalan).

### Most Important Files to Master First
1. `server/prisma/schema.prisma`: Core data models and relational structure.
2. `client/src/App.jsx`: Frontend routing, role scoping, and component structure.
3. `server/src/services/attendanceService.js`: QR scanning state transitions and multi-tenant scoping.
4. `server/src/services/wageCalculationService.js`: Payroll math and statutory deduction calculations.
5. `client/src/utils/offlineQueue.js`: IndexedDB offline-first attendance implementation.

### Technical Interview Questions & Answers

1. **How is multi-tenancy enforced between Contractors and Supervisors?**  
   Via `server/src/utils/scope.js`. When a user makes a request, their JWT role is checked. If they are a `CONTRACTOR`, queries filter strictly by `user.contractorId`. If they are a `SUPERVISOR`, the database looks up their `assignedContractorId`. Admins receive `null`, bypassing the filter.

2. **How does the system ensure zero data loss when site internet drops?**  
   The client utilizes an IndexedDB store (`ams-offline-queue`). If an attendance POST fails due to a network interruption, the payload is persisted locally. When the browser fires an `online` event, `client/src/utils/offlineSync.js` flushes the queue sequentially.

3. **How does the QR check-in/check-out state transition function?**  
   Within an atomic Prisma transaction, `scan()` checks for an attendance record for `(workerId, today)`. If none exists, it logs `inTime` with status `PRESENT`. If one exists without `outTime`, it updates `outTime`. If both timestamps are present, it returns an idempotent `ALREADY_COMPLETE` signal.

4. **What is the 90-Day BOCW compliance rule and how is it calculated?**  
   Under Indian labor law, construction workers completing 90 continuous days qualify for government labor welfare benefits. `server/src/services/reportService.js` checks attendance records backwards day-by-day from the latest date to calculate consecutive `PRESENT` records and generate a statutory certificate in Marathi.

5. **How is PF calculated, and what statutory ceilings apply?**  
   Under `server/src/config/payrollConstants.js`, the wage ceiling is ₹15,000. For basic wages exceeding this threshold, PF wages are capped at ₹15,000. The employee and employer contributions are then computed at 12% each.

6. **How does Multer handle different file size rules for documents in one submission?**  
   Multer applies a broad initial file size threshold, followed by custom middleware `server/src/utils/upload.js` (`enforceFieldSizes`) that validates specific fields against custom limits (e.g., capping Aadhaar cards at 700KB while allowing larger photographs).

7. **How does the application prevent brute-force login attempts?**  
   `server/src/routes/authRoutes.js` implements an escalating IP-based rate limiter using a sliding window: 7 initial attempts trigger a 5-minute cooldown; subsequent cycles permit 5 attempts followed by a 10-minute cooldown.

8. **Why are Contractor and Supervisor creation wrapped in database transactions?**  
   Registering a Contractor or Supervisor requires writing to both the entity table (`Contractor`/`Supervisor`) and the authentication table (`User`). Using `prisma.$transaction` ensures that if either write fails, the entire transaction rolls back cleanly.

9. **How is Devanagari script rendered on reports without server-side rendering?**  
   The client utilizes `@indic-transliteration/sanscript` to transliterate Latin-script input into Devanagari characters, and `client/src/utils/devanagariDigits.js` formats English digits into Marathi numbering for compliance forms.

10. **How does the system ensure audit trails cannot be bypassed?**  
    All domain service mutations pass their active transaction handle `tx` to `server/src/utils/auditLog.js`, persisting an `AuditLog` row containing the user ID, action, entity, timestamp, and JSON snapshots of both previous and updated states.

---

## 16. Complete Technology Stack Analysis

### A. Frontend Technology Stack
- **React 19 (`react`, `react-dom` v19.2.8):** Modern UI foundation with concurrent rendering and hooks.
- **Vite 8 (`vite` v8.2.2):** High-speed ES module development server and production bundler.
- **Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite` v4.3.3):** Utility-first styling engine.
- **React Router DOM v7 (`react-router-dom` v7.18.2):** Client-side declarative routing and role guards.
- **Axios (`axios` v1.20.0):** Promise-based HTTP client with request and response interceptors.
- **ZXing (`@zxing/browser` v0.2.1, `@zxing/library` v0.23.0):** Real-time in-browser video camera QR code scanning.
- **QRCode React (`qrcode.react` v4.2.0):** Canvas and SVG rendering engine for generating printable worker ID QR codes.
- **PDF & Canvas Export (`jspdf` v4.2.1, `html2canvas-pro` v2.4.1):** Client-side PDF generation for statutory forms.
- **Indic Transliteration (`@indic-transliteration/sanscript` v1.3.3):** Transliteration utility for official Indian language documents.
- **Lucide Icons (`lucide-react` v1.34.0):** Icon library across navigation and data tables.

### B. Backend Technology Stack
- **Node.js (v20+ LTS):** Server runtime environment.
- **Express (`express` v4.21.2):** Web application framework handling routing and middleware.
- **Prisma ORM (`@prisma/client`, `prisma` v6.3.1):** Type-safe ORM, query builder, and migration engine.
- **Authentication & Security:**
  - `bcrypt` (v5.1.1): Salted password hashing.
  - `jsonwebtoken` (v9.0.2): Stateless JWT creation and verification.
  - `helmet` (v8.3.0): Security HTTP response headers.
  - `cors` (v2.8.5): Cross-Origin Resource Sharing control.
  - `express-rate-limit` (v8.7.1): IP-based request throttling.
- **Data Validation (`zod` v3.24.1):** Schema declaration and runtime validation library.
- **File Uploads (`multer` v1.4.5-lts.1):** Multipart/form-data handler for file uploads.
- **Background Tasks (`node-cron` v4.6.0):** In-process cron scheduler for daily compliance audits.
- **Geographic Data (`@countrystatecity/countries` v1.0.9):** ISO-standard database for Indian states and cities.
- **Compression (`compression` v1.8.2):** Gzip response compression.

### C. Database & DevOps Stack
- **PostgreSQL 16:** Relational database with support for transactions, relational constraints, and JSON storage.
- **Docker & Docker Compose:** Containerization setup orchestrating three services: `postgres` (database), `server` (API), and `client` (Nginx serving the React build).
- **Nginx (Alpine):** High-performance reverse proxy routing `/api` and `/uploads` traffic to Express and serving static assets.

### Technology Stack Summary Table

| Layer | Technology | Purpose | Implementation Location |
|---|---|---|---|
| **Frontend Framework** | React 19 + Vite 8 | UI rendering and component lifecycle | `client/src/App.jsx`, `client/src/main.jsx` |
| **Styling** | Tailwind CSS v4 | Component styling | `client/src/index.css`, UI components |
| **Client Routing** | React Router DOM v7 | Single Page Application routing & guards | `client/src/App.jsx`, `client/src/routes/` |
| **State & Interceptors**| React Context + Axios | Authentication context & JWT injection | `client/src/context/`, `client/src/api/axios.js` |
| **Offline Storage** | IndexedDB API | Local queuing of attendance records | `client/src/utils/offlineQueue.js` |
| **QR Code Engine** | ZXing + QRCode.react | Reading and generating QR codes | `client/src/components/QrScannerModal.jsx` |
| **Document Export** | jsPDF + html2canvas | Client-side statutory PDF generation | `client/src/utils/printExport.js` |
| **Backend Runtime** | Node.js 20 + Express | API handling and business logic | `server/src/server.js`, `server/src/app.js` |
| **ORM / Data Access** | Prisma ORM v6 | Type-safe database queries and migrations | `server/prisma/`, `server/src/config/db.js` |
| **Database** | PostgreSQL 16 | Relational data persistence | `server/prisma/schema.prisma` |
| **Validation** | Zod | Runtime schema validation | `server/src/validators/`, `server/src/middlewares/validate.js` |
| **File Handling** | Multer | Multipart document and photo storage | `server/src/utils/upload.js` |
| **Task Scheduling** | Node-Cron | Automated compliance checks | `server/src/jobs/notificationJob.js` |
| **Containerization** | Docker + Docker Compose | Multi-container application deployment | `docker-compose.yml`, `client/Dockerfile`, `server/Dockerfile` |
| **Web Server / Ingress**| Nginx Alpine | Reverse proxy and static file server | `client/nginx.conf` |

---

### Suggested Learning Roadmap
1. **Core Database Design & Prisma:** Study `server/prisma/schema.prisma` to understand relational tables, foreign keys, and indexes.
2. **Backend API & Middleware Pipeline:** Follow `server/src/app.js` through `server/src/routes/` and inspect how `auth.js` and `validate.js` filter requests.
3. **Multi-Tenant Scoping:** Examine `server/src/utils/scope.js` to understand how contractor boundaries are maintained.
4. **Attendance Workflow:** Walk through `server/src/services/attendanceService.js` and `client/src/components/QrScannerModal.jsx`.
5. **Offline Resiliency:** Review `client/src/utils/offlineQueue.js` and `client/src/utils/offlineSync.js`.
6. **Payroll & Statutory Reporting:** Study `server/src/services/wageCalculationService.js` and `musterRollService.js`.








