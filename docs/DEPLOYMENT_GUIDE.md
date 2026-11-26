# DEPLOYMENT & HOSTING GUIDE
## Bharti Neuropsychiatry Hospital — Online Assessment Portal
**Document Version:** 1.0 (Pre-Phase 4 Deployment)  
**Target Infrastructure:** GitHub (Private Repo) + Render (Backend API) + Netlify (Frontend SPA) + MongoDB Atlas (Database)  
**Author:** Antigravity AI Engineering Team  
**Date:** November 2026  

---

## 1. Project Architecture & Hosting Topology

Your project is structured as a clean full-stack monorepo containing an independent **Backend (Node.js/Express)** and an independent **Frontend (React/Vite)**:

```text
Bharti-Neuropsychiatry-Hospital/
├── .gitignore                   <- Root gitignore (protects all .env files, node_modules, build artifacts)
├── README.md                    <- Project documentation
├── backend/                     <- Backend API Gateway (Node.js + Express + Mongoose)
│   ├── package.json             <- Backend dependencies (express, cors, helmet, mongoose, dotenv)
│   ├── .env.example             <- Template of backend environment variables
│   └── src/
│       ├── server.js            <- Server entry point (starts HTTP listener & connects DB)
│       ├── app.js               <- Express application setup, Helmet, CORS, routes
│       ├── config/              <- Database connection (db.js) & Environment loader (environment.js)
│       └── routes/              <- /api/health, /api/auth, etc.
├── frontend/                    <- Frontend Client Portal (React 18 + Vite + Tailwind CSS)
│   ├── package.json             <- Frontend dependencies (react, react-router-dom, lucide-react)
│   ├── .env.example             <- Template of frontend environment variables
│   ├── vite.config.js           <- Vite bundler configuration
│   └── src/
│       ├── config/constants.js  <- Centralized APP_CONFIG (reads VITE_API_BASE_URL)
│       ├── services/api.js      <- Centralized API client wrapper
│       └── App.jsx              <- React Router route tree
└── docs/                        <- Technical documentation & audit reports
```

### Hosting Roles:
1. **GitHub (`Private Repository`):** Houses the source code version control. Both Render and Netlify connect directly to your GitHub repository to trigger automatic builds when you push code.
2. **Render (`Web Service`):** Hosts the Express backend (`backend/` folder). Exposes HTTPS REST endpoints and runs the server process continuously.
3. **Netlify (`Static Site / SPA`):** Builds and hosts the React client (`frontend/` folder). Provides global high-speed CDN delivery and SSL.
4. **MongoDB Atlas (`Cloud Database`):** Fully managed cloud database storing patient intake, test catalog, and audit records.

---

## 2. Pre-Deployment Inspection & Security Audit Findings

We conducted a strict inspection of your actual codebase before writing this guide:

- **Git Status:** Git is already initialized and the initial commit (`508716d - Initial project setup - Bharti Hospital`) is recorded on branch `main`.
- **Existing Remote:** Configured to `https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital.git`.
- **Secrets & Credential Protection:** 
  - `.gitignore` properly excludes `backend/.env`, `frontend/.env`, `*.env`, and `node_modules/`.
  - **Git history audit confirmed:** No `.env` files containing real secrets have ever been committed. Only sanitized `.env.example` templates exist in the repository.
- **Port Handling:** Backend `backend/src/config/environment.js` uses `process.env.PORT || 5000`. Render injects its own dynamic port automatically via `PORT`, which your code supports without modification.
- **Health Check:** Your backend provides `GET /` and `GET /api/health`, both returning HTTP 200 with JSON status diagnostics.
- **Centralized API Client:** Frontend routes all backend HTTP calls through `frontend/src/config/constants.js` and `frontend/src/services/api.js` using `import.meta.env.VITE_API_BASE_URL`. No hardcoded `localhost:5000` URLs are scattered in component files.
- **CORS Handling:** Backend uses `cors` middleware with `env.CORS_ORIGIN`. In production, it checks that incoming web origins match `CORS_ORIGIN`.

---

## 3. Step-by-Step Deployment Walkthrough

Follow these steps in exact sequential order. Every step includes direct links and exact settings.

---

### STEP 1: Verify GitHub Repository & Set to PRIVATE

> [!IMPORTANT]
> Because this is a healthcare and hospital management application containing internal administrative routing, the repository **must be PRIVATE**.

