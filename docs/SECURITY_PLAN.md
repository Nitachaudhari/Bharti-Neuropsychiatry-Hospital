# Security Architecture & Compliance Plan: Bharti Neuropsychiatry Hospital

## 1. Security Philosophy: Defense in Depth

Because Bharti Neuropsychiatry Hospital handles sensitive psychological evaluations, psychiatric diagnoses, and financial transactions, this platform enforces healthcare-grade security policies across every tier.

---

## 2. Environment Variables & Secret Hygiene

### Principles
- **No Hardcoded Secrets**: Absolute zero tolerance for committing database URIs, API keys, JWT secrets, or encryption keys in source control.
- **Example Templates Only**: Only `.env.example` files containing documentation and placeholder syntax are committed to Git.
- **Runtime Injection**: In production (Render / Netlify), secrets are injected through managed dashboard environment vaults.
- **Validation on Startup**: The backend boots through an environment validator (`src/config/environment.js`) that immediately halts the process if critical keys are missing or malformed.

### Git Ignore Protections
The root and local `.gitignore` files explicitly exclude:
```gitignore
.env
.env.*
!.env.example
*.pem
*.key
*.cert
```

---

## 3. Network & Transport Layer Security

- **Strict HTTPS / TLS 1.3**: All traffic in transit must use HTTPS with modern cipher suites. In production, unencrypted HTTP requests are automatically upgraded.
- **HTTP Security Headers (`Helmet`)**:
  - `Content-Security-Policy` (CSP): Restricts script, style, and frame sources.
  - `Strict-Transport-Security` (HSTS): Enforces browser-level SSL caching for 365 days.
  - `X-Frame-Options`: Set to `DENY` to prevent clickjacking.
  - `X-Content-Type-Options`: Set to `nosniff` to avoid MIME-type sniffing.
  - `Referrer-Policy`: Set to `strict-origin-when-cross-origin`.
- **CORS (Cross-Origin Resource Sharing)**:
  - Whitelist-only policy restricting access strictly to verified frontend origins (`portal.bhartihospital.com` in production; `http://localhost:5173` / `http://localhost:5174` in local development).
  - Credentials flag enabled (`credentials: true`) with origin verification.

---

## 4. Rate Limiting & DoS Mitigation

- **Global Gateway Limiter**: Caps requests to `100 requests per 15 minutes` per IP address for standard browsing.
- **Authentication Limiter**: Hard-capped to `10 attempts per 15 minutes` per IP address (`/api/auth/*`) to defeat brute-force dictionary attacks.
- **Account Lockout Safeguard**: Accounts are locked automatically after repeated failed login attempts, requiring administrative review.

---

## 5. Request Validation & Input Sanitization

- **No Raw Input Pass-Through**: All route handlers validate parameters, queries, and JSON bodies.
- **Type Checking & Whitelisting**: Unexpected fields in request bodies are stripped before reaching service controllers.
- **NoSQL Injection Defense**: Object parameterization and Mongoose strict schema casting block `$where` or regex injection payloads.

---

## 6. Centralized Error Handling & Information Leakage Prevention

- **Error Masking in Production**:
  - In `development`, detailed error messages are logged to assist debugging.
  - In `production`, internal stack traces, database schema details, and driver errors are suppressed; the API returns a generic, user-safe response with an error tracking ID.
- **Standardized API Envelope**:
  ```json
  {
    "success": false,
    "error": {
      "code": "BAD_REQUEST",
      "message": "Human readable explanation"
    },
    "timestamp": "2026-11-24T16:00:00.000Z"
  }
  ```

---

## 7. Secure Logging & PHI Redaction

- **Zero PHI / PII in Logs**:
  - Passwords, credit card details, tokens, and patient psychiatric responses are strictly prohibited from log streams.
- **Tamper-Evident MongoDB Audit Logging**:
  - All security events (logins, failed attempts, staff creations, status changes, password resets) are written to an append-only `AuditLogs` collection containing timestamp, actor, action, IP origin, and details.

---

## 8. External Psychological Test Integration Security

