# PHASE 8 — DEPLOYMENT & OPERATIONS GUIDE
## Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal
### Zero-Downtime Deployment & Verification of Independent External Assessment Systems

---

## 1. Environment Variable Configuration Checklist

To safeguard clinical secrets, never hardcode tokens or commit `.env` files into source control. Configure the following environment variables in your respective hosting dashboards (Render for backends, Netlify for frontends).

### Project A: Bharti Neuropsychiatry Hospital (`Bharti-Neuropsychiatry-Hospital`)

#### Render Backend Web Service (`bnh-hospital-backend`)
| Variable Name | Required | Purpose |
|---|---|---|
| `NODE_ENV` | Yes | Set to `production` |
| `PORT` | Yes | Set by Render or default `5000` |
| `CORS_ORIGIN` | Yes | Comma-separated list of allowed origins (e.g., `https://bhartihospital.com,https://personalitytestanalysis.netlify.app,https://introvertextrovert.netlify.app`) |
| `MONGODB_URI` | Yes | MongoDB Atlas production connection URI |
| `JWT_SECRET` | Yes | High-entropy 64+ char random secret for user session tokens |
| `JWT_EXPIRES_IN` | Yes | `7d` |
| `LAUNCH_TOKEN_SECRET` | Yes | High-entropy 64+ char random secret used for single-use launch token generation |
| `MAPS_INTEGRATION_SECRET` | Yes | Shared integration secret with MAPS backend |
| `KIEI_INTEGRATION_SECRET` | Yes | Shared integration secret with KIEI backend |
| `MAPS_WEBHOOK_SECRET` | Yes | Shared secret for HMAC-SHA256 signature verification of MAPS completion callbacks |
| `KIEI_WEBHOOK_SECRET` | Yes | Shared secret for HMAC-SHA256 signature verification of KIEI completion callbacks |

#### Netlify Frontend App
| Variable Name | Required | Purpose |
|---|---|---|
| `VITE_API_URL` | Yes | Production Hospital backend URL (e.g. `https://bharti-hospital-api.onrender.com/api`) |

---

### Project B: MAPS Adult Personality Assessment System (`Personality Test System`)

#### Render Backend Web Service (`personality-test-9nli`)
| Variable Name | Required | Purpose |
|---|---|---|
| `NODE_ENV` | Yes | `production` |
| `PORT` | Yes | Set by Render or default `5000` |
| `MONGODB_URI` | Yes | MongoDB Atlas production URI for MAPS database |
| `JWT_SECRET` | Yes | MAPS staff session secret |
| `HOSPITAL_BACKEND_URL` | Yes | Production Hospital Backend URL (e.g. `https://bharti-hospital-api.onrender.com/api`) |
| `MAPS_INTEGRATION_SECRET` | Yes | Must match `MAPS_INTEGRATION_SECRET` on Hospital backend |
| `MAPS_WEBHOOK_SECRET` | Yes | Must match `MAPS_WEBHOOK_SECRET` on Hospital backend |
| `ALLOWED_ORIGINS` | Yes | Netlify domain: `https://personalitytestanalysis.netlify.app` |

#### Netlify Frontend App (`personalitytestanalysis`)
| Variable Name | Required | Purpose |
|---|---|---|
| `VITE_API_URL` | Yes | MAPS backend URL (e.g. `https://personality-test-9nli.onrender.com/api`) |
| `VITE_HOSPITAL_PORTAL_URL` | Yes | Hospital portal URL for "Return to Portal" button (e.g. `https://bhartihospital.com/patient/dashboard`) |

---

### Project C: Kundu Introversion Extraversion Inventory (`IntrovertExtrovrt`)

#### Render Backend Web Service
| Variable Name | Required | Purpose |
|---|---|---|
| `NODE_ENV` | Yes | `production` |
| `PORT` | Yes | Set by Render or default `5000` |
| `MONGODB_URI` | Yes | MongoDB Atlas production URI for KIEI database |
| `JWT_SECRET` | Yes | KIEI staff session secret |
| `HOSPITAL_BACKEND_URL` | Yes | Production Hospital Backend URL (e.g. `https://bharti-hospital-api.onrender.com/api`) |
| `KIEI_INTEGRATION_SECRET` | Yes | Must match `KIEI_INTEGRATION_SECRET` on Hospital backend |
| `KIEI_WEBHOOK_SECRET` | Yes | Must match `KIEI_WEBHOOK_SECRET` on Hospital backend |

