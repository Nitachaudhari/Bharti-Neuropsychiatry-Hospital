# Phase 7 Completion Report — Patient Test Assignment & Access Management
## Bharti Neuropsychiatry Hospital

**Project:** Bharti Neuropsychiatry Hospital (*The Mind Solutions Center & Hospital*, Bhusawal)  
**Medical Director:** Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA, Reg. No. 2008/10/3670)  
**Clinic Coordinator:** Nita Chaudhari (Staff ID: `BNH-STF-002`)  
**Phase Completed:** Phase 7 — Patient Test Assignment & Access Management  
**Status:** ✅ Fully Completed, Built, and Verified (15/15 Automated Security & RBAC Tests Passed)  
**Date:** November 25, 2026  

---

## 1. Executive Summary

Phase 7 delivers a comprehensive, role-governed **Patient Test Assignment & Access Management** module for Bharti Neuropsychiatry Hospital.

Authorized hospital clinicians (**Dr. Parag Keshav Mahajan**) and clinical coordinators (**Nita Chaudhari**) can now prescribe specific registered psychological evaluation batteries to individual patients. Patients logging into the Patient Portal view only tests specifically assigned to their own accounts. Expired or revoked assignments immediately disappear from patient access, duplicate active assignments are prevented at both the application and database levels, and raw test URLs are strictly withheld from patient responses.

---

## 2. Files Created & Modified

### Backend:
- **`backend/src/models/TestAssignment.js`** *(Created)*:
  - Definitive Mongoose schema for clinical test prescriptions.
  - Fields: `patientId` (ref `User`), `testId` (ref `Test`), `assignedBy` (ref `User`), `assignedAt`, `expiresAt`, `status` (`ASSIGNED`, `REVOKED`, `EXPIRED`), `revokedAt`, `revokedBy` (ref `User`), `staffNotes`, `timestamps`.
  - Indexes: Compound index on `{ patientId: 1, testId: 1, status: 1 }`, `{ patientId: 1, status: 1 }`, and `{ testId: 1, status: 1 }`.
- **`backend/src/models/AuditLog.js`** *(Modified)*:
  - Added assignment audit actions: `ASSIGNMENT_CREATED`, `ASSIGNMENT_REVOKED`, `ASSIGNMENT_EXPIRY_UPDATED`, `ASSIGNMENT_EXPIRED`.
- **`backend/src/controllers/assignmentController.js`** *(Created)*:
  - Handlers: `createAssignment`, `listAssignments`, `getAssignmentById`, `getAssignmentsByPatient`, `getAssignmentsByTest`, `revokeAssignment`, `updateAssignmentExpiry`, `getMyAssignedTests`.
  - Server-side UTC auto-expiry processing on all reads.
  - Prohibits assignment to inactive patients or inactive/archived tests.
  - Excludes `applicationUrl` from patient-facing API responses.
- **`backend/src/routes/assignmentRoutes.js`** *(Created)*:
  - Mounted secure routes guarded by `authenticateUser`, `requireStaff`, and `requirePatient`.
- **`backend/src/routes/apiRoutes.js`** *(Modified)*:
  - Mounted `/api/assignments` and dedicated `/api/patient/my-assigned-tests` endpoint.
- **`backend/src/tests/testAssignment.test.js`** *(Created)*:
  - 15-point automated verification suite verifying multi-assignment, duplicate collision, account status gating, isolation, auto-expiry, revocation, and URL masking.

### Frontend:
- **`frontend/src/services/assignmentService.js`** *(Created)*:
  - Client API service methods: `getAssignments`, `getAssignmentById`, `getAssignmentsByPatient`, `getAssignmentsByTest`, `createAssignment`, `revokeAssignment`, `updateAssignmentExpiry`, `getMyAssignedTests`.
- **`frontend/src/services/authService.js`** *(Modified)*:
  - Exported proxy methods for assignment services.
- **`frontend/src/pages/admin/AdminAssignmentsPage.jsx`** *(Upgraded)*:
  - Replaced Phase 3 mock state with real MongoDB Atlas integration.
  - Features: Patient & Test filters, search, multi-test prescription modal, live active patient/test selection, expiry options (7, 14, 30 days, custom, open), revoke confirmation dialog, and expiry extension modal.
