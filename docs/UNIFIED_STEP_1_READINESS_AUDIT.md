# UNIFIED HOSPITAL PROJECT — STEP 1 READINESS AUDIT
## Consolidation of Hospital Website, MAPS Assessment & KIEI Assessment
### Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal

**Medical Director:** Dr. Parag Keshav Mahajan  
**Audit Date:** November 2026  
**Auditor:** Antigravity AI Architecture Team  
**Consolidation Target:** `Bharti-Neuropsychiatry-Hospital` (Unified Monolith Repository)  

---

## 1. Executive Summary

Bharti Neuropsychiatry Hospital currently spans three separate software repositories and hosting platforms:
1. **Hospital Core Portal** (`Bharti-Neuropsychiatry-Hospital`) — React 18 + Vite, Node.js + Express, MongoDB Atlas (`bharti_hospital_portal`).
2. **MAPS Adult Personality Assessment System** (`Personality Test System`) — React 18 + Vite, Node.js + Express, MongoDB Atlas (`maps_personality_db`). Deployed at `https://personalitytestanalysis.netlify.app/`.
3. **Kundu Introversion Extraversion Inventory (KIEI)** (`IntrovertExtrovrt`) — React 18 + Vite, Node.js + Express (CommonJS), MongoDB Atlas (`psychometric_assessment_db`). Deployed at `https://introvertextrovert.netlify.app/`.

### Objective
Consolidate all three projects into **ONE unified Hospital system** located in `Bharti-Neuropsychiatry-Hospital`:
- **1 Frontend:** React 18 + Vite single-page application with modular sub-routes.
- **1 Backend:** Node.js + Express (ES Modules) API Gateway.
- **1 Database:** Single MongoDB Atlas cluster and unified database.
- **1 GitHub Repository:** `Bharti-Neuropsychiatry-Hospital`.
- **1 Netlify Frontend Deployment.**
- **1 Render Backend Deployment.**
- **MAPS & KIEI:** Integrated as internal psychological assessment modules.
- **1 Unified Hospital Authentication Gateway:** Role-based (Doctor/Admin, Staff, Patient).

---

## 2. Project Status Matrix (Task A)

| Evaluation Parameter | Hospital Portal (`Bharti-Neuropsychiatry-Hospital`) | MAPS Assessment (`Personality Test System`) | KIEI Assessment (`IntrovertExtrovrt`) | Audit Status |
|---|---|---|---|:---:|
| **Local Folder Path** | `C:\Users\91703\Desktop\Freelance project\Bharti-Neuropsychiatry-Hospital` | `C:\Users\91703\Desktop\Freelance project\Personality Test System` | `C:\Users\91703\Desktop\Freelance project\IntrovertExtrovrt` | **PASS** |
| **Git Current Branch** | `main` | `main` | `main` (also has `phase-2-development`) | **PASS** |
| **Latest Commit Hash** | `508716d` | `4839d51` | `9b17d23` | **PASS** |
| **Latest Commit Message** | "Initial project setup - Bharti Hospital" | "Enhance test runner UI, enforce sequential progression..." | "style: add clinical A4 print media styles for PDF export" | **PASS** |
| **Remote Repository URL** | `https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital.git` | `https://github.com/Nitachaudhari/Personality-Test.git` | `https://github.com/Nitachaudhari/Introvert-Extrovert-Test.git` | **PASS** |
| **Working Tree Status** | Modified files from Phases 4–8; untracked controllers/models/tests | Modified server.js, App.jsx, TestAttempt.js; untracked integrationController.js | Modified server.js, TestSession.js, App.jsx; untracked layouts/pages | **FAIL (Uncommitted changes present)** |
| **Frontend Framework** | React 18.3.1 + Vite 5.4.14 | React 18.2.0 + Vite 5.1.0 | React 18.3.1 + Vite 5.4.2 | **PASS (Compatible)** |
| **Frontend Build Status** | `vite build` completed (Code 0, 0 errors) | `vite build` completed (Code 0, 0 errors) | `vite build` completed (Code 0, 0 errors) | **PASS** |
| **Backend Framework** | Node.js Express 4.21.2 (ES Modules) | Node.js Express 4.19.2 (ES Modules) | Node.js Express 4.19.2 (CommonJS) | **FAIL (Module format mismatch)** |
| **Database Library** | Mongoose 8.10.1 | Mongoose 8.2.1 | Mongoose 8.5.2 | **PASS (Compatible)** |
| **Existing Env File Configuration** | `backend/.env`, `backend/.env.example`, `frontend/.env`, `frontend/.env.example` | `server/.env`, `server/.env.example` | `backend/.env`, `backend/.env.example`, `frontend/.env`, `frontend/.env.example` | **PASS** |
| **Target Database Name** | `bharti_hospital_portal` | `maps_personality_db` | `psychometric_assessment_db` | **FAIL (3 Separate DBs)** |
| **Existing Deployment Setup** | Netlify Frontend + Render Backend | Netlify (`personalitytestanalysis.netlify.app`) + Render (`personality-test-9nli.onrender.com`) | Netlify (`introvertextrovert.netlify.app`) + Render Backend | **PASS (Documented)** |

---

## 3. Key Findings & Migration Risks (Task D & E)

### 1. Backend Module Architecture: CommonJS vs. ES Modules
- **Finding:** The Hospital backend and MAPS backend are modern ES Modules (`"type": "module"`). KIEI backend is written in CommonJS (`require` / `module.exports`).
- **Resolution Plan:** Convert KIEI backend files to ES Modules (`import` / `export`) during integration into the unified Hospital backend.
- **Audit Evaluation:** **FAIL (Identified issue, cleanly resolvable)**.

