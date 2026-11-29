# Smart Campus Hub — Final Year Project Black Book Guide

This guide maps every chapter of a standard Engineering / CS / IT **Final Year Project Black Book** directly to the implemented architecture, database tables, algorithms, and security controls in this repository.

---

## 1. Project Identity

- **Project Title**: Smart Campus Hub — Role-Based University ERP & Academic Intelligence Platform
- **Architecture**: Full-Stack 3-Tier Web Application + Real-Time WebSocket Hub
- **Target Users**: Students, Faculty, and University Administrators
- **Tech Stack**:
  - **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Zustand, Framer Motion, Recharts, jsPDF (`jspdf-autotable`), Socket.IO Client
  - **Backend**: Node.js (ESM), Express 4, Socket.IO 4, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `express-rate-limit`, `multer`, Cloudinary SDK
  - **Database**: MySQL 8 (27 normalized InnoDB tables)
  - **Deployment**: Docker Compose, Nginx reverse proxy, PM2, Vercel (SPA) / Render (API)

---

## 2. System Architecture Diagram

```mermaid
flowchart LR
    U["Browser SPA (React 18 + Vite)"] -->|"HTTPS REST (/api/* + JWT)"| API["Express API Server"]
    U <-->|"WebSocket (Socket.IO + JWT)"| WS["Socket.IO Hub (user:* / role:*)"]
    API -->|"Parameterized SQL Pool"| DB[("MySQL 8 (27 Tables)")]
    API -->|"Deterministic Analytics"| DAIE["Statistical AI Engine (backend/ai)"]
    API -->|"Context + Optional LLM"| AI["Hybrid Assistant (OpenAI / Ollama / Fallback)"]
    API -->|"Media & Attachments"| FS["Local Disk (/api/files/*) / Cloudinary"]
```

---

## 3. Database Schema Overview (27 Tables)

Source: [`backend/sql/smart_campus.sql`](../backend/sql/smart_campus.sql)

| Domain | Tables | Key Relationships & Constraints |
| :--- | :--- | :--- |
| **Core & RBAC** | `departments`, `users`, `students`, `faculty`, `classrooms` | `students.user_id` & `faculty.user_id` FK → `users.id` (`CASCADE`), unique `student_code` & `employee_code` |
| **Timetable & Attendance** | `timetable_entries`, `attendance_records` | `uq_att_slot_student_day(timetable_entry_id, student_id, attendance_date)` prevents duplicate slot marking |
| **Notices & Notifications** | `notices`, `notice_attachments`, `notice_reads`, `notice_favorites`, `notifications` | `FULLTEXT` index on `notices(title, body)`, composite PKs on `notice_reads` & `notice_favorites` |
| **Campus Events & Map** | `campus_events`, `event_registrations`, `campus_places` | Unique `uq_er_event_user` & UUID `registration_code`; `map_x`, `map_y` coordinates for 2D POI map |
| **Results & GPA** | `subjects`, `results`, `result_publications`, `cgpa_records` | `uq_results_unique_entry(student_id, subject_id, semester, exam_type)`, `locked` flag for moderation safety |
| **Assignments** | `assignments`, `assignment_attachments`, `assignment_submissions`, `submission_attachments`, `assignment_analytics_cache` | Versioned resubmissions via `submission_version`, unique `(assignment_id, student_id)` |
| **Files & Auditing** | `uploaded_files`, `audit_logs`, `activity_logs` | Central upload registry with scope enum + JSON metadata audit trail |

---

## 4. Core Modules & Implemented Flows

### 4.1 Authentication & RBAC
- Passwords hashed with `bcryptjs` (cost factor 12).
- JWT issued on login (`7d` default expiry) and accepted via HTTP-only cookie or `Authorization: Bearer <token>`.
- Middleware: `authenticate` (`backend/middleware/auth.js`) and `requireRole(...roles)` (`backend/middleware/requireRole.js`).
- Frontend route guards: `ProtectedRoute` in `frontend/src/routes/AppRoutes.jsx`.

### 4.2 CBCS Result Computation & PDF Marksheets
- **Scale** (`backend/utils/resultCalculator.js`):
  - $\ge 90\%$: `O` (10) | $\ge 80\%$: `A+` (9) | $\ge 70\%$: `A` (8) | $\ge 60\%$: `B+` (7) | $\ge 50\%$: `B` (6) | $\ge 40\%$: `C` (5) | $< 40\%$: `F` (0)
- **SGPA Formula**:
  $$\text{SGPA} = \frac{\sum (\text{GradePoint}_i \times \text{Credits}_i)}{\sum \text{Credits}_i}$$
- **CGPA Formula**: Credit-weighted average of semester SGPAs across `cgpa_records`.
- **Marksheet Export** (`frontend/src/utils/marksheetPdf.js`): Generates downloadable PDF transcripts via `jsPDF` + `jspdf-autotable` with a deterministic verification reference code.

