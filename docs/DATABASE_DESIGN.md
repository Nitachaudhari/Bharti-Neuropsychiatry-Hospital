# Database Design Specification: Bharti Neuropsychiatry Hospital

## 1. Overview
The persistence layer utilizes **MongoDB Atlas** managed clusters accessed via **Mongoose ORM**. The schema is engineered to guarantee strict referential integrity, financial auditability, tamper-evident payment tracking, and healthcare data confidentiality.

---

## 2. Entity Relationship Overview

```
 [Users (Patients)] 1 ───< N [Orders] 1 ───< N [Payments]
         │                          │
         │                          └───< N [TestSessions] 1 ─── 1 [TestResults]
         │                                       │
         └───────────────────────────────────────┘
                                                 │
                                                 v
                                          [Tests (Catalog)]

 [Admins / Staff] 1 ───< N [AuditLogs] (Captures manual activation, overrides, refunds)
```

---

## 3. Detailed Proposed Collection Schemas

### 3.1 `Users` Collection (Unified Authentication & RBAC)
Stores hospital users across all three official roles: `MAIN_ADMIN`, `STAFF`, and `PATIENT`.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique user identifier |
| `fullName` | String | Required, Trim | Patient's legal full name or Staff name |
| `username` | String | Required, Unique, Lowercase | Unique login identifier (e.g. `ram4989`, `dr.parag`, `nita.chaudhari`) |
| `phoneNumber` | String | Unique, Sparse, Indexed | 10-digit Indian mobile number (`^[6-9]\d{9}$`) |
| `email` | String | Unique, Sparse, Lowercase | Email address for alerts and notifications |
| `passwordHash` | String | Required | Bcrypt Salt 12 hashed password (never exposed in API) |
| `role` | String | Enum: `MAIN_ADMIN`, `STAFF`, `PATIENT` | Strict role authorization |
| `status` | String | Enum: `ACTIVE`, `INACTIVE`, `LOCKED` | Account lifecycle state (default `ACTIVE`) |
| `patientId` | String | Unique, Sparse, Uppercase | Official hospital MRN (e.g. `BNH-PAT-2026-002`) |
| `staffId` | String | Unique, Sparse, Uppercase | Staff employee identifier (e.g. `BNH-STF-002`) |
| `dob` | String | Optional, Trim | Date of birth string (`YYYY-MM-DD` or `DD/MM/YYYY`) |
| `age` | Number | Optional | Patient age in years |
| `gender` | String | Enum | `'Male'`, `'Female'`, `'Other'`, `'Prefer not to say'` |
| `city` | String | Optional, Default: `'Bhusawal'` | Patient residence city/town |
| `address` | String | Optional | Patient postal address |
| `emergencyContactName` | String | Optional | Emergency contact full name |
| `emergencyContactPhone` | String | Optional | 10-digit emergency contact phone |
| `notes` | String | Optional | Administrative/intake notes only |
| `passwordChangeRequired` | Boolean | Default: `false` | True for temporary handover passwords |
| `failedLoginAttempts` | Number | Default: `0` | Lock threshold trigger (at 5 failed attempts) |
| `lastLoginAt` | Date | Optional | Most recent session timestamp |
| `createdAt` / `updatedAt` | Date | Timestamps | Automatic Mongoose timestamps |

---

### 3.2 `Admins` Collection (Staff & Clinicians)
Stores hospital staff, receptionists, clinical psychologists, and super-administrators.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique staff ID |
| `name` | String | Required | Staff member full name |
| `email` | String | Unique, Required | Official hospital email |
| `passwordHash` | String | Required | High-entropy salted hash |
| `role` | String | Enum | `'super_admin'`, `'hospital_admin'`, `'receptionist'`, `'psychologist'` |
| `staffCode` | String | Unique | Front-desk badge/employee ID |
| `isActive` | Boolean | Default: `true` | Revocation status |
| `lastLogin` | Date | Optional | Last recorded access timestamp |

---