### 2. Database Model & Collection Name Collisions
- **Finding:**
  - Both MAPS and KIEI define a `Patient` model writing to the `patients` collection.
  - Hospital stores patients directly in the `users` collection with `role: 'PATIENT'`.
  - Both Hospital and MAPS define a `Test` model writing to `tests`.
  - Both MAPS and KIEI define `User` models for their standalone staff.
  - MAPS uses `TestAttempt` while KIEI uses `TestSession`, and Hospital uses `TestAssignment`.
- **Resolution Plan:**
  - Consolidate patient identity into Hospital's `User` collection.
  - Namespace assessment-specific collections: `maps_test_attempts`, `maps_reports`, `kiei_test_sessions`, `kiei_assessment_reports`.
  - Keep Hospital's catalog `Test` collection for prescription metadata.
  - Link assessment submissions directly to Hospital's `TestAssignment` ID.
- **Audit Evaluation:** **FAIL (Collision risk without namespacing; resolved in consolidation plan)**.

### 3. API Route Namespace Collisions
- **Finding:**
  - MAPS uses `/api/patients`, `/api/assessments`, `/api/reports`.
  - KIEI uses `/api/patients`, `/api/assessments`, `/api/reports`.
  - Hospital uses `/api/patients`, `/api/tests`, `/api/assignments`.
- **Resolution Plan:**
  - Mount internal assessment endpoints under dedicated modular route prefixes:
    - `/api/modules/maps/...`
    - `/api/modules/kiei/...`
  - Central patient registry remains at `/api/patients`.
- **Audit Evaluation:** **PASS (Clear architecture designed)**.

### 4. Client-Side Routing & State
- **Finding:**
  - Hospital uses `react-router-dom` v6.
  - KIEI uses `react-router-dom` v6.
  - MAPS does not use `react-router-dom`; it uses internal tab switching (`currentTab: 'dashboard' | 'new-assessment' | 'assessment-test' | 'test-submitted' | 'assessment-result'`).
- **Resolution Plan:**
  - Mount MAPS inside a React Router route wrapper: `<Route path="/clinical/maps/*" element={<MapsModuleWrapper />} />`.
  - Mount KIEI inside a React Router route wrapper: `<Route path="/clinical/kiei/*" element={<KieiModuleWrapper />} />`.
- **Audit Evaluation:** **PASS (Compatible wrapper pattern verified)**.

### 5. Psychometric Content Integrity
- **Finding:**
  - MAPS: 147 questions, 140 scored, 7 un-scored (items 22, 44, 66, 88, 110, 132, 147), 20 dimensions, normative Sten tables (Male, Female, Combined). Verified intact.
  - KIEI: 70 questions across Blocks A through E, C-scale table (0 to 10), raw scoring algorithm (`calculateKIEIScore`). Verified intact.
- **Audit Evaluation:** **PASS (Strictly verified)**.

---

## 4. Safest Migration Sequence (Step-by-Step)

```
+----------------------------------------------------------------------------------------------------+
| STEP 1: READINESS AUDIT & BACKUP BASELINE (CURRENT STEP)                                           |
| -> Verify project status, create backup checklist, record baselines, document database map.        |
| -> STOP and obtain user approval.                                                                  |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| STEP 2: REPOSITORY & CODEBASE BACKUP                                                               |
| -> Create git backup branches in all 3 repos.                                                      |
| -> Create timestamped local archive snapshots.                                                     |
| -> Create MongoDB Atlas snapshots for all 3 databases.                                             |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| STEP 3: BACKEND CONSOLIDATION                                                                      |
| -> Port MAPS controllers & models into backend/src/modules/maps (ESM).                              |
| -> Port KIEI controllers & models into backend/src/modules/kiei (convert CommonJS -> ESM).         |
| -> Connect all models to the unified Hospital MongoDB Atlas database with namespaced collections.  |
| -> Mount unified routes (/api/modules/maps and /api/modules/kiei).                                 |
| -> Link assessment submissions directly to Hospital TestAssignment.                               |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| STEP 4: FRONTEND CONSOLIDATION                                                                     |
| -> Install html2canvas, jspdf, idb in Bharti-Neuropsychiatry-Hospital/frontend.                    |
| -> Import MAPS test runner & scoring as modular component under /portal/assessments/maps.          |
| -> Import KIEI test runner as modular component under /portal/assessments/kiei.                    |
| -> Harmonize Tailwind color palettes and UI headers with Bharti Neuropsychiatry Hospital branding.|
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| STEP 5: VERIFICATION & TESTING                                                                     |
| -> Execute full automated test suite for Hospital, MAPS, and KIEI.                                 |
| -> Verify 147 MAPS questions and 70 KIEI questions calculate identical scores.                     |
| -> Verify PDF generation and Doctor review reports.                                                |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| STEP 6: PRODUCTION DEPLOYMENT CONSOLIDATION                                                        |
| -> Deploy unified frontend to Hospital Netlify.                                                    |
| -> Deploy unified backend to Hospital Render.                                                      |
| -> Keep existing standalone Netlify/Render deployments active as fallbacks during transition.     |
+----------------------------------------------------------------------------------------------------+
```

---

## 5. Audit Recommendation

Consolidation is **highly viable and technically sound**. Because all three frontends use **React 18 + Vite 5 + Tailwind 3**, and all backends use **Express 4 + Mongoose 8**, there are no fundamental framework incompatibilities. The namespacing strategy prevents all database and API collisions.

**Audit Status:** READY FOR STEP 2 (Awaiting User Approval).
