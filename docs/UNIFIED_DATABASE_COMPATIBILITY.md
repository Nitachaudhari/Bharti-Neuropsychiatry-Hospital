# UNIFIED HOSPITAL PROJECT — DATABASE CONSOLIDATION PLAN
## Unified MongoDB Atlas Architecture & Schema Compatibility Analysis
### Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal

---

## 1. Existing Databases & Collections Overview

The three systems currently operate on three separate MongoDB Atlas databases:

1. **Hospital Core:** `bharti_hospital_portal`
   - Collections: `users`, `tests`, `testassignments`, `launchtickets`, `processedcallbacks`, `auditlogs`.
2. **MAPS Assessment:** `maps_personality_db`
   - Collections: `patients`, `reports`, `tests`, `testattempts`, `users`.
3. **KIEI Assessment:** `psychometric_assessment_db`
   - Collections: `patients`, `assessmentreports`, `testsessions`, `users`.

---

## 2. Collection Collision & Conflict Analysis

| Collection Name | Hospital Database | MAPS Database | KIEI Database | Collision Type | Resolution in Unified Database | Audit Status |
|---|---|---|---|---|---|:---:|
| `users` | Hospital Staff, Admins, Patients (`role: MAIN_ADMIN, STAFF, PATIENT`) | Standalone examiner/admin login credentials | Standalone staff credentials (`role: admin, psychologist, assistant`) | **CRITICAL COLLISION** | **Master Hospital User Collection.** Standalone MAPS/KIEI test logins are deprecated. All clinicians authenticate through Hospital `User`. | **PASS (Plan Defined)** |
| `patients` | Managed directly within `users` (where `role: 'PATIENT'`) | Standalone patient demographic records | Standalone patient demographic records | **CRITICAL COLLISION** | **Master Patient Registry.** Centralized in Hospital `User` collection. Existing historical MAPS/KIEI records migrated with unique hospital `patientId`. | **PASS (Plan Defined)** |
| `tests` | Registered psychological batteries catalog (name, code, category, duration, version) | Minimal test metadata record (`MAPS-A-1.0`) | Not present | **NAME COLLISION** | **Unified Test Catalog.** Keep Hospital's `Test` collection. Register MAPS as `MAPS-ADULT-01` and KIEI as `KIEI-01`. | **PASS (Plan Defined)** |
| `reports` / `assessmentreports` | Stored as scoring summaries in `testassignments` | Detailed MAPS factor Sten scores & profiles | Detailed KIEI C-scale classification & clinical guidance | **SCHEMA INCOMPATIBILITY** | **Assessment-Specific Namespaces:** `maps_reports` and `kiei_assessment_reports`. | **PASS (Plan Defined)** |
| `testattempts` / `testsessions` | Prescriptions tracked in `testassignments` | 147 question answers & raw scores in `testattempts` | 70 question answers in `testsessions` | **TERMINOLOGY MISMATCH** | **Assessment-Specific Namespaces:** `maps_test_attempts` and `kiei_test_sessions`, each linking back to `hospitalAssignmentId`. | **PASS (Plan Defined)** |

---

## 3. Schema-Level Field Discrepancies & Harmonization

### 1. Gender Enums
- **Hospital:** `['Male', 'Female', 'Other', 'Prefer not to say']` (Capitalized)
- **MAPS:** `['male', 'female', 'combined', 'other']` (Lowercase)
- **KIEI:** `['Male', 'Female', 'Other']` (Capitalized)
- **Harmonization:** Standardize master patient records to Capitalized (`Male`, `Female`, `Other`). In MAPS scoring engine, apply `.toLowerCase()` before norm table lookup:
  ```javascript
  const normGender = String(patient.gender).toLowerCase() === 'male' ? 'male' : 'female';
  ```
- **Audit Status:** **PASS**