To securely dispatch patients to third-party hosted test applications without exposing personal health records:
1. **Single-Use Launch Tokens**: The portal generates a short-lived, digitally signed JWT containing only `sessionId`, `testCode`, and an expiration time (e.g. 15 minutes). No patient name or medical history is sent.
2. **HMAC Webhook Verification**: When external test applications notify the portal of completion, payloads must be signed using SHA-256 HMAC with an integration secret. Unsigned or invalidly signed webhooks are rejected with `401 Unauthorized`.
3. **Report Visibility Gating**: Test results are flagged as `isReportVisibleToPatient: false` until a licensed hospital psychologist reviews and approves the report.

---

## 9. Phase 4 Implemented Authentication & RBAC Architecture

### 9.1 Role Hierarchy
The platform strictly implements three roles:
1. `MAIN_ADMIN`: Dr. Parag Keshav Mahajan (`BNH-STF-001`). Complete administrative authority, staff account management, system settings, and audit stream access. The Medical Director account cannot be deactivated or locked.
2. `STAFF`: Hospital staff members, psychologists, and receptionists. Authorized for clinical test prescriptions, patient management, and report viewing. Cannot access admin console, manage staff, or view audit logs.
3. `PATIENT`: Verified patients with records created in-person at hospital reception. Authorized to access assigned assessments and view profile. Cannot self-register online and cannot access staff/admin consoles.

### 9.2 Session Management & Cookie Security
- **Cookie Name**: `bnh_session`
- **Security Flags**:
  - `HttpOnly`: Prevents client-side JavaScript access (mitigating XSS session theft).
  - `Secure`: Transmitted strictly over HTTPS in production.
  - `SameSite: Lax`: Blocks cross-site request forgery in top-level navigation.
  - `Path=/`: Scoped to entire domain.
- **Storage Restriction**: Raw JWTs, passwords, and session identifiers are strictly prohibited from being persisted in `localStorage` or `sessionStorage`. State is maintained in-memory in React `AuthContext` and re-hydrated via `GET /api/auth/me`.

### 9.3 Anti-CSRF Custom Header Protection
State-changing API requests (`POST`, `PUT`, `PATCH`, `DELETE`) authenticated via cookies require custom headers (`X-Requested-With: XMLHttpRequest` or `X-CSRF-Token`). Browsers do not permit cross-site scripts to attach custom headers without preflight approval.

### 9.4 Password & Cryptographic Controls
- **Bcrypt Hashing**: Passwords stored exclusively as salted hashes with cost factor 12.
- **Output Masking**: Mongoose `toJSON` transform automatically deletes `passwordHash` from all documents before serialization.
- **First-Login Password Rotation**: Staff accounts provisioned with temporary passwords have `passwordChangeRequired: true`, forcing immediate password reset upon first authentication.

---

## 10. Phase 5 Implemented Patient Data & Access Control Architecture

### 10.1 Walk-In Intake & No Public Self-Registration
- Patients cannot self-register through public forms. All patient accounts are provisioned by authorized clinic staff (`STAFF` or `MAIN_ADMIN`) upon physical presentation or formal clinical intake.
- The registration endpoint (`POST /api/patients`) requires `requireStaff` middleware. Requests by unauthenticated users or patients return `401 Unauthorized` or `403 Forbidden`.

### 10.2 Cryptographic Isolation & Password Handover Slips
- **No Plaintext Passwords**: Neither temporary nor permanent passwords are ever stored in plaintext in MongoDB. Passwords are saved strictly as bcrypt salted hashes (cost factor 12).
- **One-Time Handover**: When a patient account is created or reset, the temporary password is generated securely and returned **only once** in the immediate API response (`portalCredentials`) so the staff member can print or hand over the physical slip. It is never stored in subsequent database fields, logs, or lists.
- **Mandatory Rotation**: The `passwordChangeRequired` flag is initialized to `true` for all temporary credentials, requiring the patient to establish their own private password upon first portal session.

### 10.3 Demographic Data Minimization & Privacy
- Only administrative contact and demographic data (`fullName`, `phoneNumber`, `gender`, `dob`/`age`, `city`, `emergencyContactName`, `emergencyContactPhone`) are recorded during intake.
- Sensitive psychological histories, psychiatric diagnoses, and intake narratives are strictly separated from intake documents.

### 10.4 Tenant-Like Patient Isolation
- `GET /api/patients/:id` enforces that a caller with role `PATIENT` can **only** retrieve their own record matching `req.user._id` or `req.user.patientId`. Attempts to view any other patient's record are blocked with `403 Insufficient permissions`.
- Patient listings and batch exports are restricted exclusively to `STAFF` and `MAIN_ADMIN`.