### 3.3 `Tests` Collection (Psychological Assessment Catalog — Implemented Phase 6)
Defines each psychological assessment available, its clinical purpose, category, and independently deployed application endpoint.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique test ID |
| `name` | String | Required, Trim | Assessment display name (e.g. `'Adult Personality Assessment'`) |
| `code` | String | Required, Unique, Indexed | Unique uppercase slug/identifier (e.g. `'PERS-ADULT-01'`) |
| `shortDescription`| String | Required, Trim | Brief summary for clinical staff & dashboard (max 250 chars) |
| `detailedDescription` | String | Optional, Trim | Psychiatric scope, clinical indicators, and indications (max 2000 chars) |
| `category` | String | Required, Enum, Indexed | `'Cognitive Profiling'`, `'Affective Health'`, `'Executive Function'`, `'Personality Psychometry'`, `'Neuropsychological Battery'`, `'Pediatric Behavioral'`, `'General Psychological'` |
| `applicationUrl` | String | Required, Trim | Secure HTTPS endpoint pointing to the independently deployed application |
| `instructions` | String | Optional, Trim | Patient preparatory and pre-test instructions (max 1500 chars) |
| `estimatedDuration` | String | Trim, Default: `'25-30 mins'` | Expected time to complete |
| `version` | String | Trim, Default: `'1.0.0'` | Assessment battery version |
| `thumbnail` | String | Optional, Trim | Optional icon or preview image URL |
| `displayOrder` | Number | Default: `0` | Sequence order for dashboard and catalog |
| `status` | String | Enum, Indexed | `'ACTIVE'`, `'INACTIVE'`, `'ARCHIVED'` (Default: `'ACTIVE'`) |
| `createdBy` | ObjectId | Ref to `User` | Creator staff or admin ID |
| `updatedBy` | ObjectId | Ref to `User` | Last modifier staff or admin ID |
| `createdAt` / `updatedAt` | Date | Timestamps | Automatic Mongoose timestamps |

---

### 3.4 `TestAssignments` Collection (Implemented Phase 7)
Records clinical test prescriptions assigning registered assessments to specific patients.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique assignment identifier |
| `patientId` | ObjectId | Ref to `User`, Required, Indexed | Patient who owns the prescription |
| `testId` | ObjectId | Ref to `Test`, Required, Indexed | Prescribed assessment battery |
| `assignedBy` | ObjectId | Ref to `User`, Required | Clinician or coordinator who assigned the test |
| `assignedAt` | Date | Default: `Date.now`, Indexed | Server UTC timestamp of assignment |
| `expiresAt` | Date | Optional, Indexed | Expiration date/time after which test is inaccessible |
| `status` | String | Enum, Indexed | `'ASSIGNED'`, `'REVOKED'`, `'EXPIRED'` (Default: `'ASSIGNED'`) |
| `revokedAt` | Date | Optional | Timestamp when revoked |
| `revokedBy` | ObjectId | Ref to `User`, Optional | Staff member who revoked access |
| `staffNotes` | String | Optional | Confidential internal staff notes (never exposed to patient) |
| `createdAt` / `updatedAt` | Date | Timestamps | Automatic Mongoose timestamps |

---

### 3.5 `Orders` Collection
Represents a cart or request by a patient or front-desk staff to acquire one or more tests.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique Order ID |
| `orderNumber` | String | Unique, Indexed | Human-readable identifier (e.g. `'BORD-202611-0001'`) |
| `patientId` | ObjectId | Ref: `'Users'`, Indexed | Patient who owns the order |
| `items` | Array | Required | Array of `{ testId, testTitle, priceInINR }` |
| `totalAmount` | Number | Required | Sum of line items in INR |
| `discountAmount` | Number | Default: 0 | Applied concession/discount |
| `netPayable` | Number | Required | `totalAmount - discountAmount` |
| `status` | String | Enum | `'created'`, `'pending_payment'`, `'paid'`, `'cancelled'`, `'refunded'` |
| `orderChannel` | String | Enum | `'online_patient'`, `'hospital_counter'`, `'doctor_prescription'` |
| `createdStaffId` | ObjectId | Ref: `'Admins'`, Optional | Staff member if created at reception counter |
| `notes` | String | Optional | Counter/prescription annotations |

---

### 3.5 `Payments` Collection
Records every financial transaction across all payment methods.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique Payment ID |
| `orderId` | ObjectId | Ref: `'Orders'`, Indexed | Linked order |
| `patientId` | ObjectId | Ref: `'Users'`, Indexed | Payer |
| `amount` | Number | Required | Transaction amount in INR |
| `currency` | String | Default: `'INR'` | Currency code |
| `paymentMethod` | String | Enum | `'razorpay'`, `'cash'`, `'offline_upi'`, `'complimentary'`, `'manual_admin_waiver'` |
| `paymentStatus` | String | Enum | `'initiated'`, `'captured'`, `'failed'`, `'refunded'`, `'verified_by_staff'` |
| **Razorpay Specifics** | Object | Optional | Sub-document for online payments: |
| ├ `razorpayOrderId` | String | Sparse Index | Razorpay Order ID (`order_xxx`) |
| ├ `razorpayPaymentId`| String | Sparse Index | Razorpay Payment ID (`pay_xxx`) |
| └ `razorpaySignature`| String | Optional | Cryptographic verification signature |
| **Offline Counter Specifics**| Object | Optional | Sub-document for counter collections: |
| ├ `receiptNumber` | String | Sparse Index | Physical paper receipt number |
| ├ `collectedByStaffId` | ObjectId | Ref: `'Admins'` | Receptionist who accepted cash/verified UPI |
| ├ `upiReferenceNumber` | String | Optional | Bank UTR / UPI reference from customer phone |
| └ `verificationNote` | String | Optional | e.g. "Verified in hospital HDFC UPI account" |
| **Complimentary / Manual Waiver** | Object | Optional | Sub-document for authorized exemptions: |
| ├ `approvedByDoctorId` | ObjectId | Ref: `'Admins'` | Senior doctor approving free access |
| └ `clinicalReason` | String | Optional | e.g. "Inpatient psychiatric evaluation protocol" |
| `refundDetails` | Object | Optional | `{ refundId, refundAmount, refundedAt, reason }` |
| `paidAt` | Date | Optional | Timestamp of confirmed settlement |

