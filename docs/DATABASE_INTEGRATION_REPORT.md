# BHARTI NEUROPSYCHIATRY HOSPITAL
## Unified Database Integration Report

**Medical Director:** Dr. Parag Keshav Mahajan, M.D. (Psychiatry)  
**Database Cluster:** MongoDB Atlas  
**Database Name:** `bharti_hospital_portal`  
**Target Backend:** `Bharti-Neuropsychiatry-Hospital/backend`  
**Date:** November 2026  
**Status:** FULLY CONSOLIDATED & COMPATIBLE

---

## 1. Single Database Schema Topology

All collections coexist inside the primary hospital database `bharti_hospital_portal` with zero namespace collisions or destructive field migrations:

```
bharti_hospital_portal
│
├── Core Hospital Collections
│   ├── users                     (Admin, Staff, Patients)
│   ├── tests                     (Prescribable Psychological Batteries)
│   ├── testassignments           (Clinical Prescriptions & Lifecycle)
│   ├── auditlogs                 (HIPAA/GDPR Compliance Trail)
│   ├── launchtickets             (Legacy external integration tickets)
│   └── processedcallbacks        (Legacy webhook audit logs)
│
├── MAPS Assessment Module Collections
│   ├── maps_test_attempts        (Question responses, status, timestamps)
│   └── maps_reports              (Raw scores, Sten profile, narrative)
│
└── KIEI Assessment Module Collections
    ├── kiei_test_sessions        (70 item responses across blocks A-E)
    └── kiei_assessment_reports   (Raw score, C-scale, Z-score, solutions)
```

---

## 2. Collection Schemas & Cross-References

### A. `maps_test_attempts`
- `testAttemptId`: String (Unique, Indexed)
- `assignmentId`: ObjectId -> ref: `TestAssignment` (Indexed)
- `patientId`: ObjectId -> ref: `User` (Indexed)
- `patientCode`: String (e.g. `BNH-PAT-001`)
- `patientName`: String
- `age`: Number
- `sex`: String (`male`, `female`, `combined`)
- `answers`: Map of String -> String (Q1 to Q147)
- `status`: String (`in_progress`, `completed`)
- `rawScores`: Map of String -> Number
- `stenScores`: Map of String -> Mixed
- `questionScores`: Array of audit trace objects
- `timestamps`: `createdAt`, `updatedAt`, `completedAt`

### B. `maps_reports`
- `patientId`: ObjectId -> ref: `User`
- `assignmentId`: ObjectId -> ref: `TestAssignment`
- `testAttemptId`: String
- `rawScores`: Map of String -> Number
- `stenScores`: Map of String -> Mixed
- `profile`: Array of `{ code, name, rawScore, stenScore, highScoreDescription }`
- `analysis`: `{ validityStatus, summaryText, overallAnalysis }`
- `normGroup`: String (`male`, `female`, `combined`)
- `language`: String (`en`, `hi`, `mr`)
- `timestamps`: `createdAt`, `updatedAt`

### C. `kiei_test_sessions`
- `sessionId`: String (Unique, Indexed)
- `assignmentId`: ObjectId -> ref: `TestAssignment` (Indexed)
- `patientId`: ObjectId -> ref: `User` (Indexed)
- `testLanguage`: String (`en`, `hi`, `mr`)
- `status`: String (`pending`, `in_progress`, `completed`)
- `answers`: Array of `{ questionNumber, block, selectedOption, answeredAt }`
- `rawScore`: Number
- `cScaleScore`: Number
- `classification`: String
- `timestamps`: `createdAt`, `updatedAt`, `completedAt`

### D. `kiei_assessment_reports`
- `reportId`: String (Unique, Indexed)
- `testSession`: ObjectId -> ref: `KieiTestSession`
- `assignmentId`: ObjectId -> ref: `TestAssignment`
- `patient`: ObjectId -> ref: `User`
- `psychologistName`: String (`Dr. Parag Mahajan`)
- `language`: String
- `rawScore`: Number
- `cScaleScore`: Number
- `classification`: String
- `interpretationText`: String
- `clinicalGuidance`: Mixed `{ detailedExplanation, dailyLifeImpact, clinicalSolutions }`
- `blockScores`: `{ A, B, C, D, E }`
- `zScore`: Number
- `generatedAt`: Date

---

## 3. Database Indexes Strategy

| Collection | Indexed Fields | Index Purpose |
| :--- | :--- | :--- |
| `maps_test_attempts` | `{ assignmentId: 1 }` | Fast attempt lookup on assessment launch |
| `maps_test_attempts` | `{ patientId: 1, status: 1 }` | Patient resume query optimization |
| `maps_reports` | `{ assignmentId: 1 }` | Clinical report retrieval by assignment |
| `kiei_test_sessions` | `{ assignmentId: 1 }` | Session lookup on assessment launch |
| `kiei_assessment_reports` | `{ assignmentId: 1 }` | Clinical report retrieval by assignment |
| `testassignments` | `{ patientId: 1, status: 1 }` | Patient dashboard assigned tests listing |