### 10.5 Real-Time Status Toggles & Account Deactivation
- Deactivating a patient (`status: 'INACTIVE'`) immediately revokes access. Every authenticated request verifies status in `authenticateUser` middleware; inactive accounts receive `403 Account deactivated` without delay.
- Reactivating the account immediately restores login privileges.

---

## 11. Phase 6 Implemented Test Management & URL Security Architecture

### 11.1 Deployed Application URL Validation & Protocol Whitelisting
- **Strict HTTPS Enforcement**: In production environments, test applications registered in the hospital registry must use `https://`. Insecure `http://` configurations are rejected.
- **Dangerous Protocol Rejection**: Protocols such as `javascript:`, `data:`, `file:`, `vbscript:`, and `blob:` are permanently rejected by server-side validator (`validateTestUrl`).
- **URL Privacy**: Registered application endpoints are never exposed through public unauthenticated endpoints or to users with the `PATIENT` role. APIs returning test definitions require active `STAFF` or `MAIN_ADMIN` credentials.

### 11.2 Role-Based Test Management Authorization
- **Registration & Editing**: `MAIN_ADMIN` and `STAFF` can register assessments, update descriptions, and toggle between `ACTIVE` and `INACTIVE`.
- **Archiving**: Permanent archiving (`PATCH /api/tests/:id/archive`) is strictly restricted to `MAIN_ADMIN` (`Dr. Parag Keshav Mahajan`). Staff members attempting to archive receive `403 Insufficient permissions`.
- **Patient Exclusion**: `PATIENT` accounts cannot access `/api/tests` or any test management routes.

### 11.3 Decoupled External Application Boundary
- External psychological test applications (e.g. Adult Personality Assessment, Introvert-Extrovert Assessment) are independently hosted and remain completely decoupled from the hospital portal.
- The hospital system does not assume that a hidden or obscure URL provides security. Patient-specific execution will be bound to single-use cryptographic launch tokens in Phase 7 and Phase 8.

---

## 12. Phase 7 Implemented Patient Test Assignment & Access Management Security Architecture

### 12.1 Identity-Bound Patient Access (Anti-IDOR)
- **Session Identity Enforcement**: The patient endpoint `GET /api/patient/my-assigned-tests` derives the target patient identity exclusively from `req.user._id` verified from the signed session cookie.
- **Client Parameter Neutralization**: The endpoint ignores any client-supplied `patientId`, `userId`, or body arguments. A malicious patient cannot tamper with request parameters to view another patient's prescribed tests.

### 12.2 Raw Application URL Concealment
- **Projection Filtering**: In `getMyAssignedTests`, the populated `testId` document strictly specifies:
  `select: 'name code shortDescription detailedDescription category instructions estimatedDuration version status thumbnail'`.
- The sensitive deployed endpoint (`applicationUrl`) is omitted from patient-facing API responses. Patients cannot bypass the portal or launch tests prematurely.

### 12.3 Status Gating & Immediate Access Termination
- **Account State Check**: If a patient account is deactivated (`status: 'INACTIVE'`), access to assigned tests is immediately rejected with `403 Account inactive`.
- **Test State Check**: If an assessment is deactivated (`status: 'INACTIVE'`) or archived (`status: 'ARCHIVED'`) by administration, existing assignments for that test are immediately hidden from the patient portal.
- **Immediate Revocation**: Revoking an assignment (`status = 'REVOKED'`) takes effect in real time; the test ceases to be returned to the patient on their next request.

### 12.4 Server-Side UTC Expiry Synchronization
- **Clock Authority**: Expiration comparisons strictly use server-side UTC timestamps (`new Date()`). Client-side device clock manipulation cannot extend an expired assignment.
- **Automatic Status Transition**: Queries verify `expiresAt < now` and update matching assignments to `EXPIRED` in MongoDB Atlas, logging `ASSIGNMENT_EXPIRED` in the tamper-evident audit trail.

### 12.5 Duplicate Assignment Defense
- At the controller level, attempting to create an assignment for a patient who already has an active assignment (`status: 'ASSIGNED'`) for the same assessment is blocked with `409 Conflict`.
- A compound index `{ patientId: 1, testId: 1, status: 1 }` guarantees rapid indexed uniqueness checks.



