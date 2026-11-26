# BHARTI NEUROPSYCHIATRY HOSPITAL
## Unified Platform Deployment & Operations Guide

**Medical Director:** Dr. Parag Keshav Mahajan, M.D. (Psychiatry)  
**Hospital Facility:** The Mind Solutions Center & Hospital, Bhusawal, Maharashtra, India  
**Target Project:** `Bharti-Neuropsychiatry-Hospital`  
**Frontend Deployment:** Netlify  
**Backend Deployment:** Render (Web Service)  
**Database:** MongoDB Atlas  
**Date:** November 2026

---

## 1. Unified Architecture Overview

The previous 3-application architecture (with 3 frontends, 3 backends, and 3 databases) is now **consolidated into a single, cohesive hospital application**:

- **Single Frontend (Netlify):** Hosts the public hospital website, patient portal, staff dashboard, and internal assessment runners for MAPS and KIEI.
- **Single Backend (Render):** Hosts the Express API gateway, authentication, patient management, assignment lifecycle, and psychometric scoring engines.
- **Single Database (MongoDB Atlas):** Hosts all collections under `bharti_hospital_portal`.

---

## 2. Environment Variables Configuration

### A. Hospital Backend (`backend/.env` on Render)

```ini
NODE_ENV=production
PORT=5000

# MongoDB Atlas Primary Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/bharti_hospital_portal?retryWrites=true&w=majority

# JWT Session Authentication Secret
JWT_SECRET=bnh_prod_jwt_secret_secure_key_2026
JWT_EXPIRES_IN=7d

# CORS Allowed Origins
CORS_ORIGIN=https://bhartineuropsychiatryhospital.netlify.app

# Cookie Security (Production)
COOKIE_SECURE=true
COOKIE_SAME_SITE=none
COOKIE_DOMAIN=.netlify.app

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### B. Hospital Frontend (`frontend/.env` on Netlify)

```ini
VITE_API_BASE_URL=https://bharti-hospital-portal-backend.onrender.com/api
VITE_HOSPITAL_NAME=Bharti Neuropsychiatry Hospital
VITE_DOCTOR_NAME=Dr. Parag Keshav Mahajan
```

---

## 3. Netlify Frontend Deployment Setup

1. **Repository:** Link `https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital.git`
2. **Base Directory:** `frontend`
3. **Build Command:** `npm run build`
4. **Publish Directory:** `dist`
5. **SPA Redirect Rule:** Ensure `frontend/public/_redirects` contains:
   ```
   /*    /index.html   200
   ```
   *(This ensures deep routes like `/portal/assessments/maps/:id` and `/staff/assessments/kiei/report/:id` resolve without 404 errors).*

---

## 4. Render Backend Deployment Setup

1. **Service Type:** Web Service (Node.js)
2. **Root Directory:** `backend`
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. **Health Check Path:** `/api/health`
6. **Auto Deploy:** Yes (tracks `main` branch)

---

## 5. Pre-Deployment Validation Checklist

- [x] Run psychometric regression suite: `npm test` in `backend` (24/24 passing).
- [x] Run production build: `npm run build` in `frontend` (Exit code 0, 1655 modules).
- [x] Verify source projects are untouched: `Personality Test System` and `IntrovertExtrovrt` clean.
- [x] Verify route protection: only authenticated patients can open assigned assessments.
- [x] Verify role-based access: staff and doctor can access full clinical Sten & C-scale reports.

---

## 6. Post-Deployment Verification Protocol

1. **Doctor / Staff Workflow:**
   - Log into `/login` with credentials (`bnh_admin` or `Nita Chaudhari`).
   - Open `/staff/assignments`.
   - Prescribe MAPS Adult Personality Assessment or KIEI to an active patient.

2. **Patient Workflow:**
   - Patient logs into `/login`.
   - Patient opens `/patient/dashboard`.
   - Prescribed assessment appears in "My Assigned Assessments".
   - Click "Start Assessment".
   - Verification: Patient is routed **directly** to `/portal/assessments/maps/:id` or `/portal/assessments/kiei/:id` with **zero second login prompts**.
   - Complete assessment and submit.
   - Verification: Patient sees "Assessment Submitted Successfully" confirmation.

3. **Clinical Review Workflow:**
   - Staff/Doctor opens `/staff/assignments`.
   - Completed assessment displays "Completed" status badge.
   - Click "View Clinical Report".
   - Full 20-dimension Sten chart / C-scale profile renders with "Print / Export PDF" option.
