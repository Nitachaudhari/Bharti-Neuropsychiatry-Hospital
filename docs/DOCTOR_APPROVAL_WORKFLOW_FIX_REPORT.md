# DOCTOR CLINICAL APPROVAL WORKFLOW & RATE LIMITING SYSTEM REPORT

**Project:** Bharti Neuropsychiatry Hospital — Online Psychological Assessment Portal  
**Document:** Clinical Access Control, Approval Gatekeeping & Rate Limit Verification  
**Date:** November 27, 2026  
**Status:** COMPLETE & VERIFIED (Local & Production Ready)

---

## 1. Executive Summary & Root Cause Analysis

### A. Critical Security Access Control
Previously, upon completing psychometric evaluations (MAPS Adult Personality Scale and Kundu Introversion Extraversion Inventory), patients could immediately view provisional assessment summaries, scores, interpretations, and download reports prior to clinical review. This violated medical ethics and clinical protocol, which require a qualified doctor or clinical psychologist to review, interpret, and explicitly approve psychological assessment results before release to the patient.

### B. HTTP 429 "Too Many Requests From This IP Address" Error
During high-volume or repeated assessment testing (e.g. using the Auto-Answer testing feature or taking the 147-question MAPS evaluation), users encountered:
`"Too many requests from this IP address. Please try again after 15 minutes."`

**Root Causes Identified & Resolved:**
1. **Missing Reverse Proxy Trust in Express:** When running behind cloud reverse proxies (Render, Cloudflare, Netlify), Express was not configured with `app.set('trust proxy', true)`. As a result, every incoming request from all users across the internet was detected as having the same internal gateway IP address (`10.x.x.x`). All global web traffic was pooled into a single rate limiter bucket.
2. **Strict Global Rate Limiting on Clinical Endpoints:** The global limiter had a lower ceiling and did not exempt authenticated session cookies or clinical runner routes (`/attempt`, `/session`, `/progress`, `/submit`).
3. **Session Cookie Name Discrepancy:** The rate limiter bypass checked `req.cookies?.bnh_token`, whereas the system authentication middleware issued cookies named `bnh_session`. Consequently, valid authenticated sessions were not recognized by the rate limiter bypass.
4. **Key Generator Client IP Extraction:** The rate limiter now directly inspects the first client IP in `X-Forwarded-For` and `CF-Connecting-IP`, ensuring every patient and doctor maintains an isolated, independent counter.

---

## 2. Assessment Approval Workflow (13-Step Life Cycle)

The following sequence is strictly enforced across both MAPS and KIEI:

```
[1. Test Assigned to Patient] 
         │
         ▼
[2. Patient Takes Assessment (MAPS: 147 Qs / KIEI: 70 Qs)]
         │
         ▼
[3. Patient Clicks Submit]
         │
         ▼
[4. Backend Computes Psychometrics & Normative Scales]
         │
         ▼
[5. Assignment Status ➔ COMPLETED]
[6. Approval Status   ➔ PENDING_DOCTOR_APPROVAL]
         │
         ▼
[7. Patient Dashboard: Displays Submission Status Only]
    - Badge: "Pending Doctor Approval" (Amber)
    - Notice: "Your assessment has been submitted and is awaiting doctor review. 
               Your results will become available after approval by the doctor."
    - All View Results, Summary, and Download PDF buttons are REMOVED.
         │
         ▼
[8. Backend Gatekeeping Enforced (Zero Data Leakage)]
    - Direct GET /modules/maps/report/:id or /modules/kiei/report/:id returns:
      HTTP 403 Forbidden: REPORT_PENDING_APPROVAL
    - Zero sten scores, profile data, or clinical interpretations are sent over the wire.
         │
         ▼
[9. Authorized Doctor Reviews from Staff Portal]
    - Dedicated "Doctor Reviews" console inside Staff Dashboard
    - Filterable by Status (Pending, Approved, Held) and Assessment Type
    - Doctors inspect full score breakdown, AI clinical tools, and diagnostic profiles.
         │
         ▼
[10. Doctor Clicks "Approve Results" or "Hold Assessment"]
    - Requires MAIN_ADMIN or STAFF with `ASSESSMENT_REPORT_APPROVE` / doctor designation.
    - Records doctor ID, doctor name, timestamp, and optional clinical review note.
         │
         ▼
[11. Backend Updates Data Store & Creates Audit Log]
    - Approval status ➔ APPROVED (or REJECTED)
    - TestAssignment & Assessment Report updated in atomic lock.
    - AuditLog action: REPORT_APPROVED / REPORT_REJECTED.
         │
         ▼
[12. Patient Dashboard Unlocks Results]
    - Badge: "Results Approved" (Emerald)
    - Action: "View Approved Report" (Active button)
         │
         ▼
[13. Patient Accesses Approved Clinical Report]
    - Full report, multi-language toggles (English, Marathi, Hindi), AI summary, and PDF download unlocked.
```

---

## 3. Backend Implementation Details

### Database Schema Updates
- **`TestAssignment.js`**:
  - `approvalStatus`: Enum (`PENDING_DOCTOR_APPROVAL`, `APPROVED`, `REJECTED`), default: `PENDING_DOCTOR_APPROVAL`.
  - `reviewedBy`: ObjectId ref to User.
  - `reviewedByName`: String.
  - `reviewedAt`: Date.
  - `reviewNote`: String.
- **`MapsReport.js` & `KieiAssessmentReport.js`**:
  - Added matching approval fields (`approvalStatus`, `reviewedBy`, `reviewedByName`, `reviewedAt`, `reviewNote`).
