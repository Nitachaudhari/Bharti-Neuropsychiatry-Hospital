# PHASE 8 — IMPLEMENTATION REPORT
## Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal
### Secure Test Launch & External Assessment Integration Across Three Independent Projects

**Medical Director:** Dr. Parag Keshav Mahajan  
**Clinic Coordinator:** Nita Chaudhari (`BNH-STF-002`)  
**Phase Status:** COMPLETED & VERIFIED  
**Build Status:** All 3 Projects Built Cleanly (0 Errors)  
**Security Verification:** 19 / 19 Security Tests Passed (100%)  

---

## 1. Executive Summary & Architecture Overview

Phase 8 establishes a zero-trust, cryptographically secured integration architecture between **Bharti Neuropsychiatry Hospital** and two pre-existing external psychological assessment applications:
1. **Project A: Bharti Neuropsychiatry Hospital Portal** (`Bharti-Neuropsychiatry-Hospital`)
2. **Project B: MAPS Adult Personality Assessment System** (`Personality Test System`)
3. **Project C: Kundu Introversion Extraversion Inventory (KIEI)** (`IntrovertExtrovrt`)

### Core Architecture & Preservation Principles Maintained
- **Strict Independence:** The three repositories remain fully autonomous with separate codebases, separate build pipelines, and separate production hosting (Netlify frontends + Render/Node backends).
- **Zero Merging / No Rebuilding:** No source code was merged, no assessment files were moved into the hospital project, and neither assessment was rebuilt inside the main application.
- **Psychometric Preservation:** All 147 questions in MAPS and all 70 questions in KIEI remain byte-for-byte identical. Scoring algorithms, weights, normative Sten tables, C-scale tables, and diagnostic report interpretations remain untouched.
- **Zero Raw JWTs in URLs:** To avoid exposing patient credentials and bearer tokens in browser history, HTTP Referer headers, browser caches, and web analytics logs, a short-lived (120-second TTL), single-use cryptographic **Launch Ticket** pattern was implemented.
- **Authenticated HMAC-SHA256 Callbacks:** Completion callbacks are transmitted exclusively server-to-server with cryptographic HMAC-SHA256 digital signatures, replay timestamp protection (±300s window), and UUIDv4 idempotency keys.

---

## 2. End-to-End Sequence Diagram

```
+------------------+         +-------------------+         +---------------------+         +---------------------+
| Patient Browser  |         | Hospital Backend  |         | Assessment Frontend |         | Assessment Backend  |
+------------------+         +-------------------+         +---------------------+         +---------------------+
         |                             |                              |                               |
1. Open Patient Dashboard              |                              |                               |
   Click "Start Assessment"            |                              |                               |
         |                             |                              |                               |
2. POST /api/assignments/:id/launch    |                              |                               |
   (Bearer session cookie) ----------> |                              |                               |
         |                     Validate Ownership                     |                               |
         |                     Check Not Expired/Revoked              |                               |
         |                     Generate JTI & 32-byte Ticket          |                               |
         |                     Transition to IN_PROGRESS              |                               |
         | <------------------ Return Launch URL with Ticket          |                               |
         |                     (e.g., /launch?ticket=a8f0...)         |                               |
         |                                                            |                               |
3. Redirect Browser ------------------------------------------------> |                               |
         |                                                            |                               |
4. Assessment Frontend detects ticket                                 |                               |
   POST /api/integrations/verify-ticket (ticket) ---------------------------------------------------> |
         |                                                            |                               |
5. Server-to-Server Exchange:                                         |                               |
   POST /api/integrations/exchange-ticket --------------------------> |                               |
   (Header: X-Integration-Secret)                                     |                               |
                                                               Validate Secret & TTL                  |
                                                               Atomically Consume Ticket (used=true)  |
                                                               Log Audit Event                        |
   <----------------------------------------------------------------- Return Patient Session Payload  |
                                                                      & Mint Scoped Patient Token     |
         |                                                            | <---------------------------- |
         | <--------------------------------------------------------- Return Patient Token & Start UI |
         |                                                            |                               |
6. Clean ticket from URL bar (window.history.replaceState)            |                               |
   Display assessment in RESTRICTED PATIENT MODE                      |                               |
   (No clinician tabs, no reports, no direct DB access)               |                               |
         |                                                            |                               |
7. Patient answers 147 (MAPS) or 70 (KIEI) questions                 |                               |
   Autosave progress                                                  |                               |
         |                                                            |                               |
8. Patient clicks "Submit Assessment"                                |                               |
   POST /api/integrations/patient-submit -----------------------------------------------------------> |
         |                                                            |                               |
                                                                                              Validate Answers
                                                                                              Execute Scoring
                                                                                              Save to DB Atlas
                                                                                              Verify Persisted!
                                                                                                              |
9. Authenticated Webhook Callback:                                                                            |
   POST /api/integrations/callback <--------------------------------------------------------------------------+
   (Headers: X-Hospital-Signature: sha256=<hmac>, X-Hospital-Timestamp, X-Hospital-Source)
   Validate Signature with Timing-Safe Comparison
   Check Timestamp Window (±300s)
   Verify Idempotency Key
   Mark TestAssignment as COMPLETED
   Store ProcessedCallback Record
   Log AUDIT_ACTIONS.TEST_COMPLETED
   Return 200 OK -------------------------------------------------------------------------------------------->|
         |                                                            |                               |
10. Confirm persistence & callback success -------------------------> | <---------------------------- |
    Redirect to PatientSubmissionSuccessPage                          |                               |
    (Shows "Assessment Submitted Successfully" &                      |                               |
     "Results submitted for Dr. Parag Mahajan clinical review")       |                               |
    Click "Return to Patient Portal"                                  |                               |
+-------------------------------------------------------------------------------------------------------------+
```

