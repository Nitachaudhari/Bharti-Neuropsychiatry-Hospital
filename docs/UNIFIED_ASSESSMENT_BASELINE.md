# UNIFIED HOSPITAL PROJECT — ASSESSMENT BASELINE VERIFICATION
## Cryptographic & Psychometric Integrity Baseline for MAPS and KIEI
### Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal

---

## 1. MAPS Adult Personality Assessment Baseline

### Source Code Location
- **Frontend Codebase:** `Personality Test System/src/`
- **Backend Codebase:** `Personality Test System/server/`

### 1. Item Bank & Structure Verification
| Parameter | Baseline Requirement | Verified Source Implementation | Audit Status |
|---|---|---|:---:|
| **Total Question Count** | Exactly 147 Questions | `src/data/mapsQuestions.js` contains 147 question objects (`id: 1` through `id: 147`). | **PASS** |
| **Question Sequencing** | Sequential progression (1 to 147) without skipping | Enforced in `src/pages/AssessmentTest.jsx` (`currentQuestionIndex` strictly $0 \dots 146$). | **PASS** |
| **Response Choices** | 3 options per item (A, B, C) | Standardized in `getNormalizedChoice()` (`src/services/scoringEngine.js`). | **PASS** |
| **Scored Questions** | Exactly 140 Questions | Verified in `calculateRawScores()` (`src/services/scoringEngine.js`). | **PASS** |
| **Un-scored Filler Items** | Exactly 7 Items: 22, 44, 66, 88, 110, 132, 147 | Defined in `unscoredQuestionIds` in `src/services/scoringEngine.js` line 19. | **PASS** |
| **Evaluated Dimensions** | Exactly 20 Personality Dimensions | Defined in `MAPS_CONFIG.dimensions` (`src/data/mapsConfig.js`). | **PASS** |

### 2. Scoring & Norm Conversion Logic
- **Raw Score Accumulator:** `calculateRawScores(answers)` in `src/services/scoringEngine.js`.
  - Maps normalized choice (`A`, `B`, `C`) to raw point values ($0$, $1$, or $2$ points).
  - Un-scored items contribute $0$ points.
  - Dimension raw score $= \sum \text{question points}$.
- **Normative Sten Tables:**
  - `src/data/mapsNormsMale.js` (Male Adult Norms)
  - `src/data/mapsNormsFemale.js` (Female Adult Norms)
  - `src/data/mapsNormsCombined.js` (Combined Gender Norms)
  - Converted via `lookupStenScore(dimCode, rawScore, normGroup)` in `src/services/normEngine.js`.
  - Sten range: $1$ to $10$ with bell-curve standard distribution.
- **Audit Status:** **PASS (Verified)**

### 3. Diagnostic Report & PDF Export
- **Interpretation Engine:** `getDimensionInterpretation(dimCode, stenScore, language)` in `src/data/mapsPersonalityInterpretations.js`.
- **Overall Personality Analysis:** `generateOverallPersonalityAnalysis(profile)` in `src/services/personalityAnalysisEngine.js`.
- **PDF Generation:** Implemented via `jspdf` (`^4.2.1`) and `html2canvas` (`^1.4.1`) in `src/services/pdfReportGenerator.js`. Produces multi-page clinical dossier with radar profile, sten charts, Dr. Parag Mahajan clinical sign-off, and diagnostic summaries.
- **Audit Status:** **PASS (Verified)**

---

## 2. Kundu Introversion Extraversion Inventory (KIEI) Baseline

### Source Code Location
- **Frontend Codebase:** `IntrovertExtrovrt/frontend/src/`
- **Backend Codebase:** `IntrovertExtrovrt/backend/src/`

### 1. Item Bank & Structure Verification
| Parameter | Baseline Requirement | Verified Source Implementation | Audit Status |
|---|---|---|:---:|
| **Total Question Count** | Exactly 70 Questions | `frontend/src/data/kieiQuestions.js` & `backend/src/data/kieiQuestions.js`. | **PASS** |
| **Block A** | Questions 1 to 11 (4 Choices Each) | `rowWeights` defined per question (choices weighted $1$ to $4$). | **PASS** |
| **Block B** | Questions 12 to 28 (5 Choices Likert Scale) | Weighted $1$ to $5$ depending on introverted flag. | **PASS** |
| **Block C** | Questions 29 to 42 (3 Choices Each) | Preference comparison weighted according to key. | **PASS** |
| **Block D** | Questions 43 to 56 (3 Choices Each) | Behavior occurrence weighted according to key. | **PASS** |
| **Block E** | Questions 57 to 70 (2 Choices Forced-Choice) | Forced-choice (Y/N) weighted according to key. | **PASS** |

### 2. Scoring & Classification Logic
- **Scoring Function:** `calculateKIEIScore(answers)` in `backend/src/services/scoringEngine.js`.
- **Raw Score Range:** $70$ to $334$ points.
- **Standard Standardization:** Based on Dr. Ramanath Kundu (1976) Department of Psychology, Calcutta University Standardization Sample (Mean $= 144.88$, $\text{SD} = 26.60$).
- **C-Scale Conversion (Table 5, Kundu 1976 Manual):**
  - **C-Scale 0 ($0 \dots 75$):** Extremely Extravert (Clinical Attention Recommended)
  - **C-Scale 1 ($76 \dots 89$):** Grossly Extravert
  - **C-Scale 2 ($90 \dots 112$):** Moderately Extravert
  - **C-Scale 3 ($113 \dots 130$):** Slightly Extravert
  - **C-Scale 4 ($131 \dots 144$):** Ambivert
  - **C-Scale 5 ($145 \dots 157$):** Ambivert (Central Population Median)
  - **C-Scale 6 ($158 \dots 171$):** Ambivert
  - **C-Scale 7 ($172 \dots 185$):** Slightly Introvert
  - **C-Scale 8 ($186 \dots 199$):** Moderately Introvert
  - **C-Scale 9 ($200 \dots 228$):** Grossly Introvert
  - **C-Scale 10 ($229+$):** Extremely Introvert (Clinical Attention Recommended)
- **Audit Status:** **PASS (Verified)**

### 3. Report & Clinical Guidance
- **Translations:** Full tri-lingual support (English, Hindi, Marathi) implemented in `kieiReportTranslations.js` and `kieiTranslations.js`.
- **Clinical Solutions & Guidance:** Contains 5 structured clinical solution categories per C-scale level tailored for Dr. Parag Mahajan's neuropsychiatry review.
- **Audit Status:** **PASS (Verified)**

---

## 3. Strict Psychometric Invariance Guarantee

During consolidation into the unified Hospital application:
1. Not a single question text or translation may be altered.
2. Not a single option weighting or scoring key formula may be modified.
3. Normative Sten tables and C-Scale tables must be copied byte-for-byte into `src/modules/maps` and `src/modules/kiei`.
4. Automated unit tests must run against sample test answers (`sampleTestAnswers.js`) to assert that the consolidated code produces the exact identical Sten and C-Scale scores as the standalone applications.