### 4.3 Statistical Academic Intelligence Engine (`backend/ai/`)
> **Viva Note**: Be explicit that `backend/ai/` implements **deterministic statistical & rule-based algorithms** directly on MySQL data—no external black-box API or GPU training is required.

1. **SGPA Trajectory Prediction** (`predictionEngine.js`):
   - Ordinary Least Squares (OLS) linear regression over historical `(semester_index, sgpa)` pairs to project `n + 1` SGPA.
   - Confidence score derived from the coefficient of determination $R^2 = 1 - \frac{SS_{\text{res}}}{SS_{\text{tot}}}$ clamped to $[30, 95]$.
2. **Pass/Fail Risk Scoring** (`predictionEngine.js`, `analyticsEngine.js`):
   - Weighted heuristic combining credit-weighted interim marks ($60\%$), current subject pass ratio ($25\%$), and prior semester pass rate ($15\%$).
   - Risk index (`0–100`) classifies students into `low`, `medium`, `high`, and `critical` tiers.
3. **Statistical Anomaly Detection** (`anomalyDetector.js`):
   - **Duplicate Marks Clustering**: Flags subjects where $\ge 30\%$ of students (minimum 3) share the exact same score.
   - **Z-Score Outliers**: Flags marks with $|Z| = \frac{|x - \mu|}{\sigma} > 2.5$.
   - **Distribution Anomalies**: Detects abnormal pass/fail skews and sharp semester-to-semester CGPA spikes.
4. **Mark Moderation Engine** (`moderationEngine.js`):
   - Identifies subjects with failure rate $\ge 30\%$ and computes grace-mark suggestions and post-moderation pass projections.

### 4.4 Real-Time Event Hub (`backend/realtime/socketHub.js`)
- Authenticates Socket.IO connections using JWT handshakes and subscribes clients to `user:<id>` and `role:<role>` rooms.
- Broadcasts live updates for notices, events, attendance updates, dashboard refreshes, and assignment lifecycle events.

### 4.5 Hybrid Campus Assistant (`backend/services/assistantService.js`)
- Assembles live role-scoped campus context (`contextBuilder.js`), routes to OpenAI-compatible API or local Ollama (`llama3.2`) when configured, and falls back deterministically to structured context cards (`timetable`, `notices`, `events`, `attendance`) when offline.

---

## 5. Black Book Chapter Checklist

1. **Chapter 1 — Introduction**: Problem of fragmented college ERP tools, project scope, objectives, and 3-role architecture.
2. **Chapter 2 — Literature Survey**: Comparison with traditional ERP/LMS tools (ERP Silos vs. Unified Real-Time Portal + Statistical Early-Warning).
3. **Chapter 3 — System Analysis & Design**: Functional/non-functional requirements, System Architecture diagram, ER diagram (27 tables), Data Flow Diagrams (Level 0 & Level 1), Sequence Diagrams (Login, Marks Upload → SGPA/CGPA, Assignment Submission).
4. **Chapter 4 — Implementation**: Tech stack justification, DB indexing & transactions, RBAC middleware, DAIE mathematical formulas, Socket.IO room design, and UI screenshots from `screenshots/`.
5. **Chapter 5 — Testing & Results**: Unit test output (`npm test` in `backend/`), API validation & rate-limit verification, manual end-to-end test scenarios (`MANUAL_TEST_CHECKLIST.md`).
6. **Chapter 6 — Conclusion & Future Scope**: Summary of achievements plus realistic future extensions (QR/biometric attendance integration, placement/alumni portal, automated email/SMS password recovery).

---

## 6. Common Viva Questions & Model Answers

- **Q: How is your "AI" implemented? Did you train a neural network?**
  - **A**: Our Academic Intelligence Engine uses deterministic statistical algorithms—OLS linear regression with $R^2$ confidence for SGPA forecasting, Z-score ($\pm 2.5\sigma$) outlier detection, and rule-based risk scoring—on live MySQL records so results are 100% explainable, zero-latency, and reproducible without external API costs. Meanwhile, our Campus Assistant supports optional LLM integration (OpenAI / Ollama) with a structured database fallback.
- **Q: How do you prevent race conditions or duplicate attendance/marks?**
  - **A**: The MySQL schema enforces composite unique keys (`uq_att_slot_student_day` and `uq_results_unique_entry`), and multi-table mutations (registration, batch mark entry, SGPA/CGPA recalculation) execute inside ACID database transactions (`beginTransaction` / `commit` / `rollback`).
- **Q: How is security handled across Student, Faculty, and Admin portals?**
  - **A**: Every protected route enforces JWT verification (`authenticate`), role checks (`requireRole`), input validation (`express-validator`), `helmet` security headers, parameterized SQL queries to prevent SQL injection, and tiered rate limiters (`rateLimiter.js`).