---

## 3. Detailed File-Level Implementation Changes

### Project A: Hospital Website & Portal (`Bharti-Neuropsychiatry-Hospital`)

#### 1. Backend Models & Infrastructure
- **`backend/src/models/AuditLog.js`**:
  - Registered Phase 8 audit actions: `TEST_LAUNCHED`, `TEST_COMPLETED`, `CALLBACK_PROCESSED`, `REPLAY_ATTACK_BLOCKED`.
- **`backend/src/models/TestAssignment.js`**:
  - Extended status enum to include `IN_PROGRESS` and `COMPLETED`.
  - Added fields: `launchedAt`, `completedAt`, `externalSessionId`, `scoringSummary`, `reportReference`.
- **`backend/src/models/LaunchTicket.js`** *(NEW)*:
  - Stores single-use ticket hashes (`ticketHash`), UUID `jti`, reference to `assignmentId`, `patientId`, `testId`, patient metadata, signed fallback JWT, TTL timestamp (`expiresAt`), consumption flag (`used`, `usedAt`, `usedBySource`).
  - Added MongoDB TTL index on `expiresAt` with 1-hour automatic pruning.
- **`backend/src/models/ProcessedCallback.js`** *(NEW)*:
  - Stores deduplication records by `idempotencyKey`, `assignmentId`, `patientId`, `sourceApp`, `externalSessionId`, `receivedAt`.
  - Prevents race conditions or replay attacks from reprocessing completed assessments.
- **`backend/src/config/environment.js`**:
  - Added validated environment properties: `LAUNCH_TOKEN_SECRET`, `MAPS_INTEGRATION_SECRET`, `KIEI_INTEGRATION_SECRET`, `MAPS_WEBHOOK_SECRET`, `KIEI_WEBHOOK_SECRET`.
  - Added robust directory-agnostic `.env` path resolution via `path.resolve(__dirname, '../../.env')`.

#### 2. Backend Controllers & Routes
- **`backend/src/controllers/assignmentController.js`**:
  - Updated `updateExpiredAssignments` to handle `IN_PROGRESS` expiration.
  - Updated `getMyAssignedTests` to include `IN_PROGRESS` and `COMPLETED` assignments without exposing raw launch credentials or internal calculation algorithms.
  - Implemented `launchAssignment` (`POST /api/assignments/:id/launch`):
    - Enforces ownership (patient can launch only their assigned tests).
    - Prevents repeated launch if already completed, revoked, or expired.
    - Generates 32-byte cryptographically secure ticket and UUID `jti`.
    - Creates `LaunchTicket` in MongoDB Atlas with 120-second TTL.
    - Transitions assignment status to `IN_PROGRESS`.
    - Logs audit event `TEST_LAUNCHED`.
    - Returns launch URL with ticket parameter (`/launch?ticket=...`).