1. Open your browser and go to: **[https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital](https://github.com/Nitachaudhari/Bharti-Neuropsychiatry-Hospital)** (sign in if prompted).
2. Check the badge beside the repository name at the top:
   - If it says **Private**, you are already secure!
   - If it says **Public**, click **Settings** (tab at the top right of the repository).
   - Scroll down to the bottom to the **Danger Zone** section.
   - Next to **Change repository visibility**, click **Change visibility** -> Select **Make private** -> Confirm.
3. **Safe Git Commands to Push Updates (Run in project root terminal when ready):**
   ```powershell
   # 1. Review status (verify no .env files are being added)
   git status

   # 2. Stage new files (such as documentation, guides, and configs)
   git add docs/ .gitignore

   # 3. Commit changes
   git commit -m "docs: add complete deployment guide and phase 3 audit"

   # 4. Push to your private GitHub repository
   git push origin main
   ```
   *(Note: Antigravity will NOT execute `git push` automatically. Run this command yourself or give explicit approval).*

---

### STEP 2: Configure MongoDB Atlas Database

Official Website: **[https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)**

1. **Sign in / Create Account:** Sign in to MongoDB Atlas.
2. **Create or Open Cluster:**
   - Under your Project, ensure you have an active cluster (e.g., Free `M0 Sandbox`).
   - If creating fresh: Select **M0 (Free)** -> Choose Provider (AWS) -> Choose region nearest to you (e.g., `ap-south-1 Mumbai`) -> Click **Create Cluster**.
3. **Create Database User:**
   - In the left sidebar, click **Database Access** (under *Security*).
   - Click the green **+ Add New Database User** button.
   - Authentication Method: **Password**.
   - Username: Enter a username (e.g. `bharti_admin`).
   - Password: Click **Autogenerate Secure Password** and **copy this password immediately to a safe notepad**.
   - Database User Privileges: Select **Read and write to any database** (or Built-in Role: `dbAdminAnyDatabase` / `readWriteAnyDatabase`).
   - Click **Add User**.
4. **Configure Network Access (Crucial for Render):**
   - In the left sidebar, click **Network Access** (under *Security*).
   - Click **+ Add IP Address**.
   - Click the button **Allow Access From Anywhere** (this enters `0.0.0.0/0`).
   - *Why is this required?* Cloud platforms like Render assign dynamic outbound IP addresses to free-tier web services. `0.0.0.0/0` ensures Render can connect to your database. Your cluster remains securely protected by your strong database user password.
   - Click **Confirm**. Wait ~1 minute until the status shows active green.
5. **Get Connection String (URI):**
   - In the left sidebar, click **Database** (under *Deployment*).
   - Next to your Cluster, click the **Connect** button.
   - Choose **Drivers** (Node.js).
   - Copy the connection string format:
     ```text
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```
   - In your notepad, replace `<username>` with your actual username and `<password>` with your database password.
   - Add your database name before the `?`:
     ```text
     mongodb+srv://bharti_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/bharti_hospital_portal?retryWrites=true&w=majority
     ```
   - Keep this connection string ready for Step 3. **Never share or commit this string.**

---

### STEP 3: Deploy Backend on Render

Official Website: **[https://render.com/](https://render.com/)**

1. **Sign In & Connect GitHub:**
   - Go to [https://dashboard.render.com/](https://dashboard.render.com/).
   - Sign in using your GitHub account (`Nitachaudhari`).
2. **Create New Web Service:**
   - Click the blue **New +** button at the top right -> Select **Web Service**.
   - Select **Build and deploy from a Git repository** -> Click **Next**.
   - Find and select **`Nitachaudhari/Bharti-Neuropsychiatry-Hospital`** from your repository list. (If it doesn't appear, click *Configure GitHub App* to grant access to the private repo).
3. **Configure Service Settings (Enter these exact values):**
   - **Name:** `bharti-hospital-backend` (or a name of your choice)
   - **Region:** `Singapore (Southeast Asia)` or `Frankfurt` (choose nearest to India)
   - **Branch:** `main`
   - **Root Directory:** `backend`  *(⚠️ CRITICAL: Do NOT leave blank. Enter `backend`)*
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
4. **Configure Health Check Path:**
   - Click **Advanced** (at the bottom of the page).
   - In **Health Check Path**, enter: `/api/health`
5. **Add Environment Variables in Render:**
   - Still in the creation page (or under the **Environment** tab), click **Add Environment Variable** for each of the following:

   | Key (Variable Name) | Value Description | Where to get it |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Enter literal string `production` |
   | `MONGODB_URI` | Your full Atlas connection URI | From Step 2 (e.g. `mongodb+srv://...`) |
   | `CORS_ORIGIN` | `https://bharti-hospital.netlify.app` | *Enter temporary placeholder `http://localhost:5173` now; you will update it in Step 5 with your real Netlify URL!* |
   | `JWT_SECRET` | Long random string (32+ chars) | Generate any 32-character random string (e.g. using an online key generator) |
   | `JWT_EXPIRES_IN` | `7d` | Enter literal string `7d` |
   | `API_PREFIX` | `/api` | Enter literal string `/api` |
   | `RATE_LIMIT_WINDOW_MINUTES` | `15` | Enter literal string `15` |
   | `RATE_LIMIT_MAX_REQUESTS` | `100` | Enter literal string `100` |

6. **Deploy:**
   - Click **Create Web Service**.
   - Render will now clone the repo, run `npm install`, and start the server with `npm start`.
   - Watch the deployment logs. You should see:
     ```text
     Bharti Neuropsychiatry Hospital API Gateway Started
     Environment : production
     Health API  : http://localhost:10000/api/health
     MongoDB Atlas Connected: cluster0-shard-...
     ```
7. **Copy Your Render Backend URL:**
   - At the top left under your service name, copy your URL:
     `https://bharti-hospital-backend.onrender.com`

---

### STEP 4: Deploy Frontend on Netlify

Official Website: **[https://www.netlify.com/](https://www.netlify.com/)**

1. **Sign In & Connect GitHub:**
   - Log in to [https://app.netlify.com/](https://app.netlify.com/) using GitHub.
2. **Add New Site:**
   - Click **Add new site** -> Select **Import an existing project**.
   - Choose **GitHub**. Authorize Netlify to access `Nitachaudhari/Bharti-Neuropsychiatry-Hospital`.
3. **Configure Build Settings (Enter these exact values):**
   - **Branch to deploy:** `main`
   - **Base directory:** `frontend`  *(⚠️ CRITICAL: Enter `frontend`)*
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`  *(Or `frontend/dist` depending on whether base directory is set; when Base is `frontend`, Publish is `dist`)*
4. **Configure Environment Variables in Netlify:**
   - Click **Add environment variables** (or **Site configuration** -> **Environment variables**).
   - Add the following variables:

   | Key (Variable Name) | Value to Enter | Purpose |
   | :--- | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://bharti-hospital-backend.onrender.com/api` | The live Render backend URL from Step 3 + `/api` |
   | `VITE_HOSPITAL_NAME` | `Bharti Neuropsychiatry Hospital` | Official hospital title |
   | `VITE_PORTAL_NAME` | `Online Psychological Assessment Portal` | Official portal title |

5. **Deploy Site:**
   - Click **Deploy site** (or **Deploy Bharti-Neuropsychiatry-Hospital**).
   - Netlify will install dependencies and compile the Vite project.
6. **Copy Your Netlify Live URL:**
   - When deployment completes, Netlify assigns a domain like:
     `https://bharti-neuro-hospital.netlify.app` (or customizable under *Site configuration* -> *Change site name*).

---

### STEP 5: Connect Frontend and Backend (Close the Loop)

Now that both platforms are running, link them so CORS and API requests work seamlessly:

1. **Update Backend CORS on Render:**
   - Open your Render Dashboard -> Click your `bharti-hospital-backend` service.
   - Go to **Environment** tab on the left.
   - Find `CORS_ORIGIN`.
   - Change its value from the temporary placeholder to your **exact Netlify domain without a trailing slash**:
     ```text
     https://bharti-neuro-hospital.netlify.app
     ```
   - Click **Save Changes**. Render will automatically redeploy with the updated CORS policy in ~30 seconds.
2. **Verify Frontend API Base URL on Netlify:**
   - Ensure `VITE_API_BASE_URL` in Netlify contains:
     ```text
     https://bharti-hospital-backend.onrender.com/api
     ```
   - If you ever change this variable, go to **Deploys** tab in Netlify and click **Trigger deploy** -> **Clear cache and deploy site** to rebuild the frontend with the new variable.

---

### STEP 6: Verify Live Website & End-to-End Testing

1. **Test Backend Root & Health API:**
   - Open a browser tab and visit:
     `https://<your-render-app>.onrender.com/api/health`
   - Expected JSON response:
     ```json
     {
       "success": true,
       "message": "System health check completed",
       "data": {
         "server": { "status": "operational", "hospital": "Bharti Neuropsychiatry Hospital" },
         "database": { "status": "connected", "isConnected": true }
       }
     }
     ```
2. **Test Frontend Public Website:**
   - Visit your Netlify URL: `https://<your-site>.netlify.app/`
   - Verify that the Hero section, Visiting Card, Doctors details, and Assessment catalog preview load cleanly.
3. **Verify API Communication in Browser Developer Tools:**
   - On your live Netlify website, press `F12` (or Right-Click -> **Inspect**) -> Go to the **Network** tab.
   - Refresh the page or click a page that calls the API (e.g. System Status or Login).
   - Inspect the request:
     - URL should point to: `https://<your-render-app>.onrender.com/api/...`
     - Status code should be `200 OK` (or expected 401 if unauthenticated).
     - Response headers should include: `access-control-allow-origin: https://<your-site>.netlify.app`.
4. **Test Direct Route Reloading (SPA Navigation):**
   - Click **About** or **Patient Info**, then press browser reload (`Ctrl + R`).
   - If the page reloads correctly, SPA redirects are working!
   - *(If it shows Netlify 404, see troubleshooting below for `_redirects`)*.

---

## 4. Recommended Code Addition Before Netlify Deployment

### ⚠️ Essential SPA Redirect File for Netlify (`_redirects`)
In a single-page React app with Vite, routes like `/about`, `/services`, `/admin/dashboard` are rendered by React Router inside the browser. When a user directly visits `https://your-site.netlify.app/about` or refreshes the page, Netlify looks for a file named `about.html`.

To prevent **Netlify 404 Not Found** on page refreshes, Netlify requires a 1-line rewrite rule:
- **File to create:** `frontend/public/_redirects`
- **Contents:**
  ```text
  /*    /index.html   200
  ```
Because files in `frontend/public/` are automatically copied to `dist/` during `npm run build`, this guarantees every route seamlessly loads `index.html`.

*We will create this file for you upon your approval.*

---

## 5. Troubleshooting & Common Issues

| Issue / Error | Root Cause | Exact Solution |
| :--- | :--- | :--- |
| **Render Free Tier Spin-up Delay (50-60s)** | Free-tier Render instances sleep after 15 minutes of inactivity. First request takes ~50s to wake up. | This is normal on free tier. Wait 50 seconds for first load, or upgrade to Render Starter ($7/mo) for 24/7 instant response. |
| **CORS Policy Error in Browser Console** | `CORS_ORIGIN` on Render does not match the Netlify URL, or has a trailing slash. | Check Render Environment -> `CORS_ORIGIN`. Ensure it is strictly `https://your-site.netlify.app` with NO trailing slash (`/`). |
| **Page Refresh Returns Netlify 404** | Netlify web server cannot find static files for client-side React routes. | Ensure `frontend/public/_redirects` exists with `/* /index.html 200` and redeploy. |
| **MongoDB Connection Timeout (`MongooseServerSelectionError`)** | MongoDB Atlas IP Access List is blocking Render. | Go to Atlas -> **Network Access** -> Ensure `0.0.0.0/0` is listed and active. |
| **Netlify Build Fails (`Command failed: npm run build`)** | Base directory misconfigured. | In Netlify Build Settings, ensure **Base directory** is set to `frontend` and **Publish directory** is `dist`. |

---

## 6. Important Pre-Phase 4 Security Restrictions

> [!WARNING]
> **Current Security State (Pre-Phase 4 Notice):**
> - The Admin Dashboard is currently running the **Phase 3 Client UI**. Server-side authentication, HTTP-only session cookies, role-based authorization (RBAC), and assessment token generation are scheduled for **Phase 4**.
> - **Do NOT treat the `/admin` URL as locked down in production yet.**
> - Do not input real confidential patient diagnostic history.
> - No live payment gateway is connected.
> - Assessment launch tokens are placeholders (`PENDING_BACKEND_GENERATION`) until Phase 4 backend integration.
