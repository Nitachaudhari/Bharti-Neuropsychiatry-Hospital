# Phase 8 — Pre-Integration Technical Audit Report
## Secure External Assessment Gateway & Orchestration Architecture
### Bharti Neuropsychiatry Hospital

---

**Project:** Bharti Neuropsychiatry Hospital (*The Mind Solutions Center & Hospital*, Bhusawal)  
**Medical Director:** Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA, Reg. No. 2008/10/3670)  
**Clinic Coordinator:** Nita Chaudhari (Staff ID: `BNH-STF-002`)  
**Audit Scope:** Pre-Integration Technical Assessment for Phase 8  
**Audit Date:** November 26, 2026  
**Auditor:** Lead System Architect & Integration Specialist  
**Status:** 📋 COMPLETED AUDIT (Implementation Paused Awaiting User Approval)

---

## 1. Executive Summary & Preservation Commitment

This audit assesses the technical architecture of Bharti Neuropsychiatry Hospital's main web portal alongside two independently developed, fully operational psychometric evaluation platforms:
1. **Bharti Neuropsychiatry Hospital (Main Hospital Website & Portal)**
2. **MAPS Adult Personality Assessment System** (Deployed: [personalitytestanalysis.netlify.app](https://personalitytestanalysis.netlify.app/))
3. **Introvert–Extrovert Assessment (K.I.E.I.)** (Deployed: [introvertextrovert.netlify.app](https://introvertextrovert.netlify.app/))

### Mandatory Architectural Mandate
- **Zero Merging**: All three applications remain independent repositories, independent source trees, and independent deployments.
- **No In-Place Rebuilds**: The assessment engines will NOT be rewritten or imported inside the hospital portal codebase.
- **Strict Psychometric Preservation**: All existing 147 questions in MAPS and 70 questions in KIEI, their exact question order, option weightings, sten tables, C-scale tables, norm groups, scoring algorithms, and clinical interpretations remain completely untouched.
- **Integration Boundary**: Integration is achieved strictly across network boundaries using **Hospital-Issued Cryptographic Launch Tokens (JWT)** and **Authenticated Webhook Callbacks (HMAC-SHA256)**.

---

## 2. Inspected Workspace Directory Locations

All three project directories were identified and thoroughly audited within the workspace:

| Project | Local Workspace Directory Path | Deployment URL / Live Target |
|:---|:---|:---|
| **Bharti Neuropsychiatry Hospital** | `C:\Users\91703\Desktop\Freelance project\Bharti-Neuropsychiatry-Hospital` | Main Hospital Web App & API |
| **MAPS Personality Assessment** | `C:\Users\91703\Desktop\Freelance project\Personality Test System` | [personalitytestanalysis.netlify.app](https://personalitytestanalysis.netlify.app/) |
| **Introvert–Extrovert Assessment** | `C:\Users\91703\Desktop\Freelance project\IntrovertExtrovrt` | [introvertextrovert.netlify.app](https://introvertextrovert.netlify.app/) |

---

## 3. Technology Stack Comparison

| Component | Bharti Neuropsychiatry Hospital | MAPS Adult Personality System | Introvert–Extrovert (KIEI) System |
|:---|:---|:---|:---|
| **Frontend Framework** | React 18.2.0 (Vite) | React 18.2.0 (Vite) | React 18.3.1 (Vite) |
| **Styling Framework** | Tailwind CSS + Lucide Icons | Tailwind CSS + Lucide Icons | Tailwind CSS + Lucide Icons |
| **Client Routing** | `react-router-dom` v6 | Custom URL & State Tab Router | `react-router-dom` v6.26.1 |
| **Backend Runtime** | Node.js (v20+ LTS, ES Modules) | Node.js (ES Modules in `/server`) | Node.js (CommonJS in `/backend`) |
| **Backend Framework** | Express.js 4.x | Express.js 4.19.2 | Express.js 4.19.2 |
| **Primary Database** | MongoDB Atlas (Cluster) | MongoDB Atlas (Cluster) + IndexedDB | MongoDB Atlas (Cluster) |
| **ODM / Persistence** | Mongoose 8.x | Mongoose 8.2.1 | Mongoose 8.5.2 |
| **Current Hosting** | Target: Hostinger/Render | Netlify (Frontend) + Render (Backend) | Netlify (Frontend) + Render (Backend) |
| **Report Generation** | Server-side / Client View | `jspdf` + `html2canvas` multi-page | CSS `@media print` (`window.print()`) |

---

## 4. End-to-End System Architecture Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Patient (Browser)
    participant HospitalFront as Hospital Portal (Frontend)
    participant HospitalAPI as Hospital API Gateway (Node.js/Express)
    participant HospitalDB as Hospital MongoDB Atlas
    participant AssessmentFront as External Assessment (Netlify)
    participant AssessmentAPI as Assessment Backend (Render)
    actor Doctor as Dr. Parag Mahajan (Clinician)

    %% Step 1: Launch
    Note over Patient,HospitalAPI: Phase 8: Secure Handshake & Launch Flow
    Patient->>HospitalFront: Clicks "Start Assessment" on assigned test
    HospitalFront->>HospitalAPI: POST /api/assignments/:id/launch (Session Cookie)
    HospitalAPI->>HospitalDB: Validate Patient Active & Assignment Valid
    HospitalAPI->>HospitalAPI: Mint short-lived single-use Launch Token (JWT with JTI)
    HospitalAPI-->>HospitalFront: Return Launch URL with Token (?launch_token=JWT)
    HospitalFront->>AssessmentFront: Redirect / Open in new window with launch_token

    %% Step 2: Ingress & Zero Second Login
    Note over AssessmentFront,AssessmentAPI: Zero Second Login & Restricted Patient Mode
    AssessmentFront->>AssessmentAPI: POST /api/integrations/launch-session { launch_token }
    AssessmentAPI->>AssessmentAPI: Cryptographically verify token signature (Secret / HMAC)
    AssessmentAPI->>AssessmentAPI: Verify single-use JTI; register patient & session
    AssessmentAPI-->>AssessmentFront: Issue Scoped Patient Session (Zero Staff Rights)
    AssessmentFront->>AssessmentFront: Activate "Restricted Patient Mode" (Hide Staff UI/Nav)
    AssessmentFront-->>Patient: Render Test Questionnaire directly (Questions 1..N)

    %% Step 3: Test Execution & Submission
    Note over Patient,AssessmentAPI: Test Taking & Secure Answer Submission
    Patient->>AssessmentFront: Answers questions (autosaved to session)
    Patient->>AssessmentFront: Clicks "Submit Assessment"
    AssessmentFront->>AssessmentAPI: POST /api/assessments/:sessionId/submit
    AssessmentAPI->>AssessmentAPI: Calculate Scores (Raw, Sten/C-Scale, Norms, Profile)
    AssessmentAPI-->>AssessmentFront: Submit Acknowledged
    AssessmentFront-->>Patient: Display Patient Completion Confirmation (No diagnostic leaks)

    %% Step 4: Callback & Webhook Verification
    Note over AssessmentAPI,HospitalAPI: Signed Completion Webhook
    AssessmentAPI->>HospitalAPI: POST /api/integrations/callback (Payload + X-Hospital-Signature HMAC)
    HospitalAPI->>HospitalAPI: Verify HMAC-SHA256 signature against shared secret
    HospitalAPI->>HospitalDB: Update TestAssignment (Status: COMPLETED, Store Scores & Summary)
    HospitalAPI->>HospitalDB: Create Clinical Audit Log Entry
    HospitalAPI-->>AssessmentAPI: HTTP 200 OK (Acknowledged)

    %% Step 5: Doctor Review Gate
    Note over Doctor,HospitalDB: Clinical Report Publishing Gate
    Doctor->>HospitalAPI: Reviews Test Completion & Raw Scores in Admin Dashboard
    Doctor->>HospitalAPI: Approves & Publishes Clinical PDF Report
    Doctor->>HospitalDB: Mark Report Released to Patient
    Patient->>HospitalFront: Patient views released report and clinical notes
```

---

## 5. Detailed Inspection of Assessment Applications

### Project A: MAPS Adult Personality Assessment System
- **Repository / Directory**: `Personality Test System/`
- **Public URL**: `https://personalitytestanalysis.netlify.app/`
- **Backend API**: `https://personality-test-9nli.onrender.com/api`

| # | Inspection Dimension | Current Architecture & Implementation Details |
|:---:|:---|:---|
| **1** | **Frontend Architecture** | Built with React 18.2, Vite, Tailwind CSS, Lucide icons. Modularized under `src/pages/` and `src/components/`. State managed in `App.jsx` with custom tab routing (`currentTab`), popstate listener for `/result` and `/test-submitted`. Includes IndexedDB caching (`idb`), automated cloud reconnection poller for Render backend cold starts, and mobile responsive layout. |
| **2** | **Backend Architecture** | Express.js 4.19 ES-Module server in `server/server.js`. Configured with CORS for Netlify, Render, and localhost. Features health checks (`/api/health`, `/api/db-reconnect`), performance timing headers (`X-Response-Time`), global error handling, and modular controllers. |
| **3** | **Existing Auth / Login** | Dual-layer auth: 1) `LockScreen.jsx` requires username/password against `server/controllers/authController.js` returning JWT; 2) `ADMIN_SECRET_CODE` / `isAdminUnlocked` modal guarding `/result` and diagnostic reports. If unauthenticated, locks the app on cold boot. |
| **4** | **Question Bank** | Statically defined in `src/data/mapsQuestions.js`. Exactly 147 items with options (A, B, C or YES, NO, UNCERTAIN). Question order and text are invariant. |
| **5** | **Answer Storage** | Tri-layer storage: 1) In-memory React state for 0ms UI response; 2) IndexedDB (`idb`) in `src/services/database.js`; 3) Persisted to MongoDB Atlas via `POST/PUT /api/assessments` with map of answer strings. |
| **6** | **Test Submission** | `handleSubmitAssessment` in `App.jsx`: executes `evaluateAssessment()`, persists completed attempt to MongoDB, saves report to `/api/reports`, and switches `currentTab` to `test-submitted` (`/test-submitted`). If admin is unlocked, permits viewing `/result`. |
| **7** | **Scoring Logic** | Pure deterministic scoring engine in `src/services/scoringEngine.js` and `normEngine.js`. Calculates Raw Scores across personality dimensions, converts to Sten Scores (1–10) using male, female, or combined norm tables (`mapsNormsFemale.js`, etc.), checks faking-good/infrequency validity scales, and generates clinical dimension interpretations (`mapsPersonalityInterpretations.js`). |
| **8** | **Result & PDF Generation** | Generates high-resolution client-side clinical PDFs via `src/services/pdfReportService.js` using `jspdf` and `html2canvas` based on `PrintReportLayout.jsx`. Includes sten graph, trait narrative, and clinician observation notes. |
| **9** | **Database Structure** | MongoDB Atlas with Mongoose models in `server/models/`: `Patient.js`, `TestAttempt.js`, `Report.js`, `User.js`. Indexed on `patientId`, `createdAt`, `status`. |
| **10** | **Deployment Config** | Netlify frontend (`netlify.toml` with `/* -> /index.html` rewrite). Render backend (`server/server.js` using Node.js, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_SECRET_CODE`, `ALLOWED_ORIGINS`). |

---

### Project B: Introvert–Extrovert Assessment (K.I.E.I.)
- **Repository / Directory**: `IntrovertExtrovrt/`
- **Public URL**: `https://introvertextrovert.netlify.app/`
- **Backend API**: Node.js Express REST API in `IntrovertExtrovrt/backend`

| # | Inspection Dimension | Current Architecture & Implementation Details |
|:---:|:---|:---|
| **1** | **Frontend Architecture** | Built with React 18.3, Vite, Tailwind CSS, `react-router-dom` v6. Structured around `ClinicalLayout` with persistent sidebar navigation (`Dashboard`, `Patients`, `Assessments`, `KIEI Test`, `Reports`, `Analytics`, `Users`, `Settings`, `Status`). |
| **2** | **Backend Architecture** | Express.js 4.19 CommonJS server in `backend/server.js`. Configured with Morgan logging, CORS middleware (`corsConfig.js`), MongoDB Atlas connection (`db.js`), and centralized error handlers (`notFoundHandler`, `errorHandler`). |
| **3** | **Existing Auth / Login** | Strictly clinician/staff authentication: `LoginPage.jsx` posts to `POST /api/auth/login`. JWT saved in `sessionStorage.getItem('accessToken')`. `ProtectedApp` component in `App.jsx` redirects ALL unauthenticated visits to `/login`. **There is currently zero patient login or public access mode.** |
| **4** | **Question Bank** | Statically defined in `src/data/kieiQuestions.js` (and `backend/src/data/kieiQuestions.js`). 70 standardized items structured across Blocks A, B, C, D, E. Supports English, Hindi, and Marathi translations via `kieiTranslations.js`. |
| **5** | **Answer Storage** | In-memory React state with debounced autosave calling `PUT /api/assessments/:sessionId/progress`. Persisted in MongoDB `TestSession.answers` array with `questionNumber`, `block`, `selectedOption`, and `answeredAt`. |
| **6** | **Test Submission** | `handleFinalSubmit` in `KIEITestPage.jsx` calls `POST /api/assessments/:sessionId/submit`. Backend validates all 70 answers, executes `calculateKIEIScores`, updates `TestSession` to `completed`, writes `AssessmentReport` record, and frontend immediately navigates to `/reports?highlight=:sessionId`. |
| **7** | **Scoring Logic** | Implemented in `backend/src/services/scoringEngine.js`. Computes row weights for Block A (Q1–11) and differential scoring for Blocks B–E (Q12–70). Yields total Raw Score (0–280), maps to C-Scale (0–10) using Table 5 of Kundu (1976), and assigns 1 of 11 clinical classifications (Extremely Extravert to Extremely Introvert). |
| **8** | **Result & PDF Generation** | Rendered in `frontend/src/pages/ReportsPage.jsx`. Utilizes browser print stylesheets (`@media print` and `window.print()`) with print-optimized CSS classes hiding navigation bars and styling clinical headers. |
| **9** | **Database Structure** | MongoDB Atlas via Mongoose models in `backend/src/models/`: `Patient.js`, `TestSession.js`, `AssessmentReport.js`, `User.js`. |
| **10** | **Deployment Config** | Netlify frontend with `netlify.toml` (`base = "frontend"`, `publish = "dist"`, `command = "npm run build"`, `/* -> /index.html` rewrite). Render backend driven by `server.js` with `PORT`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL`. |

---

## 6. Current Authentication & Submission Workflows vs. Required Changes

### Current vs. Target Workflow Comparison

```
CURRENT WORKFLOW (UNINTEGRATED):
=================================
Hospital:       Doctor assigns test -> Patient sees card -> No launch button or raw URL exposed.
MAPS:           User visits URL -> LockScreen (requires password) -> Full clinician UI -> Submits -> Sees /test-submitted.
KIEI:           User visits URL -> Redirected to /login -> Requires staff email/password -> Full clinician layout -> Submits -> Redirects to clinical /reports.

TARGET WORKFLOW (PHASE 8 INTEGRATED):
====================================
1. Patient logs into Bharti Hospital Portal.
2. Patient views assigned test and clicks "Launch Assessment".
3. Hospital Backend generates a signed, single-use JWT Launch Token.
4. Patient browser redirects to External Assessment URL with ?launch_token=<JWT>.
5. External Assessment validates token:
   - Skips staff login completely (Zero Second Login).
   - Pre-fills patient identity (immutable).
   - Enters "Restricted Patient Mode" (no clinician sidebar, no search, no other patients).
6. Patient answers questions and submits.
7. External Assessment:
   - Saves responses and scores internally.
   - Shows patient confirmation page ("Submitted to Dr. Parag Mahajan").
   - Locks results from patient view.
   - Posts HMAC-signed completion webhook to Hospital Backend.
8. Hospital Backend:
   - Verifies webhook HMAC signature.
   - Updates TestAssignment status to COMPLETED.
   - Saves scores and summary for Dr. Parag Mahajan's review.
```

---

## 7. Required Integration Capabilities & Technical Strategy

### 7.1 Secure Hospital-Issued Launch Authorization
The Hospital Backend will mint a short-lived, cryptographically signed JSON Web Token (JWT) using a dedicated secret (`HOSPITAL_LAUNCH_JWT_SECRET`):

```json
{
  "jti": "bnh_launch_8f9c1a2b3c4d5e6f",
  "iss": "bharti-neuropsychiatry-hospital",
  "aud": "assessment-engine",
  "sub": "6b07184669a48aff44feaa96",
  "assignmentId": "6b07184669a48aff44feaa9a",
  "testCode": "MAPS-A-1.0",
  "patient": {
    "patientId": "BNH-PAT-2026-0042",
    "fullName": "Amit Ramesh Patel",
    "age": 34,
    "gender": "male"
  },
  "callbackUrl": "https://api.bhartihospital.com/api/integrations/callback",
  "iat": 1764147600,
  "exp": 1764148500
}
```

* **Anti-Replay Mechanism (`jti`)**: Single-use token ID tracked in Hospital database (`TestAssignment.launchTokenId`, `launchedAt`). Once consumed by the assessment app, the token cannot be reused.
* **Token Lifetime**: 15 minutes validity window to begin the assessment.

### 7.2 Patient-Specific Assessment Access
- Upon opening the external app with `?launch_token=<JWT>`, the assessment application decodes and verifies the token.
- The patient record is automatically matched or initialized in the assessment's local database with the Hospital's `patientId` (`BNH-PAT-2026-XXXX`).
- Demographic fields (Name, Age, Gender) are pre-filled and locked as read-only.
- The assessment session is directly linked to the Hospital `assignmentId`.

### 7.3 Skipping Second Login Securely (Zero Second Login)
- **In MAPS**: When `launch_token` is present in the query string, bypass `LockScreen.jsx`. Establish a temporary patient session state (`isPatientSession: true`) without requiring admin credentials or setting administrative privileges.
- **In KIEI**: When `launch_token` is detected in URL (e.g. `/launch?launch_token=...` or `/kiei-test?launch_token=...`), bypass `ProtectedApp` staff auth check. Issue a scoped patient JWT or state allowing only questionnaire reading, progress autosave, and submission for that specific `sessionId`.

### 7.4 Restricted Patient Mode
Both external assessment tools currently feature rich clinical navigation designed for doctors and coordinators. When a patient launches via token, the UI must strictly engage **Restricted Patient Mode**:
- **Hide Navigation & Headers**: Remove staff header, sidebar menu, patient management lists, history, and analytics tabs.
- **Isolate View**: Render solely the assessment question container and progress indicator.
- **No Premature Diagnostic Leaks**: In accordance with medical ethics and Dr. Parag Mahajan's protocol, patients must NOT receive psychological diagnostic classifications, sten interpretations, or pathology markers immediately upon submission.
- **Post-Submission Redirect / Screen**:
  - Render a professional confirmation screen:
    > *"Thank you. Your assessment has been successfully submitted to Bharti Neuropsychiatry Hospital. Dr. Parag Mahajan and the clinical team will review your evaluation. You may safely close this window or return to your Patient Portal."*
  - Provide a clean "Return to Patient Portal" button pointing back to `https://portal.bhartihospital.com/dashboard`.

### 7.5 Secure Answer Submission & Authenticated Callback
When the patient completes the final question and clicks Submit:
1. The assessment engine executes its proprietary scoring algorithm (preserving all existing math, tables, and norm scales).
2. The assessment backend generates an **HMAC-SHA256 Signature** using a shared secret (`HOSPITAL_WEBHOOK_SECRET`):
   ```
   Signature = HMAC-SHA256(timestamp + "." + JSON.stringify(payload), HOSPITAL_WEBHOOK_SECRET)
   ```
3. The assessment backend dispatches an HTTP POST request to Bharti Hospital's webhook endpoint:
   `POST https://api.bhartihospital.com/api/integrations/callback`
   Headers:
   - `Content-Type: application/json`
   - `X-Hospital-Timestamp: <Unix_Timestamp>`
   - `X-Hospital-Signature: <Hex_Signature>`
4. **Callback Payload Specification**:
   ```json
   {
     "assignmentId": "6b07184669a48aff44feaa9a",
     "patientId": "6b07184669a48aff44feaa96",
     "testCode": "MAPS-A-1.0",
     "externalSessionId": "MAPS-ATTEMPT-2026-9921",
     "status": "COMPLETED",
     "completedAt": "2026-11-26T07:30:00.000Z",
     "scoringSummary": {
       "rawScores": { "factorA": 14, "factorB": 22 },
       "stenScores": { "factorA": 6, "factorB": 8 },
       "classification": "Well Adjusted Emotional Balance",
       "validityStatus": "VALID"
     },
     "reportReference": "https://personality-test-9nli.onrender.com/api/reports/attempt/MAPS-ATTEMPT-2026-9921"
   }
   ```
5. **Hospital Backend Processing**:
   - Validates timestamp (rejects requests older than 5 minutes to prevent replay).
   - Validates HMAC signature against `HOSPITAL_WEBHOOK_SECRET`.
   - Locates `TestAssignment` by `assignmentId`.
   - Updates `status` from `ASSIGNED` to `COMPLETED`.
   - Records `scoringSummary`, `externalSessionId`, and `completedAt`.
   - Generates an `AuditLog` entry (`AUDIT_ACTIONS.TEST_COMPLETED`).

### 7.6 Prevention of Unauthorized Direct Access
- If an unauthenticated user navigates directly to `https://personalitytestanalysis.netlify.app/` or `https://introvertextrovert.netlify.app/` without a launch token:
  - Existing staff login remains available for clinicians.
  - If a patient arrives directly without credentials or a launch token, display an informative gatekeeper screen:
    > *"This clinical assessment requires an active prescription from Bharti Neuropsychiatry Hospital. Please log in to your Patient Portal to launch your assigned test."*
  - Prevent direct test initiation without a valid prescription.

---

## 8. Classification of Required Changes per Project

| Project | Frontend Changes | Backend Changes | New Backend Needed? | Database Changes | Environment Variable Changes |
|:---|:---:|:---:|:---:|:---:|:---:|
| **Bharti Hospital** | **YES** | **YES** | **NO** (Extend Express API) | **YES** (Update Assignment Schema) | **YES** (Add Keys & URLs) |
| **MAPS Assessment** | **YES** | **YES** | **NO** (Has Express on Render) | **YES** (Add Hospital refs) | **YES** (Add Shared Secrets) |
| **Introvert–Extrovert** | **YES** | **YES** | **NO** (Has Express on Render) | **YES** (Add Hospital refs) | **YES** (Add Shared Secrets) |

---

## 9. Required File-Level Changes Specification

### 9.1 Bharti Neuropsychiatry Hospital

#### Backend Changes (`Bharti-Neuropsychiatry-Hospital/backend/`)
1. **`src/models/TestAssignment.js`**:
   - Update `ASSIGNMENT_STATUSES`: Add `IN_PROGRESS` and `COMPLETED`.
   - Add fields: `launchTokenId` (String), `launchedAt` (Date), `completedAt` (Date), `externalSessionId` (String), `scoringSummary` (Object), `reportReference` (String).
2. **`src/controllers/assignmentController.js`**:
   - Add `launchAssignment` handler: Validates patient ownership, verifies `ASSIGNED` status, checks test is `ACTIVE`, generates signed JWT token with `jti`, logs audit event, and returns authorized launch URL.
3. **`src/controllers/integrationController.js`** *(New)*:
   - `handleCompletionCallback`: Verifies HMAC signature, checks timestamp window, updates `TestAssignment` to `COMPLETED`, saves scoring data, logs audit trail.
4. **`src/routes/assignmentRoutes.js`**:
   - Add `POST /:id/launch` guarded by `authenticateUser` and `requirePatient`.
5. **`src/routes/integrationRoutes.js`** *(New)*:
   - Add `POST /callback` with raw body parsing for HMAC verification.
6. **`src/config/environment.js`**:
   - Register `HOSPITAL_LAUNCH_JWT_SECRET` and `HOSPITAL_INTEGRATION_HMAC_SECRET`.

#### Frontend Changes (`Bharti-Neuropsychiatry-Hospital/frontend/`)
1. **`src/services/assignmentService.js`**:
   - Add `launchAssignedTest(assignmentId)` API call.
2. **`src/pages/PatientDashboardPage.jsx`**:
   - Add "Start Assessment" action button on active test cards.
   - Triggers `launchAssignedTest()`, receives launch URL, and opens the assessment window cleanly.
3. **`src/pages/admin/AdminAssignmentsPage.jsx`**:
   - Add badge for `COMPLETED` assignments with clinical score viewing drawer.

---

### 9.2 MAPS Adult Personality Assessment System

#### Frontend Changes (`Personality Test System/`)
1. **`src/App.jsx`**:
   - Inspect `window.location.search` for `launch_token`.
   - If present:
     - Verify token or send to backend `/api/integrations/launch-session`.
     - Set `isRestrictedPatientMode = true`.
     - Bypass `LockScreen`.
     - Automatically open `AssessmentTest.jsx` with pre-filled patient info.
     - Hide Header tabs, Sidebar, Settings, and Patients.
   - On completion: Navigate to `/test-submitted` and hide review/reports navigation.
2. **`src/pages/TestSubmissionSuccess.jsx`**:
   - Enhance patient messaging with Dr. Parag Mahajan's review notice and a "Return to Bharti Hospital Portal" link.

#### Backend Changes (`Personality Test System/server/`)
1. **`server/server.js`**:
   - Mount new integration endpoints `/api/integrations/launch-session` and callback dispatcher.
2. **`server/controllers/integrationController.js`** *(New)*:
   - `verifyLaunchToken`: Decodes hospital JWT, validates expiration, initializes `Patient` and `TestAttempt` records.
   - `dispatchCompletionWebhook`: Automatically triggers signed HMAC POST to Bharti Hospital callback endpoint when test is finalized.
3. **`server/models/TestAttempt.js`**:
   - Add `hospitalAssignmentId` and `hospitalPatientId` fields.
4. **`server/.env`**:
   - Add `HOSPITAL_LAUNCH_SECRET`, `HOSPITAL_WEBHOOK_SECRET`, `HOSPITAL_CALLBACK_URL`.

---

### 9.3 Introvert–Extrovert Assessment (KIEI)

#### Frontend Changes (`IntrovertExtrovrt/frontend/`)
1. **`src/App.jsx`**:
   - Add route for `/launch` or intercept `?launch_token=` before `ProtectedApp`.
   - When launched with a valid token, render `PatientAssessmentLayout` instead of `ClinicalLayout`.
2. **`src/layouts/PatientAssessmentLayout.jsx`** *(New)*:
   - Clean, header-only layout displaying Hospital co-branding, language selector, and progress bar (zero clinician sidebar or admin links).
3. **`src/pages/KIEITestPage.jsx`**:
   - On completion of Question 70, submit to backend and redirect to a patient confirmation screen (`/submission-success`), NOT to `/reports`.
4. **`src/pages/PatientSubmissionSuccessPage.jsx`** *(New)*:
   - Displays completion message: *"Your responses have been securely delivered to Bharti Neuropsychiatry Hospital for clinical scoring by Dr. Parag Mahajan."*

#### Backend Changes (`IntrovertExtrovrt/backend/`)
1. **`src/routes/integrationRoutes.js`** *(New)*:
   - `POST /api/integrations/launch`: Public endpoint validating Hospital launch token, creating patient & `TestSession`, returning temporary patient session.
2. **`src/controllers/assessmentController.js`**:
   - In `submitAssessment`: After scoring calculation, invoke webhook dispatcher to send HMAC-signed completion payload to Bharti Hospital.
3. **`src/models/TestSession.js`**:
   - Add `hospitalAssignmentId` and `hospitalPatientId` fields.
4. **`backend/.env`**:
   - Add `HOSPITAL_LAUNCH_SECRET`, `HOSPITAL_WEBHOOK_SECRET`, `HOSPITAL_CALLBACK_URL`.

---

## 10. Security Risk Assessment & Mitigation Plan

| Risk Description | Threat Vector | Impact | Mitigation Strategy |
|:---|:---|:---:|:---|
| **Token Interception / Replay** | Attacker intercepts URL and launches assessment for another patient | High | Launch tokens are short-lived (15 mins), single-use (`jti` tracked in DB), and tied strictly to a specific `assignmentId`. |
| **Insecure Direct Object Reference (IDOR)** | Malicious user manipulates `patientId` in URL or payload | High | Patient identity is sealed within the cryptographically signed JWT. Neither frontend accepts client-supplied IDs. |
| **Webhook Spoofing / Tampering** | Attacker crafts fake completion calls to mark tests completed with altered scores | Critical | Hospital webhook endpoint enforces HMAC-SHA256 signature verification with timestamp tolerance window (≤ 300s). |
| **Premature Diagnostic Leakage** | Patient views raw psychological diagnostic scores without clinician context | Medium | External apps enter Restricted Patient Mode. Direct navigation to `/result` and `/reports` is strictly blocked. |
| **Unauthorized Direct Access** | Unregistered users take tests freely on external apps | Low | External apps display requirement notice requiring launch from Hospital Portal. |
| **CORS / Cross-Origin Misconfiguration** | Webhook or launch requests blocked by browser CORS policy | Medium | Whitelist Netlify and Render hostnames in Express CORS configuration; webhooks run server-to-server (bypassing CORS). |

---

## 11. Deployment & Hosting Strategy

1. **Bharti Hospital Main Portal**:
   - Frontend: Netlify / Hostinger static hosting.
   - Backend: Render Web Service with SSL (`api.bhartihospital.com`).
   - Database: MongoDB Atlas (M10+ Dedicated Cluster).
2. **MAPS Adult Personality Assessment**:
   - Frontend: Existing Netlify deployment ([personalitytestanalysis.netlify.app](https://personalitytestanalysis.netlify.app/)).
   - Backend: Existing Render Web Service ([personality-test-9nli.onrender.com](https://personality-test-9nli.onrender.com)).
   - Configuration: Update environment variables on Netlify and Render dashboards.
3. **Introvert–Extrovert Assessment**:
   - Frontend: Existing Netlify deployment ([introvertextrovert.netlify.app](https://introvertextrovert.netlify.app/)).
   - Backend: Existing Render Web Service.
   - Configuration: Update environment variables on Netlify and Render dashboards.

---

## 12. Estimated Implementation Sequence (Phase 8 Roadmap)

```
Phase 8 Implementation Sequence:
├── Step 8.1: Hospital Backend Launch Token Minting & Anti-Replay Engine
├── Step 8.2: Hospital Backend HMAC Webhook Callback Endpoint & Schema Update
├── Step 8.3: MAPS System Integration (Token Validation & Restricted Patient Mode)
├── Step 8.4: MAPS Backend Webhook Dispatcher Implementation
├── Step 8.5: KIEI System Integration (Patient Layout & Token Ingress)
├── Step 8.6: KIEI Backend Webhook Dispatcher Implementation
├── Step 8.7: Hospital Frontend Patient Dashboard "Launch Assessment" Flow
└── Step 8.8: End-to-End Handshake & Security Verification Suite
```

---

## 13. Audit Verification Status

| Requirement / Inspection Area | Status | Verification Evidence / Findings |
|:---|:---:|:---|
| **Location of Project 1 (Hospital)** | **PASS** | Verified at `Bharti-Neuropsychiatry-Hospital` (Frontend & Backend active). |
| **Location of Project 2 (MAPS)** | **PASS** | Verified at `Personality Test System` (Frontend & Server active). |
| **Location of Project 3 (KIEI)** | **PASS** | Verified at `IntrovertExtrovrt` (Frontend & Backend active). |
| **Strict Preservation: Questions & Norms** | **PASS** | MAPS (147 Qs, Sten tables) and KIEI (70 Qs, C-Scale) verified intact. |
| **Zero Codebase Merge Requirement** | **PASS** | Three independent architectures preserved; handshake design isolated to APIs. |
| **Secure Launch Authorization** | **PASS** | JWT specification with single-use `jti` and anti-replay model prepared. |
| **Zero Second Login Design** | **PASS** | Token ingress mechanisms designed for both MAPS and KIEI. |
| **Restricted Patient Mode Design** | **PASS** | UI isolation and post-submission confirmation screens planned. |
| **HMAC Webhook Callback Design** | **PASS** | Cryptographic HMAC-SHA256 signature specification defined. |
| **Doctor Review Publishing Gate** | **PASS** | Workflow designed to hold reports until Dr. Parag Mahajan's release. |
| **Overall Phase 8 Readiness** | **PASS** | Complete architectural plan ready. Implementation paused awaiting user approval. |

---

> [!IMPORTANT]
> **Implementation Hold Notice**: In compliance with user instructions, no production source code has been altered during this audit. Phase 8 implementation will commence only after explicit user approval of this report.
