# BHARTI NEUROPSYCHIATRY HOSPITAL
## Kundu Introversion Extraversion Inventory (K.I.E.I.) — Copy & Integration Report

**Medical Director:** Dr. Parag Keshav Mahajan, M.D. (Psychiatry)  
**Module Name:** KIEI Assessment (Internal Hospital Module)  
**Original Source Folder (Read-Only):** `IntrovertExtrovrt`  
**Target Destination:** `Bharti-Neuropsychiatry-Hospital/backend/src/modules/kiei/` & `frontend/src/modules/kiei/`  
**Date:** November 2026  
**Status:** 100% PRESERVED & INTEGRATED

---

## 1. Inventory of Copied Files & Module Conversion

| Source File | Destination Path | Purpose | Modification |
| :--- | :--- | :--- | :--- |
| `frontend/src/data/kieiQuestions.js` | `backend/.../data/` & `frontend/.../data/` | 70 Items across Blocks A to E | 100% Identical |
| `frontend/src/data/kieiTranslations.js` | `backend/.../data/` & `frontend/.../data/` | UI and Question Translations (HI, MR) | 100% Identical |
| `frontend/src/data/kieiReportTranslations.js` | `backend/.../data/` & `frontend/.../data/` | Multi-language report translations | 100% Identical |
| `backend/src/services/scoringEngine.js` | `backend/.../services/scoringEngine.js` & `frontend/.../services/scoringEngine.js` | C-Scale conversion & clinical guidance | Converted from CommonJS (`require`) to ES Module (`export/import`) |

---

## 2. Psychometric Fidelity Verification

### A. Authoritative Five-Block Structure
- **Block A (Q1–11):** Objective situations & activities (4 choices, weights 1–4)
- **Block B (Q12–28):** Introspective activities & attitudes (5 choices, weights 1–5)
- **Block C (Q29–42):** Preference comparison between pairs (3 choices, weights 1–3)
- **Block D (Q43–56):** Personal feelings & behavior occurrences (3 choices, weights 1–3)
- **Block E (Q57–70):** Forced-choice habits & dispositions (2 choices: Y/N, weights 1–2)

### B. Kundu 1976 Table 5 C-Scale Conversion

| Raw Score Range | C-Scale Score | Classification | Severity Level |
| :---: | :---: | :--- | :--- |
| **0 – 75** | 0 | Extremely Extravert | Extreme Deviation (Clinical Attention Recommended) |
| **76 – 89** | 1 | Grossly Extravert | Marked Deviation |
| **90 – 112** | 2 | Moderately Extravert | Moderate Deviation |
| **113 – 130** | 3 | Slightly Extravert | Mild Deviation (Healthy Adaptive Range) |
| **131 – 144** | 4 | Ambivert | Balanced / Normal Population Median |
| **145 – 159** | 5 | Ambivert (Borderline Introvert) | Normal Range Median |
| **160 – 174** | 6 | Slightly Introvert | Mild Deviation (Healthy Adaptive Range) |
| **175 – 195** | 7 | Slightly Introvert (High) | Moderate Deviation |
| **196 – 216** | 8 | Moderately Introvert | Moderate Deviation |
| **217 – 233** | 9 | Grossly Introvert | Marked Deviation |
| **234 – 300** | 10 | Extremely Introvert | Extreme Deviation (Clinical Attention Recommended) |

### C. Standardization Statistics
- Sample Size: **1000**
- Norm Mean: **144.13**
- Standard Deviation: **12.95**
- Z-Score Formula: `(RawScore - 144.13) / 12.95`

---

## 3. Newly Created Hospital Components

1. **`KieiAssessmentRunner.jsx`:**
   - 70-item runner with block instruction banners.
   - Multilingual support for English, Hindi, and Marathi.
   - Autosave on each selected item.
   - 70-item navigator grid grouped by block.
   - Submission validation ensuring all 70 items are answered.

2. **`KieiSubmissionSuccess.jsx`:**
   - Post-submission confirmation.
   - Doctor Parag Keshav Mahajan clinical supervision acknowledgement.

3. **`KieiClinicalReportView.jsx`:**
   - C-Scale graphical strip indicator (0 to 10 points).
   - Five-block scoring breakdown (A to E).
   - Clinical guidance: Behavioral Profile, Daily Life Impact, and Actionable Solutions.
   - Optimized for A4 printing and PDF generation.
