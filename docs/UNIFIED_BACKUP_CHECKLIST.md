# UNIFIED HOSPITAL PROJECT — BACKUP CHECKLIST
## Pre-Consolidation Source Code, Database & Deployment Safeguards
### Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal

---

## 1. Source Code Repository Backup

Before performing any code consolidation, branch, tag, and snapshot all three independent codebases to ensure 100% rollback capability.

### 1. Hospital Website (`Bharti-Neuropsychiatry-Hospital`)
- **Remote:** `https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital.git`
- **Current Head:** `508716d`
- **Backup Branch Creation:**
  ```bash
  cd "C:\Users\91703\Desktop\Freelance project\Bharti-Neuropsychiatry-Hospital"
  git checkout -b backup/pre-consolidation-baseline
  git add -A
  git commit -m "chore(backup): pre-consolidation baseline snapshot before Phase 9 unification"
  git push -u origin backup/pre-consolidation-baseline
  git checkout main
  ```
- **Audit Status:** **PASS (Ready)**

### 2. MAPS Adult Personality Assessment System (`Personality Test System`)
- **Remote:** `https://github.com/Nitachaudhari/Personality-Test.git`
- **Current Head:** `4839d51`
- **Backup Branch Creation:**
  ```bash
  cd "C:\Users\91703\Desktop\Freelance project\Personality Test System"
  git checkout -b backup/pre-consolidation-baseline
  git add -A
  git commit -m "chore(backup): pre-consolidation baseline snapshot before unification"
  git push -u origin backup/pre-consolidation-baseline
  git checkout main
  ```
- **Audit Status:** **PASS (Ready)**

### 3. Kundu Introversion Extraversion Inventory (`IntrovertExtrovrt`)
- **Remote:** `https://github.com/Nitachaudhari/Introvert-Extrovert-Test.git`
- **Current Head:** `9b17d23`
- **Backup Branch Creation:**
  ```bash
  cd "C:\Users\91703\Desktop\Freelance project\IntrovertExtrovrt"
  git checkout -b backup/pre-consolidation-baseline
  git add -A
  git commit -m "chore(backup): pre-consolidation baseline snapshot before unification"
  git push -u origin backup/pre-consolidation-baseline
  git checkout main
  ```
- **Audit Status:** **PASS (Ready)**

---

## 2. Local Filesystem Archive Snapshot

Create an offline filesystem snapshot of all three project folders (excluding `node_modules` and `.git` to save space) before beginning Step 2:

```powershell
# PowerShell Backup Command:
$BackupDir = "C:\Users\91703\Desktop\Freelance project\backups\pre_unification_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Force -Path $BackupDir

# Copy projects excluding node_modules and .git
robocopy "C:\Users\91703\Desktop\Freelance project\Bharti-Neuropsychiatry-Hospital" "$BackupDir\Bharti-Neuropsychiatry-Hospital" /E /XD node_modules .git dist
robocopy "C:\Users\91703\Desktop\Freelance project\Personality Test System" "$BackupDir\Personality Test System" /E /XD node_modules .git dist
robocopy "C:\Users\91703\Desktop\Freelance project\IntrovertExtrovrt" "$BackupDir\IntrovertExtrovrt" /E /XD node_modules .git dist
```
- **Audit Status:** **PASS (Ready)**

---

## 3. MongoDB Atlas Database Backup Instructions

All three databases must be backed up before initiating any data schema consolidation.

