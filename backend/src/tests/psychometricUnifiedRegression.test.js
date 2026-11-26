import { evaluateAssessment, calculateRawScores, unscoredQuestionIds } from '../modules/maps/services/scoringEngine.js';
import { generateOverallPersonalityAnalysis } from '../modules/maps/services/personalityAnalysisEngine.js';
import { calculateKIEIScore, C_SCALE_TABLE } from '../modules/kiei/services/scoringEngine.js';
import { sampleTestAnswers } from '../modules/maps/data/sampleTestAnswers.js';
import { KIEI_QUESTIONS } from '../modules/kiei/data/kieiQuestions.js';

console.log('====================================================');
console.log('BHARTI NEUROPSYCHIATRY HOSPITAL - UNIFIED TEST SUITE');
console.log('====================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${testName}`);
    failCount++;
  }
}

// ==========================================
// TEST SUITE 1: MAPS ADULT PERSONALITY
// ==========================================
console.log('--- SUITE 1: MAPS Psychometric Evaluation ---');

// 1. Unscored Questions Check
assert(
  unscoredQuestionIds.length === 7 &&
  [22, 44, 66, 88, 110, 132, 147].every(id => unscoredQuestionIds.includes(id)),
  'MAPS unscored question IDs match exact 7 items: [22, 44, 66, 88, 110, 132, 147]'
);

// 2. Sample Answer Raw Scoring
const rawRes = calculateRawScores(sampleTestAnswers);
assert(rawRes.answeredCount === 147, 'MAPS processed all 147 sample questions');
assert(rawRes.scoredAnsweredCount === 140, 'MAPS scored exactly 140 questions');
assert(rawRes.unscoredAnsweredCount === 7, 'MAPS detected exactly 7 unscored questions');
assert(Object.keys(rawRes.rawScores).length === 20, 'MAPS computed raw scores for all 20 dimensions');

// 3. Norm Group Evaluation (Male, Female, Combined)
const patientMale = { name: 'Test Male Patient', age: 35, sex: 'male' };
const evalMale = evaluateAssessment(patientMale, sampleTestAnswers);
assert(evalMale.normGroup === 'male', 'MAPS norm engine selected male norms');
assert(evalMale.profile.length === 20, 'MAPS generated 20-dimension profile for male');

const patientFemale = { name: 'Test Female Patient', age: 28, sex: 'female' };
const evalFemale = evaluateAssessment(patientFemale, sampleTestAnswers);
assert(evalFemale.normGroup === 'female', 'MAPS norm engine selected female norms');

const patientCombined = { name: 'Test Other Patient', age: 40, sex: 'other' };
const evalCombined = evaluateAssessment(patientCombined, sampleTestAnswers);
assert(evalCombined.normGroup === 'combined', 'MAPS norm engine selected combined norms for other/unspecified');

// 4. Sten score bounds
const allStensInRange = evalCombined.profile.every(
  dim => dim.stenScore >= 1 && dim.stenScore <= 10
);
assert(allStensInRange, 'All 20 MAPS Sten scores are within valid 1-10 range');

// 5. 14-Section Narrative Generation
const narrative = generateOverallPersonalityAnalysis(evalCombined.profile);
assert(narrative !== null, 'MAPS personality analysis engine produced narrative');
assert(typeof narrative.overallProfile === 'string' && narrative.overallProfile.length > 0, 'MAPS narrative contains overallProfile text');
assert(Array.isArray(narrative.dominantCharacteristics), 'MAPS narrative contains dominantCharacteristics');
assert(Array.isArray(narrative.keyStrengths), 'MAPS narrative contains keyStrengths');
assert(Array.isArray(narrative.areasForAttention), 'MAPS narrative contains areasForAttention');


// ==========================================
// TEST SUITE 2: KIEI INTROVERT/EXTROVERT
// ==========================================
console.log('\n--- SUITE 2: K.I.E.I. Psychometric Evaluation ---');

// Build valid sample answers for KIEI (all 70 questions)
const sampleKieiAnswers = {};
KIEI_QUESTIONS.forEach(q => {
  // pick first valid option value
  sampleKieiAnswers[q.number] = q.options[0].value;
});

assert(Object.keys(sampleKieiAnswers).length === 70, 'KIEI test battery has exactly 70 items');

const kieiResult = calculateKIEIScore(sampleKieiAnswers);
assert(kieiResult.isValid === true, 'KIEI score evaluation succeeded with valid payload');
assert(typeof kieiResult.rawScore === 'number' && kieiResult.rawScore > 0, `KIEI calculated raw score: ${kieiResult.rawScore}`);
assert(kieiResult.cScaleScore >= 0 && kieiResult.cScaleScore <= 10, `KIEI C-Scale point is within 0-10: ${kieiResult.cScaleScore}`);
assert(typeof kieiResult.classification === 'string' && kieiResult.classification.length > 0, `KIEI classification: ${kieiResult.classification}`);
assert(kieiResult.blockScores && Object.keys(kieiResult.blockScores).length === 5, 'KIEI generated scores for all 5 blocks (A, B, C, D, E)');
assert(typeof kieiResult.zScore === 'number', `KIEI computed standardization zScore: ${kieiResult.zScore}`);
assert(kieiResult.clinicalGuidance && Array.isArray(kieiResult.clinicalGuidance.clinicalSolutions), 'KIEI generated clinical guidance and action solutions');

// Incomplete check
const incompleteAnswers = { 1: 1, 2: 2 };
const incompleteRes = calculateKIEIScore(incompleteAnswers);
assert(incompleteRes.isValid === false, 'KIEI correctly rejected incomplete test submission');

console.log('\n====================================================');
console.log(`TOTAL TESTS: ${passCount + failCount} | PASSED: ${passCount} | FAILED: ${failCount}`);
console.log('====================================================');

if (failCount > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