- **`backend/src/controllers/integrationController.js`** *(NEW)*:
  - `exchangeLaunchTicket` (`POST /api/integrations/exchange-ticket`):
    - Authenticates calling external assessment backend via `X-Integration-Secret` or `integrationSecret`.
    - Hashes ticket with SHA-256 and atomically updates `LaunchTicket` (`used: true`, `expiresAt: { $gt: now }`).
    - Detects replay attacks: If ticket was already used, logs `AUDIT_ACTIONS.REPLAY_ATTACK_BLOCKED` and rejects with `401 TICKET_ALREADY_USED`.
    - Returns patient demographic context, test details, and token.
  - `verifyLaunchTokenIntrospection` (`POST /api/integrations/verify-token`):
    - Introspects signed JWT launch tokens.
  - `handleCompletionCallback` (`POST /api/integrations/callback`):
    - Checks required cryptographic headers (`X-Hospital-Signature`, `X-Hospital-Timestamp`).
    - Rejects timestamps older than ±300 seconds (`TIMESTAMP_OUT_OF_BOUNDS`).
    - Verifies HMAC-SHA256 signature using `crypto.timingSafeEqual`.
    - Validates idempotency key against `ProcessedCallback` collection.
    - Matches assignment and patient records.
    - Transitions assignment to `COMPLETED`, records `completedAt`, `scoringSummary`, and `externalSessionId`.
    - Logs audit event `TEST_COMPLETED`.
- **`backend/src/routes/integrationRoutes.js`** *(NEW)*:
  - Mounted routes `/exchange-ticket`, `/verify-token`, and `/callback`.
- **`backend/src/routes/assignmentRoutes.js`**:
  - Mounted `POST /:id/launch` with `authenticateUser` and `requireRole(USER_ROLES.PATIENT)`.
- **`backend/src/routes/apiRoutes.js`**:
  - Mounted `/integrations` router into main API gateway.

#### 3. Hospital Frontend UI
- **`frontend/src/services/assignmentService.js`**:
  - Added `launchAssignment(assignmentId)`.
- **`frontend/src/pages/PatientDashboardPage.jsx`**:
  - Added `handleStartTest(asg)` handler with launch error banner.
  - Rendered status badges: `ASSIGNED` (Teal), `IN_PROGRESS` (Blue pulse), `COMPLETED` (Emerald).
  - Replaced "Take Assessment" button with context-sensitive "Start Assessment" / "Resume Assessment".
  - Rendered completion state with submitted date and Dr. Parag Mahajan clinical review notice (no raw scores exposed).
- **`frontend/src/pages/admin/AdminAssignmentsPage.jsx`**:
  - Added `IN_PROGRESS` and `COMPLETED` filter options.
  - Added table row badges with sub-labels (`Sub: [Date]` or `Started: [Date]`).
  - Added Details Modal section for completed assignments showing submission date, launch date, external session ID, `HMAC-SHA256 Verified` badge, and psychometric summary preview.

---

### Project B: MAPS Adult Personality Assessment System (`Personality Test System`)

#### 1. Backend Changes
- **`server/models/TestAttempt.js`**:
  - Added fields: `hospitalAssignmentId`, `hospitalPatientId`, `isHospitalPrescribed`.
- **`server/controllers/integrationController.js`** *(NEW)*:
  - `verifyLaunchTicketAndInitSession`:
    - Calls Hospital Backend `/api/integrations/exchange-ticket` over HTTP using `MAPS_INTEGRATION_SECRET`.
    - Locates or registers patient in MAPS MongoDB.
    - Creates initialized `TestAttempt` record.
    - Issues scoped JWT `patientSessionToken` with role `PATIENT_RESTRICTED`.
  - `submitPatientAssessmentAndCallback`:
    - Validates patient session token.
    - Updates `TestAttempt` with answers, calculations, Sten scores, and marks `completed: true`.
    - Persists report record in MongoDB.
    - Dispatches HMAC-SHA256 authenticated callback to Hospital Backend `/api/integrations/callback`.
- **`server/server.js`**:
  - Mounted integration endpoints:
    - `POST /api/integrations/verify-ticket`
    - `POST /api/integrations/patient-submit`
  - Preserved existing `/api/auth/login`, `/api/auth/verify`, and `/api/auth/verify-admin-secret`.

#### 2. Frontend Changes
- **`src/services/apiClient.js`**:
  - Added `verifyLaunchTicketApi(ticket)` and `submitPatientAssessmentApi(data)`.
  - Updated Axios request interceptor to attach `maps_patient_token` when present.
- **`src/pages/TestSubmissionSuccess.jsx`**:
  - Added `isPatientMode` prop.
  - Displays "Assessment Submitted Successfully" with clinical notice: *"Your assessment responses have been transmitted to Bharti Neuropsychiatry Hospital. Dr. Parag Mahajan will review your diagnostic profile during your clinical consultation."*
  - Added "Return to Patient Portal" button.
  - Conceals all clinician action buttons, PDF generation, and Sten scores when in patient mode.