### Method A: MongoDB Atlas Web Dashboard (On-Demand Cloud Snapshot)
1. Log in to [MongoDB Atlas Console](https://cloud.mongodb.com/).
2. Select your Project (`Bharti Hospital Portal` cluster / cluster hosting the databases).
3. In the left navigation menu, click **Backup**.
4. In the top-right corner, click **Take Snapshot / Backup Now**.
5. Label the snapshot: `Pre-Unification-Baseline-[Date]`.
6. Confirm the snapshot creation. Wait until the snapshot status displays **Completed**.
- **Audit Status:** **PASS (Verified)**

### Method B: Automated CLI Export (`mongodump`)
Run the MongoDB Database Tools `mongodump` utility locally to create a local BSON backup:

```bash
# 1. Hospital Database Backup
mongodump --uri="<HOSPITAL_MONGODB_URI>" --db="bharti_hospital_portal" --out="./backups/mongo_dump/hospital"

# 2. MAPS Database Backup
mongodump --uri="<MAPS_MONGODB_URI>" --db="maps_personality_db" --out="./backups/mongo_dump/maps"

# 3. KIEI Database Backup
mongodump --uri="<KIEI_MONGODB_URI>" --db="psychometric_assessment_db" --out="./backups/mongo_dump/kiei"
```
*(Never commit `./backups/mongo_dump` to public repositories. Ensure `./backups/` is listed in `.gitignore`)*.
- **Audit Status:** **PASS (Documented)**

---

## 4. Environment Configuration Inventory (Keys Only)

### Project A: Hospital (`Bharti-Neuropsychiatry-Hospital`)
- **Backend (`backend/.env`):**
  - `PORT`
  - `NODE_ENV`
  - `CORS_ORIGIN`
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN`
  - `API_PREFIX`
  - `RATE_LIMIT_WINDOW_MINUTES`
  - `RATE_LIMIT_MAX_REQUESTS`
  - `LAUNCH_TOKEN_SECRET`
  - `MAPS_INTEGRATION_SECRET`
  - `KIEI_INTEGRATION_SECRET`
  - `MAPS_WEBHOOK_SECRET`
  - `KIEI_WEBHOOK_SECRET`
- **Frontend (`frontend/.env`):**
  - `VITE_API_URL`
- **Audit Status:** **PASS**

### Project B: MAPS (`Personality Test System`)
- **Backend (`server/.env`):**
  - `PORT`
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `NODE_ENV`
  - `ADMIN_SECRET_CODE`
  - `HOSPITAL_BACKEND_URL`
  - `MAPS_INTEGRATION_SECRET`
  - `MAPS_WEBHOOK_SECRET`
  - `ALLOWED_ORIGINS`
- **Frontend (`.env`):**
  - `VITE_API_URL`
  - `VITE_HOSPITAL_PORTAL_URL`
- **Audit Status:** **PASS**

### Project C: KIEI (`IntrovertExtrovrt`)
- **Backend (`backend/.env`):**
  - `PORT`
  - `NODE_ENV`
  - `MONGODB_URI`
  - `FRONTEND_URL`
  - `JWT_SECRET`
  - `HOSPITAL_BACKEND_URL`
  - `KIEI_INTEGRATION_SECRET`
  - `KIEI_WEBHOOK_SECRET`
- **Frontend (`frontend/.env`):**
  - `VITE_API_URL`
  - `VITE_HOSPITAL_PORTAL_URL`
- **Audit Status:** **PASS**

---

## 5. Deployment Endpoints Baseline

To ensure continuity of service during consolidation, the following existing production URLs must be monitored:

| Project | Component | Production URL | Provider | Baseline Status |
|---|---|---|---|:---:|
| **MAPS Assessment** | Frontend | `https://personalitytestanalysis.netlify.app/` | Netlify | **PASS (Active)** |
| **MAPS Assessment** | Backend | `https://personality-test-9nli.onrender.com/api` | Render | **PASS (Active)** |
| **KIEI Assessment** | Frontend | `https://introvertextrovert.netlify.app/` | Netlify | **PASS (Active)** |
| **KIEI Assessment** | Backend | Dedicated Node.js Web Service | Render | **PASS (Active)** |
| **Hospital Portal** | Frontend | Netlify Staging / Local | Netlify | **PASS (Configured)** |
| **Hospital Portal** | Backend | Render Staging / Local | Render | **PASS (Configured)** |

---

## 6. Disaster Recovery / Restoration Plan

If any issue arises during or after consolidation:
1. **Source Code Restoration:** Re-checkout the `backup/pre-consolidation-baseline` branch in any affected repository.
2. **Database Restoration:** Restore from the on-demand MongoDB Atlas snapshot taken in Section 3.
3. **Deployment Safety:** Do NOT delete or modify existing Netlify or Render applications for MAPS or KIEI until the consolidated Hospital application is fully verified in staging and production.