---

### 3.6 `TestSessions` Collection
Controls the lifecycle of a patient's access to an individual assessment.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique session ID |
| `sessionToken` | String | Unique, Indexed | Cryptographically random or JWT token for launch |
| `orderId` | ObjectId | Ref: `'Orders'` | Originating order |
| `paymentId` | ObjectId | Ref: `'Payments'` | Associated verified payment |
| `patientId` | ObjectId | Ref: `'Users'`, Indexed | Patient taking the test |
| `testId` | ObjectId | Ref: `'Tests'`, Indexed | Targeted assessment |
| `status` | String | Enum | `'active'`, `'in_progress'`, `'completed'`, `'expired'`, `'revoked'` |
| `maxAttempts` | Number | Default: 1 | Test retake limits |
| `attemptsUsed` | Number | Default: 0 | Recorded attempt counter |
| `expiresAt` | Date | Required, Indexed | Validity window (e.g. 7 days from purchase) |
| `firstAccessedAt`| Date | Optional | When patient first clicked through to external app |
| `completedAt` | Date | Optional | Webhook timestamp indicating test completion |
| `activationSource`| String | Enum | `'razorpay_instant'`, `'cash_counter'`, `'staff_upi'`, `'admin_override'` |

---

### 3.7 `TestResults` Collection
Stores normalized clinical outputs sent back from external test applications.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique Result ID |
| `sessionId` | ObjectId | Ref: `'TestSessions'`, Unique | Linked session |
| `patientId` | ObjectId | Ref: `'Users'`, Indexed | Patient |
| `testId` | ObjectId | Ref: `'Tests'` | Assessment type |
| `summaryScore` | Number | Optional | Primary numeric score/index |
| `clinicalInterpretation`| String | Optional | Automated diagnostic tier (e.g. "Severe Depression") |
| `rawResponsesSecureUrl`| String | Optional | Encrypted cloud link to item-level responses |
| `reportPdfUrl` | String | Optional | Secure pre-signed URL to clinical PDF report |
| `isReportVisibleToPatient` | Boolean | Default: `false` | Gated: Requires doctor review before patient view |
| `reviewedByDoctorId`| ObjectId | Ref: `'Admins'`, Optional | Attending clinical psychologist |
| `doctorRemarks` | String | Optional | Clinical notes added by doctor |
| `completedAt` | Date | Required | Completion date |

---

### 3.8 `AuditLogs` Collection
Tamper-evident trail of administrative, financial, and clinical overrides.

| Field | Type | Attributes | Description |
|---|---|---|---|
| `_id` | ObjectId | Primary Key | Unique log entry ID |
| `action` | String | Required, Indexed | e.g. `'MANUAL_TEST_ACTIVATION'`, `'PAYMENT_REFUND'`, `'PRICE_CHANGE'` |
| `performedByStaffId` | ObjectId | Ref: `'Admins'`, Indexed | Staff identity |
| `targetEntity` | String | Required | e.g. `'Payment'`, `'TestSession'`, `'User'` |
| `targetId` | ObjectId | Required | ID of affected entity |
| `changes` | Object | Optional | Diff of previous vs updated state |
| `justification` | String | Required | Mandatory reason input for manual actions |
| `ipAddress` | String | Required | Client IP address of operator |
| `userAgent` | String | Optional | Client browser/device fingerprint |
| `timestamp` | Date | Default: `Date.now`, Indexed | Exact UTC time |

---

## 4. Indexing & Optimization Strategy

1. **Compound Index**: `{ patientId: 1, status: 1 }` on `TestSessions` for instant patient dashboard loading.
2. **Compound Index**: `{ orderId: 1, paymentStatus: 1 }` on `Payments` for rapid checkout reconciliation.
3. **TTL Index (Time to Live)**: `expiresAt` on `TestSessions` to automatically flag expired access tokens.
4. **Unique Index**: `sessionToken` on `TestSessions` to prevent replay attacks and duplicate entries.
5. **Auditing Index**: `{ timestamp: -1, action: 1 }` on `AuditLogs` for compliance queries.