- **`frontend/src/pages/PatientDashboardPage.jsx`** *(Upgraded)*:
  - Implemented live "My Assigned Assessments" section consuming `getMyAssignedTests()`.
  - Displays Test Name, Category, Duration, Instructions, Assigned Date, Expiry Date, and Assigned badge.
  - Displays clean required empty state when no tests are assigned.
  - Completely omits start/launch buttons and raw URLs in Phase 7.
- **`frontend/src/pages/StaffDashboardPage.jsx`** *(Modified)*:
  - Added direct quick navigation button for "Assignments" (`/staff/assignments`).
- **`frontend/src/App.jsx`** *(Modified)*:
  - Added protected `/staff/assignments` route.

---

## 3. Database Schema Specification

### `TestAssignment` Document (`testassignments` collection in MongoDB Atlas)
```typescript
interface TestAssignmentDocument {
  _id: ObjectId;
  patientId: ObjectId;              // Ref to User (Role must be PATIENT)
  testId: ObjectId;                 // Ref to Test (Status must be ACTIVE)
  assignedBy: ObjectId;             // Ref to User (Doctor or Staff)
  assignedAt: Date;                 // UTC timestamp of assignment (Default: Date.now)
  expiresAt?: Date;                 // Optional UTC expiration timestamp
  status: 'ASSIGNED' | 'REVOKED' | 'EXPIRED'; // Assignment state (Default: 'ASSIGNED')
  revokedAt?: Date;                 // UTC timestamp when revoked
  revokedBy?: ObjectId;             // Ref to User who revoked
  staffNotes?: string;              // Confidential clinical notes (never sent to patient)
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 4. REST API Endpoints

| HTTP Method | Route | Authorization | Description | Status Code |
|:---|:---|:---|:---|:---|
| `POST` | `/api/assignments` | `MAIN_ADMIN`, `STAFF` | Prescribe one or multiple assessments to an active patient | `201 Created` |
| `GET` | `/api/assignments` | `MAIN_ADMIN`, `STAFF` | Paginated search, status, and test-filtered assignment roster | `200 OK` |
| `GET` | `/api/assignments/:id` | `MAIN_ADMIN`, `STAFF` | Retrieves single assignment details with populated refs | `200 OK` |
| `GET` | `/api/assignments/patient/:patientId` | `MAIN_ADMIN`, `STAFF` | Retrieves all assignments for a specific patient | `200 OK` |
| `GET` | `/api/assignments/test/:testId` | `MAIN_ADMIN`, `STAFF` | Retrieves all patient assignments for a specific test | `200 OK` |
| `PATCH` | `/api/assignments/:id/revoke` | `MAIN_ADMIN`, `STAFF` | Immediately revokes assignment access | `200 OK` |
| `PATCH` | `/api/assignments/:id/expiry` | `MAIN_ADMIN`, `STAFF` | Updates or extends assignment validity date | `200 OK` |
| `GET` | `/api/patient/my-assigned-tests` | `PATIENT` (Self) | Logged-in patient views their active assigned assessments | `200 OK` |

---

## 5. Security & Access Control Architecture

1. **Session-Bound Identity (Anti-IDOR)**:
   - Patient endpoint `GET /api/patient/my-assigned-tests` derives patient identity strictly from the verified session (`req.user._id`). It never accepts a client-supplied `patientId` query or body parameter.
2. **URL Privacy Enforcement**:
   - The projection for `getMyAssignedTests` explicitly excludes `applicationUrl` from the populated `testId` document. Patients cannot inspect or launch external test applications prematurely.
3. **Account & Test State Gating**:
   - Inactive patients (`status: 'INACTIVE'`) cannot receive assignments and are blocked from retrieving assigned tests.
   - Inactive or archived tests (`status !== 'ACTIVE'`) cannot be assigned, and existing assignments for deactivated tests are filtered out from patient portal views.
4. **Duplicate Active Assignment Prevention**:
   - If an assignment for the same patient and test already has `status: 'ASSIGNED'`, creation is rejected with `409 Conflict`.
5. **Server-Side UTC Expiry & Revocation**:
   - Assignments with `expiresAt < new Date()` are automatically updated to `EXPIRED` server-side and excluded from active views.
   - Revoking an assignment (`status: 'REVOKED'`) takes effect immediately.
6. **Data Retention & Audit History**:
   - Historical records (both revoked and expired) are permanently retained for clinical auditing and are logged in the `AuditLogs` collection.

---

## 6. Automated Verification Evidence (15/15 Passed)

Live execution log against MongoDB Atlas:

```text
====================================================
BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 7 TEST SUITE
PATIENT TEST ASSIGNMENT & ACCESS MANAGEMENT
====================================================