### 2. Patient Identity Identifiers
- **Hospital:** `patientId` (e.g. `BNH-PAT-2026-001`, unique, uppercase).
- **MAPS:** `patientId` (string, generated via `P-YYYYMMDD-XXXX` or UUID).
- **KIEI:** `patientId` (string, generated via `P-XXXXXX`).
- **Harmonization:**
  - In the unified database, `User.patientId` (`BNH-PAT-...`) is the single source of truth.
  - When migrating existing standalone MAPS or KIEI attempts, link `hospitalPatientId` (ObjectId) and preserve legacy `legacyExternalPatientId` for historical auditability.
- **Audit Status:** **PASS**

---

## 4. Proposed Unified MongoDB Database Architecture

**Database Name:** `bharti_hospital_portal` (Single Unified Database on MongoDB Atlas)

```
+-------------------------------------------------------------------------------------------------------+
|                                  UNIFIED MONGODB ATLAS DATABASE SCHEMA                                |
+-------------------------------------------------------------------------------------------------------+

1. CORE HOSPITAL & PATIENT COLLECTIONS:
   - users                     -> Single collection for Doctor, Staff, and Patients.
   - tests                     -> Psychological test registry (MAPS, KIEI, and future batteries).
   - testassignments           -> Prescriptions, access validity, completion status, and timestamps.
   - auditlogs                 -> Tamper-evident clinical and administrative activity audit log.

2. MAPS ASSESSMENT MODULE COLLECTIONS:
   - maps_test_attempts        -> 147 answer records, sequential progression state, raw scores, Sten.
   - maps_reports              -> Dimension Sten profiles, high-score interpretations, PDF metadata.

3. KIEI ASSESSMENT MODULE COLLECTIONS:
   - kiei_test_sessions        -> 70 answer records across Blocks A-E, raw points, session state.
   - kiei_assessment_reports   -> C-scale (0-10) classifications, clinical guidance, translations.

+-------------------------------------------------------------------------------------------------------+
```

---

## 5. Direct Assignment & Submission Linking

In the unified system, external webhook callbacks and ticket exchanges become **internal database updates**:

1. Patient clicks "Start Assessment" for an assigned test (e.g., MAPS).
2. Frontend transitions to internal route `/portal/assessments/maps/:assignmentId`.
3. The assessment module initializes directly from the authenticated session without cross-origin HTTP or ticket exchange.
4. When the patient submits, the controller:
   - Saves answers to `maps_test_attempts`.
   - Computes Sten scores and saves to `maps_reports`.
   - Directly updates `testassignments` record:
     ```javascript
     await TestAssignment.findByIdAndUpdate(assignmentId, {
       status: 'COMPLETED',
       completedAt: new Date(),
       scoringSummary: { primaryDimension: 'Ambiversion', stenScore: 6 },
       externalSessionId: testAttemptId
     });
     ```
   - Logs `AUDIT_ACTIONS.TEST_COMPLETED`.
5. This completely eliminates:
   - Network timeouts between separate hosting servers.
   - Ticket expiration or race conditions.
   - Webhook signature or clock skew errors.
   - Second login screens!

---

## 6. Migration Execution Plan for Existing Data

| Collection to Migrate | Source Database | Target Collection | Conflict Prevention Rule |
|---|---|---|---|
| Historical MAPS Patients | `maps_personality_db.patients` | `users` (as Patients) | Check phone number / name against existing users. If new, generate `BNH-PAT-LEGACY-XXXX`. |
| Historical MAPS Attempts | `maps_personality_db.testattempts` | `maps_test_attempts` | Retain original `testAttemptId` as unique index. |
| Historical MAPS Reports | `maps_personality_db.reports` | `maps_reports` | Retain original report ID and link to attempt. |
| Historical KIEI Patients | `psychometric_assessment_db.patients` | `users` (as Patients) | Deduplicate against phone numbers. |
| Historical KIEI Sessions | `psychometric_assessment_db.testsessions` | `kiei_test_sessions` | Retain original `sessionId`. |
| Historical KIEI Reports | `psychometric_assessment_db.assessmentreports` | `kiei_assessment_reports` | Retain original report ID. |

*(No records will be created, merged, or modified until Step 2 is approved).*

**Audit Status:** CERTIFIED FOR STEP 2.
