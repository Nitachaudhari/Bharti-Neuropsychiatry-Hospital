# BHARTI NEUROPSYCHIATRY HOSPITAL
## MAPS Adult Personality Assessment — Copy & Integration Report

**Medical Director:** Dr. Parag Keshav Mahajan, M.D. (Psychiatry)  
**Module Name:** MAPS Adult Personality Assessment (Internal Hospital Module)  
**Original Source Folder (Read-Only):** `Personality Test System`  
**Target Destination:** `Bharti-Neuropsychiatry-Hospital/backend/src/modules/maps/` & `frontend/src/modules/maps/`  
**Date:** November 2026  
**Status:** 100% PRESERVED & INTEGRATED

---

## 1. Inventory of Copied Files

All psychometric algorithms, norm tables, question banks, and interpretations were copied with **zero alterations** to formulas, tables, or dimension mappings:

| Source File | Destination Path | Purpose | Integrity Check |
| :--- | :--- | :--- | :--- |
| `src/data/mapsQuestions.js` | `backend/.../data/mapsQuestions.js` & `frontend/.../data/mapsQuestions.js` | Authoritative 147 questions dataset | 100% Identical |
| `src/data/mapsConfig.js` | `backend/.../data/mapsConfig.js` | 20 Dimensions & Configuration | 100% Identical |
| `src/data/mapsScoring.js` | `backend/.../data/mapsScoring.js` | Question scoring keys & options weighting | 100% Identical |
| `src/data/mapsNormsMale.js` | `backend/.../data/mapsNormsMale.js` | Male Sten conversion norm table | 100% Identical |
| `src/data/mapsNormsFemale.js` | `backend/.../data/mapsNormsFemale.js` | Female Sten conversion norm table | 100% Identical |
| `src/data/mapsNormsCombined.js` | `backend/.../data/mapsNormsCombined.js` | Combined Sten conversion norm table | 100% Identical |
| `src/data/mapsPersonalityInterpretations.js` | `backend/.../data/mapsPersonalityInterpretations.js` | High/Average/Low dimension interpretations | 100% Identical |
| `src/data/mapsTranslations.js` | `backend/.../data/mapsTranslations.js` & `frontend/.../data/mapsTranslations.js` | Multilingual (EN, HI, MR) question text | 100% Identical |
| `src/data/mapsDescriptions.js` | `backend/.../data/mapsDescriptions.js` | Psychological factor descriptors | 100% Identical |
| `src/data/mapsReportTranslations.js` | `backend/.../data/mapsReportTranslations.js` | Multi-language report templates | 100% Identical |
| `src/data/sampleTestAnswers.js` | `backend/.../data/sampleTestAnswers.js` | Authoritative baseline test verification vector | 100% Identical |
| `src/services/scoringEngine.js` | `backend/.../services/scoringEngine.js` & `frontend/.../services/scoringEngine.js` | Raw scoring & Sten conversion logic | 100% Identical |
| `src/services/normEngine.js` | `backend/.../services/normEngine.js` | Norm table selector (male, female, combined) | 100% Identical |
| `src/services/personalityAnalysisEngine.js` | `backend/.../services/personalityAnalysisEngine.js` | 14-section dynamic personality analysis | 100% Identical |

---

## 2. Psychometric Fidelity Verification

### A. Question Count & Structure
- Total Questions: **147**
- Scored Questions: **140**
- Unscored / Diagnostic Questions: **7** (`[22, 44, 66, 88, 110, 132, 147]`)
- Verification: Passed in test suite (`psychometricUnifiedRegression.test.js`).

### B. 20 Personality Dimensions Preserved
1. `EM` — Emotional Stability
2. `AN` — Anxiety
3. `AS` — Assertiveness
4. `SO` — Sociability
5. `CO` — Conscientiousness
6. `WA` — Warmth
7. `OP` — Openness
8. `IN` — Independence
9. `SE` — Self-Esteem
10. `AG` — Agreeableness
11. `RE` — Resilience
12. `PA` — Patience
13. `TR` — Trust
14. `AD` — Adaptability
15. `MO` — Motivation
16. `CR` — Creativity
17. `LE` — Leadership
18. `DI` — Discipline
19. `EM_P` — Empathy
20. `ST_T` — Stress Tolerance

### C. Norm Group Logic
- `male` -> `mapsNormsMale.js`
- `female` -> `mapsNormsFemale.js`
- `other` / `unspecified` / `combined` -> `mapsNormsCombined.js`
- Gender check does not default non-binary patients to female; it selects `combined` norms safely.

---

## 3. Newly Created Hospital Components

1. **`MapsAssessmentRunner.jsx`:**
   - 147 questions sequential runner.
   - Live linear progress bar with item counter.
   - Support for English, Hindi, and Marathi translations.
   - Autosave per answered question with network indicator.
   - 147-item navigator drawer for rapid review.
   - Confirmation dialog before submission.

2. **`MapsSubmissionSuccess.jsx`:**
   - Immediate positive feedback upon completion.
   - Clinical review notice under Dr. Parag Keshav Mahajan.
   - Return to portal navigation.

3. **`MapsClinicalReportView.jsx`:**
   - Full 20-dimension Sten bar chart (1 to 10 scale).
   - High / Average / Low color-coded badges.
   - Executive clinical synthesis and detailed interpretations.
   - Native A4-optimized print / PDF export styling.
