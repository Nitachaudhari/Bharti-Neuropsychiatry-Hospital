# Development Roadmap: Bharti Neuropsychiatry Hospital

## Overview
This roadmap lays out the phased evolution of the centralized online psychological testing portal for **Bharti Neuropsychiatry Hospital** (*The Mind Solutions Center & Hospital*, Bhusawal; Medical Director: Dr. Parag Keshav Mahajan; Clinic Coordinator: Nita Chaudhari).

---

## ✅ Phase 1: Foundation & Architecture
- [x] Workspace inspection and root project structure creation.
- [x] Modular backend architecture with Node.js and Express.
- [x] Mongoose connection manager with resilient status reporting to MongoDB Atlas.
- [x] Health check endpoint (`GET /api/health`).
- [x] Security baseline: Helmet, CORS, Rate-Limiting, centralized error handling.
- [x] Frontend initialization with React, Vite, and Tailwind CSS.
- [x] Branded hospital shell (#00BFA6 Tropical Teal, #FF684A Coral, #153C47 Dark Navy) with live backend health monitor.
- [x] Complete architecture, database, security, and roadmap documentation.

---

## ✅ Phase 2: Public Website UI & Brand Consistency
- [x] Official hospital branding and clinical services presentation.
- [x] Public navigation with independent `Patient` and `Login` routes.
- [x] Standardized assessment battery previews.
- [x] Responsive layout across desktop, tablet, and mobile.

---

## ✅ Phase 3: Admin Dashboard UI & Component System
- [x] Comprehensive Admin navigation shell (Sidebar, Header, Overview).
- [x] Modals, Status Badges, Empty states, and Roster tables.
- [x] Interface mockups for Patients, Assessments, Staff, Audit Logs, and Diagnostics.

---

## ✅ Phase 4: Complete Authentication & Role-Based Access Control (RBAC)
- [x] Unified three-role hierarchy: `MAIN_ADMIN`, `STAFF`, `PATIENT`.
- [x] Secure `bnh_session` HttpOnly cookie transport and Anti-CSRF protection.
- [x] Bcrypt salted password hashing with cost factor 12.
- [x] Dr. Parag Keshav Mahajan (`MAIN_ADMIN`) and Nita Chaudhari (`STAFF`) credentialing.
- [x] Server-side route authorization middleware and tamper-evident `AuditLog` logging.
- [x] First-login mandatory password rotation for staff members.

---

## ✅ Phase 5: Patient Creation & Lifecycle Management
- [x] Clinic coordinator walk-in patient intake form with real-time field validation.
- [x] Auto-generated unique Hospital MRN / ID (`BNH-PAT-YYYY-XXX`) and unique username.
- [x] Secure temporary handover credentials slip with one-time display and clipboard copy.
- [x] Real-time patient deactivation and reactivation controls.
- [x] 14/14 automated security and RBAC tests verified on live MongoDB Atlas.

---

## ✅ Phase 6: Test Management & Test Registration (Completed)
- [x] Dedicated `Test` Mongoose model with unique test code index and category enums.
- [x] Server-side URL validator enforcing HTTPS in production and blocking dangerous protocols (`javascript:`, `data:`, `file:`, etc.).
- [x] Decoupled external test application registration without modifying external test repositories.
- [x] Admin & Staff assessment roster with search, category filtering, status filtering, and pagination.
- [x] Add New Assessment modal, Edit modal, and Clinical Details modal.
- [x] Status toggle (`ACTIVE` ↔ `INACTIVE`) and Main Admin archiving (`ARCHIVED`).
- [x] 15/15 automated security, URL validation, and RBAC tests verified on live MongoDB Atlas.

---

## ✅ Phase 7: Patient Test Assignment & Access Management (Completed)
- [x] Dedicated `TestAssignment` Mongoose model with compound indexes.
- [x] Multi-test prescription workflow supporting multiple tests per patient and multiple patients per test.
- [x] Assignment lifecycle tracking (`ASSIGNED`, `REVOKED`, `EXPIRED`).
- [x] Real-time revocation taking effect immediately.
- [x] Server-side UTC auto-expiry synchronization.
- [x] Duplicate active assignment prevention (HTTP 409 Conflict).
- [x] Admin & Staff assignment dashboard with live patient & test selection, search, status filtering, and pagination.
- [x] Patient Portal "My Assigned Assessments" section showing prescribed test details without launch buttons or raw URLs.
- [x] 15/15 automated security, RBAC, and multi-assignment tests verified on live MongoDB Atlas.

---

## 📍 Phase 8: External Test Integration & Cryptographic Launch Tokens (Next Phase)
- [ ] Single-use, cryptographically signed JWT launch token generator.
- [ ] Secure redirect gateway to external test applications.
- [ ] Inbound completion webhook with HMAC signature verification.
- [ ] Clinical report publishing gate (Doctor approval before PDF release).

---

## 📍 Phase 9: Hardening & Production Deployment
- [ ] End-to-end integration test suites across full clinical flows.
- [ ] Production build and zero-downtime deployment (Netlify + Render).
- [ ] SSL certificate mapping and final staff training.