#### Netlify Frontend App (`introvertextrovert`)
| Variable Name | Required | Purpose |
|---|---|---|
| `VITE_API_URL` | Yes | KIEI backend URL (e.g. `https://introvertextrovert-api.onrender.com/api`) |
| `VITE_HOSPITAL_PORTAL_URL` | Yes | Hospital portal URL for "Return to Portal" button (e.g. `https://bhartihospital.com/patient/dashboard`) |

---

## 2. Recommended Deployment Sequence

To prevent any broken callbacks or invalid ticket exchanges, deploy in the following strict order:

```
Stage 1: Hospital Backend (Render)
    |  Configured with all integration secrets.
    v
Stage 2: External Assessment Backends (MAPS & KIEI Render)
    |  Configured with matching shared secrets and Hospital backend URL.
    v
Stage 3: External Assessment Frontends (MAPS & KIEI Netlify)
    |  Deploy builds with ?ticket= detection and Restricted Patient Mode.
    v
Stage 4: Hospital Frontend (Netlify)
       Deploy build with "Start Assessment" button and submission status badges.
```

---

## 3. Rollback & Disaster Recovery Plan

In the event of network disruption or deployment issues:

### 1. External Assessment Rollback
- If MAPS or KIEI deployments fail, revert to previous commit tag on Netlify/Render.
- **Standalone Safety:** The standalone clinician routes (`/api/auth/login`, `/result` with secret code `4321`, `/dashboard`) remain completely unaffected and operational.

### 2. Hospital Portal Rollback
- Revert Hospital frontend deploy in the Netlify dashboard with one click ("Publish Deploy" on previous build).
- If the Hospital backend is rolled back, existing assignments remain stored safely in MongoDB Atlas. Test assignments in `IN_PROGRESS` or `COMPLETED` can be managed by staff through the admin dashboard.

---

## 4. End-to-End Manual Testing Walkthrough

Follow this step-by-step verification checklist in a staging or production environment:

### Step 1: Staff Prescribes Assessment
1. Log in to the Hospital Portal as Clinic Staff (Nurse Nita Chaudhari, `nita.chaudhari`).
2. Navigate to **Patient Assessment Assignments** (`/admin/assignments`).
3. Click **Assign Test to Patient**.
4. Select a patient (e.g., `BNH-PAT-2026-001`) and select both **MAPS Adult Personality Assessment** and **Introvert-Extrovert Assessment (KIEI)**.
5. Set access validity window to **14 Days**.
6. Click **Prescribe Assessment**.
7. Confirm assignments appear in the roster with status `ASSIGNED`.

### Step 2: Patient Launches MAPS Assessment
1. Open a new private browsing window.
2. Log in as the patient (`username: [patient_username]`).
3. View the **My Assigned Assessments** section on the Patient Dashboard.
4. Verify both tests appear with status badge `Assigned`.
5. Click **Start Assessment** on the MAPS card.
6. Observe immediate redirection to `https://personalitytestanalysis.netlify.app/launch?ticket=...`.
7. Verify that the URL bar is cleaned automatically (ticket removed).
8. Verify that the assessment opens immediately in **Restricted Patient Mode**:
   - Hospital banner displayed at the top showing Patient Name & MRN.
   - Zero clinician headers or administrative buttons visible.
   - No second login or password prompted.

### Step 3: Patient Completes MAPS Assessment
1. Answer all 147 questions across the assessment battery.
2. Click **Submit Assessment**.
3. Verify that the **Test Submission Success** screen is displayed with:
   - "Assessment Submitted Successfully"
   - Dr. Parag Mahajan clinical review advisory notice.
   - Zero raw Sten scores or diagnostic reports revealed.
4. Click **Return to Patient Portal**.

### Step 4: Verify Hospital Completion State
1. In the Patient Portal, verify the MAPS card now displays `Completed` with the submission date.
2. Switch to the Staff Portal (`/admin/assignments`).
3. Locate the assignment in the roster:
   - Status displays `Completed` with green badge.
   - Click the **Eye icon** to view details:
     - Verified `HMAC-SHA256 Verified` badge.
     - Submission timestamp recorded.
     - External Assessment Session ID visible.
     - Psychometric summary preview accessible to staff.
4. Repeat Steps 2–4 with the KIEI assessment to confirm both independent systems function flawlessly.
