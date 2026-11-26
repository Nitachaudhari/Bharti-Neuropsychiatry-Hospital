# BHARTI NEUROPSYCHIATRY HOSPITAL
## Unified System — Regression & Verification Testing Report

**Medical Director:** Dr. Parag Keshav Mahajan, M.D. (Psychiatry)  
**Test Suite Path:** `backend/src/tests/psychometricUnifiedRegression.test.js`  
**Execution Environment:** Node.js v20.19.5, Vite v5.4.21  
**Date:** November 2026  
**Result:** 24/24 TESTS PASSED (100% Pass Rate)

---

## 1. Test Execution Summary

```
====================================================
BHARTI NEUROPSYCHIATRY HOSPITAL - UNIFIED TEST SUITE
====================================================

--- SUITE 1: MAPS Psychometric Evaluation ---
[PASS] MAPS unscored question IDs match exact 7 items: [22, 44, 66, 88, 110, 132, 147]
[PASS] MAPS processed all 147 sample questions
[PASS] MAPS scored exactly 140 questions
[PASS] MAPS detected exactly 7 unscored questions
[PASS] MAPS computed raw scores for all 20 dimensions
[PASS] MAPS norm engine selected male norms
[PASS] MAPS generated 20-dimension profile for male
[PASS] MAPS norm engine selected female norms
[PASS] MAPS norm engine selected combined norms for other/unspecified
[PASS] All 20 MAPS Sten scores are within valid 1-10 range
[PASS] MAPS personality analysis engine produced narrative
[PASS] MAPS narrative contains overallProfile text
[PASS] MAPS narrative contains dominantCharacteristics
[PASS] MAPS narrative contains keyStrengths
[PASS] MAPS narrative contains areasForAttention

--- SUITE 2: K.I.E.I. Psychometric Evaluation ---
[PASS] KIEI test battery has exactly 70 items
[PASS] KIEI score evaluation succeeded with valid payload
[PASS] KIEI calculated raw score: 184
[PASS] KIEI C-Scale point is within 0-10: 7
[PASS] KIEI classification: Slightly Introvert
[PASS] KIEI generated scores for all 5 blocks (A, B, C, D, E)
[PASS] KIEI computed standardization zScore: 3.08
[PASS] KIEI generated clinical guidance and action solutions
[PASS] KIEI correctly rejected incomplete test submission

====================================================
TOTAL TESTS: 24 | PASSED: 24 | FAILED: 0
====================================================
```

---

## 2. Frontend Production Build Verification

The Vite production build command was executed against `Bharti-Neuropsychiatry-Hospital/frontend`:

```
> npm run build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 1655 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   1.28 kB │ gzip:   0.72 kB
dist/assets/index-C9GXgBYT.css   53.84 kB │ gzip:   9.38 kB
dist/assets/index-CY3GvCUc.js   725.85 kB │ gzip: 168.15 kB
✓ built in 6.67s
```

- **Exit Code:** 0 (Clean)
- **Modules Transformed:** 1655
- **Errors / Warnings:** 0 Syntax or Import Errors

---

## 3. Source Repository Integrity Verification

Both external source projects were audited with `git status --porcelain`:

```
git -C "Personality Test System" status --porcelain
(output empty -> working tree clean)

git -C "IntrovertExtrovrt" status --porcelain
(output empty -> working tree clean)
```

- **MAPS Source Project:** 0 uncommitted changes, 0 modified files, 0 untracked files.
- **KIEI Source Project:** 0 uncommitted changes, 0 modified files, 0 untracked files.
- **Conclusion:** External repositories remain in their pure original state.
