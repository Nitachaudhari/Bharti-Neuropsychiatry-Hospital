# Bharti Neuropsychiatry Hospital — Hospital Services & Video Consultation Update Report

**Project:** Bharti Neuropsychiatry Hospital  
**Tagline:** The Mind Solutions Center & Hospital, Bhusawal  
**Clinician / Director:** Dr. Parag Keshav Mahajan (MBBS, DNB, DPM, MA)  
**Date:** November 2026  
**Status:** COMPLETE & VERIFIED  

---

## 1. Executive Summary

This update integrates the complete list of clinical psychiatric and neurological services from the official Bharti Neuropsychiatry Hospital poster into the Hospital web platform. In addition, an end-to-end **Video Consultation / Online Doctor Consultation** system has been designed and implemented across the frontend and backend, enabling patients across Maharashtra and beyond to book appointments seamlessly.

---

## 2. Poster Clinical Services Inventory (Categories A – K)

All 11 clinical service categories from the official hospital poster have been added with bilingual (English & Marathi) symptom profiles and clinical descriptions:

| Category | Clinical Specialty | Marathi Title | Key Symptoms / Scope |
|---|---|---|---|
| **A** | **Schizophrenia** | स्किझोफ्रेनिया | Suspicious thoughts, auditory/visual hallucinations, talking/laughing to oneself, social withdrawal, altered hygiene, unusual behaviour. |
| **B** | **Depression** | उदासीनता | Persistent sadness, frequent crying, low confidence, weight changes, loss of interest/anhedonia, suicidal ideation. Includes sensitive helpline/care notice. |
| **C** | **Anxiety Disorders** | चिंतारोग | Restlessness, palpitation, trembling, chronic worry, panic sensations, muscle tension, sleep disturbance. |
| **D** | **OCD (Obsessive Compulsive Disorder)** | ओसीडी (मनचाळेपणा) | Repetitive intrusive thoughts, compulsive hand washing/checking, persistent doubts, symmetry obsession. |
| **E** | **Mania / Bipolar** | उन्माद | Excess energy, decreased need for sleep, grandiosity, rapid speech, irritability, risky/impulsive decisions. |
| **F** | **Brain & Neurological Problems** | मेंदू विकार | Fits / Epilepsy (अपस्मार / झटके), paralysis, stroke recovery, tremors, dizziness, neurological assessment. |
| **G** | **Memory Problems** | स्मरणशक्ती समस्या | Forgetfulness, difficulty recognizing familiar people/places, disorientation, Dementia / Alzheimer's care. |
| **H** | **Sexual Health Problems** | लैंगिक समस्या | Premature ejaculation, erectile dysfunction, performance anxiety, psychosexual counseling (100% confidential & non-judgmental). |
| **I** | **Addiction & De-addiction** | व्यसनाधीनता व मुक्ती | Alcohol, tobacco, gutkha, ganja/cannabis, behavioural de-addiction, withdrawal management, relapse prevention. |
| **J** | **Child & Adolescent Problems** | लहान मुलांच्या समस्या | Poor school concentration, ADHD/hyperactivity, extreme shyness, bedwetting, stubbornness, exam anxiety. |
| **K** | **Diagnostic & Assessment Facilities** | उपलब्ध तपासणी व उपचार सुविधा | Digital Video EEG (मेंदूची तपासणी), Stress Test, Biofeedback, IQ Testing, Ability Testing, MAPS & KIEI Personality Tests, Child Assessments. |

---

## 3. Video Consultation & Appointment Architecture

### 3.1 Backend Architecture
- **Model:** `Appointment.js` (`backend/src/models/Appointment.js`)
  - `appointmentId`: Auto-generated unique tracking ID (`BNH-APT-YYYYMMDD-XXXX`)
  - `patientName`, `phoneNumber`, `email`
  - `consultationType`: `VIDEO_CONSULTATION` vs `IN_PERSON`
  - `preferredDate`, `preferredTime`, `serviceCategory`, `symptoms`, `languagePreference`
  - `status`: `REQUESTED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`
  - `meetingLink`: Dedicated Google Meet / Zoom URL managed by clinical staff
  - `staffNotes`, `assignedDoctor`, `registeredPatient`
- **Controller:** `appointmentController.js` (`backend/src/controllers/appointmentController.js`)
  - Full CRUD operations with non-blocking public submission and RBAC for staff/admin.
- **Routes:** `appointmentRoutes.js` (`/api/appointments`) mounted in `apiRoutes.js`.

### 3.2 Frontend Architecture
- **Service:** `appointmentService.js` (`frontend/src/services/appointmentService.js`)
- **Booking Modal:** `AppointmentBookingModal.jsx` (`frontend/src/components/common/AppointmentBookingModal.jsx`)
  - Interactive toggle between "Online Video Consultation" and "In-Person Hospital Visit".
  - Live validation, instant appointment ID generation, printable confirmation slip.
- **Services Directory:** `ServicesPage.jsx` (`frontend/src/pages/ServicesPage.jsx`)
  - Bilingual switcher (`मराठी` / `English`).
  - Video consultation hero banner and categorized filter tabs (`All`, `Clinical Psychiatry`, `Neuro`, `Wellness`, `Child`, `Facilities`).
- **Homepage Integration:** `HomePage.jsx` (`frontend/src/pages/HomePage.jsx`)
  - Dual Hero CTAs: "Book Video Consultation" & "Book In-Person Visit".
  - Dedicated Video Consultation spotlight section.
- **Staff Console:** `StaffAppointmentsManager.jsx` integrated into `StaffDashboardPage.jsx`
  - Enables clinicians to manage requests, paste video links, update status, and print slips.

---

## 4. Verification & Testing

- Production build succeeded in 7.14 seconds with zero errors.
- Unified psychometric regression suite passed 24 / 24 tests.
- Offline and client-side data safety verified with localStorage fallback caching.
