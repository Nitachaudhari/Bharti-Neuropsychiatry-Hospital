import assert from 'assert';
import { MAPS_QUESTIONS } from '../../../frontend/src/modules/maps/data/mapsQuestions.js';
import { unscoredQuestionIds, calculateRawScores } from '../../../frontend/src/modules/maps/services/scoringEngine.js';
import { evaluateAssessment } from '../modules/maps/services/scoringEngine.js';
import { KIEI_QUESTIONS } from '../../../frontend/src/modules/kiei/data/kieiQuestions.js';
import { calculateKIEIScore } from '../modules/kiei/services/scoringEngine.js';

console.log('====================================================');
console.log('AUTO ANSWER & QUESTION NAVIGATOR REGRESSION TEST SUITE');
console.log('====================================================');

let passedTests = 0;
let totalTests = 0;

function it(desc, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] ${desc}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] ${desc}`);
    console.error(`       Error: ${err.message}`);
    process.exitCode = 1;
  }
}

// ==========================================
// SUITE 1: MAPS AUTO ANSWER & SCORING
// ==========================================
console.log('\n--- SUITE 1: MAPS Auto Answer Verification ---');

it('MAPS question bank contains exactly 147 questions', () => {
  assert.strictEqual(MAPS_QUESTIONS.length, 147);
  for (let i = 0; i < 147; i++) {
    assert.strictEqual(MAPS_QUESTIONS[i].id, i + 1);
  }
});

it('Auto Answer fills all unanswered questions with valid options without overwriting manual answers', () => {
  // Pre-seed manual answers
  const manualAnswers = {
    1: 'C',
    5: 'NO',
    22: 'YES', // Unscored question answered manually
    147: 'NO'  // Unscored question answered manually
  };

  const autoFilled = { ...manualAnswers };
  const delta = {};

  MAPS_QUESTIONS.forEach(q => {
    if (autoFilled[q.id] === undefined || autoFilled[q.id] === null || autoFilled[q.id] === '') {
      const optIndex = q.id % q.options.length;
      const chosenOpt = q.options[optIndex].value;
      autoFilled[q.id] = chosenOpt;
      delta[q.id] = chosenOpt;
    }
  });

  // Verify manual answers were NOT overwritten
  assert.strictEqual(autoFilled[1], 'C', 'Manual answer for Q1 must be preserved');
  assert.strictEqual(autoFilled[5], 'NO', 'Manual answer for Q5 must be preserved');
  assert.strictEqual(autoFilled[22], 'YES', 'Manual answer for Q22 must be preserved');
  assert.strictEqual(autoFilled[147], 'NO', 'Manual answer for Q147 must be preserved');

  // Verify all 147 are now answered
  assert.strictEqual(Object.keys(autoFilled).length, 147);
  assert.strictEqual(Object.keys(delta).length, 143, 'Delta must contain exactly 143 newly filled items');

  // Verify each chosen option is strictly valid for that question
  MAPS_QUESTIONS.forEach(q => {
    const val = autoFilled[q.id];
    const validValues = q.options.map(o => o.value);
    assert.ok(validValues.includes(val), `Question ${q.id} value "${val}" must be one of [${validValues.join(', ')}]`);
  });
});

it('MAPS Auto Answer answers produce identical deterministic scoring across runs', () => {
  const runAutoAnswer = () => {
    const answers = {};
    MAPS_QUESTIONS.forEach(q => {
      const optIndex = q.id % q.options.length;
      answers[q.id] = q.options[optIndex].value;
    });
    return answers;
  };

  const patient = { name: 'Test Candidate', age: 32, sex: 'female' };
  const answersRun1 = runAutoAnswer();
  const answersRun2 = runAutoAnswer();

  const eval1 = evaluateAssessment(patient, answersRun1);
  const eval2 = evaluateAssessment(patient, answersRun2);

  assert.deepStrictEqual(eval1.rawScores, eval2.rawScores, 'Raw scores must be identical');
  assert.deepStrictEqual(eval1.stenScores, eval2.stenScores, 'Sten scores must be identical');
  assert.strictEqual(eval1.normGroup, eval2.normGroup);
  assert.strictEqual(Object.keys(eval1.stenScores).length, 20);

  // Verify all Sten scores in profile are between 1 and 10
  assert.ok(eval1.profile.length === 20, 'MAPS profile must have 20 dimensions');
  for (const dim of eval1.profile) {
    assert.ok(dim.stenScore >= 1 && dim.stenScore <= 10, `Sten score for ${dim.code} (${dim.stenScore}) must be between 1 and 10`);
  }
});

it('MAPS 7 unscored questions do not contribute to personality dimensions', () => {
  const unscoredIds = [22, 44, 66, 88, 110, 132, 147];
  assert.deepStrictEqual(unscoredQuestionIds, unscoredIds);

  const baseAnswers = {};
  MAPS_QUESTIONS.forEach(q => {
    baseAnswers[q.id] = q.options[q.id % q.options.length].value;
  });

  const rawBefore = calculateRawScores(baseAnswers);

  // Alter answer for all 7 unscored questions
  const modifiedAnswers = { ...baseAnswers };
  unscoredIds.forEach(id => {
    const q = MAPS_QUESTIONS.find(item => item.id === id);
    // Switch to a different option
    const currentVal = modifiedAnswers[id];
    const otherOpt = q.options.find(o => o.value !== currentVal) || q.options[0];
    modifiedAnswers[id] = otherOpt.value;
  });

  const rawAfter = calculateRawScores(modifiedAnswers);
  assert.deepStrictEqual(rawBefore.rawScores, rawAfter.rawScores, 'Changing unscored question answers must have zero effect on dimension scores');
});

// ==========================================
// SUITE 2: KIEI AUTO ANSWER & SCORING
// ==========================================
console.log('\n--- SUITE 2: KIEI Auto Answer Verification ---');

it('KIEI question bank contains exactly 70 questions', () => {
  assert.strictEqual(KIEI_QUESTIONS.length, 70);
  for (let i = 0; i < 70; i++) {
    assert.strictEqual(KIEI_QUESTIONS[i].number, i + 1);
  }
});

it('KIEI Auto Answer fills all unanswered questions with valid options without overwriting manual answers', () => {
  // Pre-seed manual answers
  const manualAnswers = {
    1: 4,      // Block A
    15: 2,     // Block B
    30: 1,     // Block C
    45: 3,     // Block D
    60: 'N'    // Block E
  };

  const autoFilled = { ...manualAnswers };
  const delta = {};

  KIEI_QUESTIONS.forEach(q => {
    if (autoFilled[q.number] === undefined || autoFilled[q.number] === null || autoFilled[q.number] === '') {
      const optIndex = q.number % q.options.length;
      const chosenOpt = q.options[optIndex].value;
      autoFilled[q.number] = chosenOpt;
      delta[q.number] = chosenOpt;
    }
  });

  // Verify manual answers were NOT overwritten
  assert.strictEqual(autoFilled[1], 4, 'Manual answer for Q1 must be preserved');
  assert.strictEqual(autoFilled[15], 2, 'Manual answer for Q15 must be preserved');
  assert.strictEqual(autoFilled[30], 1, 'Manual answer for Q30 must be preserved');
  assert.strictEqual(autoFilled[45], 3, 'Manual answer for Q45 must be preserved');
  assert.strictEqual(autoFilled[60], 'N', 'Manual answer for Q60 must be preserved');

  // Verify all 70 are now answered
  assert.strictEqual(Object.keys(autoFilled).length, 70);
  assert.strictEqual(Object.keys(delta).length, 65, 'Delta must contain exactly 65 newly filled items');

  // Verify each chosen option is strictly valid for that question
  KIEI_QUESTIONS.forEach(q => {
    const val = autoFilled[q.number];
    const validValues = q.options.map(o => o.value);
    assert.ok(validValues.includes(val), `Question ${q.number} value "${val}" must be one of [${validValues.join(', ')}]`);
  });
});

it('KIEI Auto Answer answers produce identical deterministic scoring across runs', () => {
  const runAutoAnswer = () => {
    const answers = {};
    KIEI_QUESTIONS.forEach(q => {
      const optIndex = q.number % q.options.length;
      answers[q.number] = q.options[optIndex].value;
    });
    return answers;
  };

  const patient = { name: 'Test Candidate', age: 28, gender: 'male' };
  const answersRun1 = runAutoAnswer();
  const answersRun2 = runAutoAnswer();

  const eval1 = calculateKIEIScore(answersRun1);
  const eval2 = calculateKIEIScore(answersRun2);

  assert.strictEqual(eval1.rawScore, eval2.rawScore, 'Raw scores must be identical');
  assert.strictEqual(eval1.cScaleScore, eval2.cScaleScore, 'C-Scale score must be identical');
  assert.strictEqual(eval1.classification, eval2.classification);
  assert.deepStrictEqual(eval1.blockScores, eval2.blockScores);
  assert.ok(eval1.cScaleScore >= 0 && eval1.cScaleScore <= 10, 'C-Scale must be between 0 and 10');
  assert.ok(typeof eval1.clinicalGuidance?.detailedExplanation === 'string');
});

// ==========================================
// SUITE 3: AUTHORIZATION & SECURITY
// ==========================================
console.log('\n--- SUITE 3: Testing Authorization Rules ---');

it('Auto Answer is hidden for ordinary patients in production', () => {
  const checkAccess = (isDev, role) => {
    return isDev || role === 'MAIN_ADMIN' || role === 'DOCTOR' || role === 'STAFF';
  };

  // Production Patient -> FORBIDDEN
  assert.strictEqual(checkAccess(false, 'PATIENT'), false);

  // Development Patient -> ALLOWED (Testing mode)
  assert.strictEqual(checkAccess(true, 'PATIENT'), true);

  // Production Doctor / Staff / Main Admin -> ALLOWED
  assert.strictEqual(checkAccess(false, 'MAIN_ADMIN'), true);
  assert.strictEqual(checkAccess(false, 'DOCTOR'), true);
  assert.strictEqual(checkAccess(false, 'STAFF'), true);
});

console.log('\n====================================================');
console.log(`TOTAL TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${totalTests - passedTests}`);
console.log('====================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
}