- **`User.js`**:
  - Added `permissions: [String]`.
- **`AuditLog.js`**:
  - Added `REPORT_APPROVED` and `REPORT_REJECTED` to `AUDIT_ACTIONS`.

### Security Middleware & Gatekeeping
- **`requireDoctorOrApprovalPermission`**:
  - Grants access to `MAIN_ADMIN` or `STAFF` possessing the `ASSESSMENT_REPORT_APPROVE` permission or "Doctor"/"Psychiatrist" title.
  - Strictly rejects patients and unauthorized staff with HTTP 403 `DOCTOR_APPROVAL_PERMISSION_REQUIRED`.
- **`mapsController.js` & `kieiController.js`**:
  - `getReport`: Rejects patient requests if `approvalStatus !== 'APPROVED'` with HTTP 403 `REPORT_PENDING_APPROVAL` and zero confidential data.
  - `approveReport`: Validates doctor credentials, transitions state to `APPROVED`, records reviewer metadata, and logs an immutable audit event.
  - `rejectReport`: Transitions state to `REJECTED` with clinician notes.

### Rate Limiter Resilience (`rateLimiter.js` & `app.js`)
- Configured `app.set('trust proxy', true)` in Express.
- Created `resolveClientIp` helper taking `X-Forwarded-For` leftmost IP or `CF-Connecting-IP`.
- Raised global limit ceiling to 100,000 requests per 15 minutes.
- Exempted clinical modules (`/modules/`, `/attempt`, `/session`, `/progress`, `/submit`, `/report`, `/assignments`, `/patient`).
- Exempted all authenticated requests carrying `bnh_session`, `bnh_token`, or `Authorization` headers.
- Set `skip: () => true` on `assessmentRateLimiter` so assessment runners are never interrupted.

---

## 4. Frontend UI Components & Interfaces

1. **`PatientDashboardPage.jsx`**:
   - Conditional rendering based on `test.approvalStatus === 'APPROVED'`.
   - If pending: displays amber badge `"Pending Doctor Approval"` and informational alert explaining results will become available upon doctor approval.
   - If approved: displays emerald badge `"Results Approved"` and emerald `"View Approved Report"` action button.
2. **`DoctorAssessmentReviewManager.jsx`**:
   - Built a comprehensive review console embedded directly into `StaffDashboardPage.jsx`.
   - Allows searching by patient name or UHID, filtering by status (`All`, `Pending Approval`, `Approved`, `Held`), and one-click access to clinical reports.
   - Provides direct in-line approval and hold actions with doctor clinical notes.
3. **`MapsClinicalReportView.jsx` & `KieiClinicalReportView.jsx`**:
   - Direct patient URL visits to pending reports render a friendly, secure holding page ("Assessment Submitted — Pending Doctor Approval") with no score leaks.
   - Authorized clinicians see an interactive **Clinical Verification & Doctor Approval Panel** with "Approve & Release to Patient" and "Hold / Needs Review" actions.
4. **`AdminAssignmentsPage.jsx`**:
   - Added approval status indicators (`✓ Approved`, `⏳ Pending Review`, `✕ Held`) to the administrator assignment oversight table.

---

## 5. Verification & Test Suite Results

### Automated Integration Test (`doctorApprovalWorkflow.test.js`)
```
====================================================
BHARTI HOSPITAL — DOCTOR APPROVAL WORKFLOW TEST SUITE
====================================================

--- SUITE 1: Schema & Audit Action Verification ---
[PASS] Audit actions include REPORT_APPROVED and REPORT_REJECTED
[PASS] Authorized role constants are immutable and defined

--- SUITE 2: requireDoctorOrApprovalPermission Middleware Guard ---
[PASS] MAIN_ADMIN is granted approval authority immediately
[PASS] STAFF with ASSESSMENT_REPORT_APPROVE permission is granted approval authority
[PASS] STAFF with Doctor/Psychiatrist designation is granted approval authority
[PASS] Ordinary STAFF without approval permission or doctor designation is REJECTED (403)
[PASS] PATIENT attempting to call approval endpoint is strictly REJECTED (403)
[PASS] Unauthenticated caller is REJECTED with 401

--- SUITE 3: Patient Report Gatekeeping Logic ---
[PASS] Patient accessing report in PENDING_DOCTOR_APPROVAL receives 403 and NO confidential data
[PASS] Historical report without approvalStatus defaults to PENDING_DOCTOR_APPROVAL and is BLOCKED
[PASS] Patient accessing REJECTED report receives 403 and NO confidential data
[PASS] Patient attempting to access another patient approved report receives 403 FORBIDDEN
[PASS] Patient accessing APPROVED report receives 200 and authorized report data

--- SUITE 4: Approval State Transition & Audit Integrity ---
[PASS] Doctor approval updates assignment and report to APPROVED with audit trail
[PASS] Doctor rejection updates assignment and report to REJECTED with review note

====================================================
TOTAL TESTS: 15 | PASSED: 15 | FAILED: 0
====================================================
```

### Frontend Production Build Verification
```
vite v5.4.21 building for production...
✓ 1665 modules transformed.
✓ built in 11.12s
Zero build or TypeScript/JavaScript syntax errors.
```

---

## 6. Deployment Synchronization

All changes are contained strictly inside the `Bharti-Neuropsychiatry-Hospital` repository. The updated rate-limiting resilience, doctor approval workflow, patient holding UI, and staff review dashboard are ready to be pushed to the existing GitHub repository for automatic deployment to Netlify (frontend) and Render (backend).