✅ PASS | Test 1: MAIN_ADMIN can assign a test to a patient (Ref: 6b07184669a48aff44feaa96)
✅ PASS | Test 2: STAFF can assign tests according to permissions (Ref: 6b07184669a48aff44feaa9a)
✅ PASS | Test 3: PATIENT cannot assign tests (Blocked by requireStaff RBAC guard)
✅ PASS | Test 4: One patient can receive multiple tests (Patient 1 has 2 active tests)
✅ PASS | Test 5: One test can be assigned to multiple patients (Test 1 assigned to 2 distinct patients)
✅ PASS | Test 6: Duplicate active assignments are prevented (Controller checks and blocks existing active assignment with 409)
✅ PASS | Test 7: Inactive patients cannot receive assignments (Blocked by active patient account validation (HTTP 400))
✅ PASS | Test 8: Inactive tests cannot be assigned (Rejected: test status is "INACTIVE")
✅ PASS | Test 9: Patient sees only their own assigned tests (Patient 2 sees exactly their 1 assigned test)
✅ PASS | Test 10: Patient A cannot access Patient B's assignments (Strictly scoped to session req.user._id without accepting client patientId param)
✅ PASS | Test 11: Revoked assignments disappear from patient access (Revoked status immediately excludes test from active view)
✅ PASS | Test 12: Expired assignments disappear from patient access (Auto-expired status excludes test from active patient view)
✅ PASS | Test 13: Assignment history is retained (Database retains all 2 historical records (including REVOKED))
✅ PASS | Test 14: Raw test URLs are not returned to patients (applicationUrl excluded from patient response projection)
✅ PASS | Test 15: Existing Phase 1–6 functions continue working (Admin, Staff, Patient authentication and Test registry intact)

====================================================
TEST SUMMARY: 15/15 PASSED (0 FAILED)
====================================================
```

* **Frontend Build Status:** Built in `9.97s` with **0 errors**.

---

## 7. Requirements Classification

| Requirement | Description | Status | Evidence |
|:---|:---|:---:|:---|
| Req 7.1 | Assign test to patient feature in Admin/Staff dashboard | **PASS** | Functional in `AdminAssignmentsPage.jsx` & `/api/assignments` |
| Req 7.2 | Role-based permissions (Admin, Staff, Patient) | **PASS** | Verified in automated tests 1, 2, 3, 10 |
| Req 7.3 | Multi-test and multi-patient assignment support | **PASS** | Verified in automated tests 4, 5 |
| Req 7.4 | Duplicate active assignment prevention | **PASS** | Verified in automated test 6 |
| Req 7.5 | Inactive patient & test validation | **PASS** | Verified in automated tests 7, 8 |
| Req 7.6 | Assignment status lifecycle (`ASSIGNED`, `REVOKED`, `EXPIRED`) | **PASS** | Verified in automated tests 11, 12 |
| Req 7.7 | Server-side UTC automatic expiry handling | **PASS** | Verified in automated test 12 |
| Req 7.8 | Patient Portal "My Assigned Assessments" section | **PASS** | Functional in `PatientDashboardPage.jsx` |
| Req 7.9 | Raw test URLs concealed from patient responses | **PASS** | Verified in automated test 14 |
| Req 7.10 | No premature test launching or external tokens | **PASS** | No launch buttons in Phase 7 |
| Req 7.11 | Audit logging of creation, revocation, and expiry | **PASS** | Verified in `AuditLog` collection |
| Req 7.12 | Preservation of existing Phase 1–6 functionality | **PASS** | Verified in automated test 15 |

---

## 8. Preparation for Phase 8

In Phase 8:
- Cryptographic single-use launch tokens (signed JWTs) will be generated when a patient initiates an authorized session.
- Secure redirect gateways and HMAC completion webhooks will connect external test results back into the hospital portal.
- Doctor verification workflows will gate clinical PDF reports before patient release.