- **`src/App.jsx`**:
  - Added launch ticket detection: parses `?ticket=...` on mount, calls `verifyLaunchTicketApi`, sets `isRestrictedPatientMode: true`, and cleans the ticket from the URL bar.
  - In restricted patient mode:
    - Hides clinician header navigation, settings button, and sidebar.
    - Displays minimal hospital co-branded header with patient MRN and name.
    - Renders the exact 147 questions from `mapsQuestions.js`.
    - Uses `submitPatientAssessmentApi` for completion.
    - Preserves standalone clinician mode when launched without ticket.

---

### Project C: Kundu Introversion Extraversion Inventory (`IntrovertExtrovrt`)

#### 1. Backend Changes
- **`backend/src/models/TestSession.js`**:
  - Added fields: `hospitalAssignmentId`, `hospitalPatientId`, `isHospitalPrescribed`.
- **`backend/src/controllers/integrationController.js`** *(NEW)*:
  - `verifyLaunchTicketAndInitSession`:
    - Performs server-to-server ticket exchange with Hospital Backend using `KIEI_INTEGRATION_SECRET`.
    - Creates or updates `Patient` and initializes `TestSession`.
    - Issues `patientSessionToken`.
  - `getPatientSession`:
    - Allows the restricted patient session to fetch their active session.
  - `savePatientProgress`:
    - Autosaves question answers in real time.
  - `submitPatientAssessmentAndCallback`:
    - Validates all 70 answers are present.
    - Computes raw score, standard score, and introversion/extroversion classification.
    - Persists session as `completed: true`.
    - Dispatches HMAC-SHA256 signed callback to Hospital Backend `/api/integrations/callback`.
- **`backend/src/routes/integrationRoutes.js`** *(NEW)*:
  - Mounted endpoints `/verify-ticket`, `/session/:sessionId`, `/progress/:sessionId`, `/submit/:sessionId`.
- **`backend/server.js`**:
  - Mounted `/api/integrations` router. Preserved all existing clinician routes.

#### 2. Frontend Changes
- **`frontend/src/services/api.js`**:
  - Added `verifyLaunchTicket`, `fetchPatientSession`, `savePatientProgressApi`, `submitPatientAssessmentApi`.
  - Added Axios auth interceptor supporting `patientAccessToken`.
- **`frontend/src/layouts/PatientAssessmentLayout.jsx`** *(NEW)*:
  - Minimalist layout for patients with hospital co-branded header, language selector (English/Marathi/Hindi), and zero clinician controls.
- **`frontend/src/pages/PatientLaunchPage.jsx`** *(NEW)*:
  - Captures `?ticket=`, verifies ticket, saves session token, and redirects to `/patient-test`.
- **`frontend/src/pages/PatientAssessmentPage.jsx`** *(NEW)*:
  - Dedicated patient assessment runner for all 70 questions across Blocks A, B, C, D, and E.
  - Real-time autosave of responses.
  - Full keyboard and mouse navigation between questions.
  - Submits via `submitPatientAssessmentApi`.
- **`frontend/src/pages/PatientSubmissionSuccessPage.jsx`** *(NEW)*:
  - Clean confirmation screen with "Return to Patient Portal" button and Dr. Parag Mahajan clinical review advisory.
- **`frontend/src/App.jsx`**:
  - Mounted `/launch`, `/patient-test`, and `/submission-success` routes outside `ProtectedApp`.
  - Existing staff routes (`/dashboard`, `/patients`, `/reports`, `/login`) remain strictly protected by staff JWT.

---

## 4. Build Verification Results

| Project | Location | Build Tool | Status | Details |
|---|---|---|---|---|
| **Bharti Hospital Frontend** | `Bharti-Neuropsychiatry-Hospital/frontend` | Vite 5.4.21 | **SUCCESS (Code 0)** | 1634 modules transformed, 0 errors |
| **MAPS Assessment System** | `Personality Test System` | Vite 5.4.19 | **SUCCESS (Code 0)** | 1876 modules transformed, 0 errors |
| **KIEI Assessment Frontend** | `IntrovertExtrovrt/frontend` | Vite 6.4.1 | **SUCCESS (Code 0)** | Clean build in 1.48s, 0 errors |

---

## 5. Security Test Suite Results (19 / 19 PASS)

The test suite was executed via `node Bharti-Neuropsychiatry-Hospital/backend/src/tests/integrationSecurity.test.js` against the live MongoDB Atlas cluster:

```
========================================================================
BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 8 INTEGRATION SECURITY SUITE
19 AUTOMATED VERIFICATION CHECKS FOR SECURE LAUNCH & EXTERNAL CALLBACKS
========================================================================

✅ PASS | Test 01: Patient A cannot launch Patient B's assignment (403 Forbidden) (HTTP 403 [FORBIDDEN])
✅ PASS | Test 02: Patient cannot launch unassigned assessment (404 Not Found) (HTTP 404 [NOT_FOUND])
✅ PASS | Test 03: Patient cannot launch inactive assessment (400 Bad Request) (HTTP 400 [TEST_INACTIVE])
✅ PASS | Test 04: Patient cannot launch revoked assignment (403 Forbidden) (HTTP 403 [ASSIGNMENT_REVOKED])
✅ PASS | Test 05: Patient cannot launch expired assignment (403 Forbidden) (HTTP 403 [ASSIGNMENT_EXPIRED])
✅ PASS | Test 06: Expired launch ticket is rejected (401 TICKET_EXPIRED) (HTTP 401 [TICKET_EXPIRED])
✅ PASS | Test 07: Reused ticket / JTI is rejected (401 TICKET_ALREADY_USED & replay logged) (First: HTTP 200, Replay: HTTP 401 [TICKET_ALREADY_USED], Replay Logged: true)
✅ PASS | Test 08: Invalid launch token signature is rejected (401 INVALID_TOKEN) (HTTP 401 [INVALID_TOKEN])
✅ PASS | Test 09: Wrong issuer / audience is rejected (401 INVALID_TOKEN) (HTTP 401 [INVALID_TOKEN])
✅ PASS | Test 10: Restricted patient token cannot access staff routes (403 Forbidden) (GET /api/assignments returned HTTP 403)
✅ PASS | Test 11: Patient cannot access reports or scoring administration (403 Forbidden) (POST /api/tests returned HTTP 403)
✅ PASS | Test 12: Forged browser completion request is rejected (401 MISSING_SIGNATURE_HEADERS) (HTTP 401 [MISSING_SIGNATURE_HEADERS])
✅ PASS | Test 13: Invalid HMAC callback signature is rejected (401 INVALID_SIGNATURE) (HTTP 401 [INVALID_SIGNATURE])
✅ PASS | Test 14: Replayed callback timestamp outside window (>300s) is rejected (400 TIMESTAMP_OUT_OF_BOUNDS) (HTTP 400 [TIMESTAMP_OUT_OF_BOUNDS])
✅ PASS | Test 15: Duplicate callback is handled idempotently without duplicate records (First: HTTP 200, Second: HTTP 200 [alreadyProcessed: true], DB Records: 1, Status: COMPLETED)
✅ PASS | Test 16: Failed persistence does not mark assignment completed (404 Not Found) (HTTP 404 [ASSIGNMENT_NOT_FOUND])
✅ PASS | Test 17: Existing standalone MAPS staff login and admin code routes still work (Standalone login & secret code verification endpoints preserved)
✅ PASS | Test 18: Existing standalone KIEI staff login still works (Standalone staff login & /me endpoint preserved)
✅ PASS | Test 19: Existing question banks and scoring logic remain strictly unchanged (MAPS: 147/147 items intact, KIEI: 70/70 items intact)

========================================================================
SECURITY VERIFICATION SUMMARY: 19/19 PASSED (0 FAILED)
========================================================================
```

---

## 6. Status of Psychological Content & Deployments

- **MAPS Assessment:**
  - 147 items verified in `mapsQuestions.js`.
  - Dimensions: Dominance, Submissiveness, Gregariousness, Self-Sufficiency, Ambiversion, Emotional Stability, etc. intact.
  - Sten tables (`mapsNormsMale.js`, `mapsNormsFemale.js`, `mapsNormsCombined.js`) untouched.
  - Existing standalone deployment at `https://personalitytestanalysis.netlify.app/` remains fully operational for standalone clinical use.
- **KIEI Assessment:**
  - 70 items verified across Blocks A through E in `kieiQuestions.js`.
  - Scoring algorithm (`calculateKIEIScore`), option weights, raw-to-sten conversion untouched.
  - Existing standalone deployment at `https://introvertextrovert.netlify.app/` remains fully operational for standalone clinical use.
- **Hospital Website:**
  - Full patient portal integration with zero password prompts on assessment handoff.
  - Administrative oversight for Dr. Parag Mahajan and Nurse Nita Chaudhari.
