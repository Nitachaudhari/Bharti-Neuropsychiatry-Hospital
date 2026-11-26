import { MAPS_CONFIG } from '../data/mapsConfig.js';
import { selectNormTable, lookupStenScore, checkAgeNormValidity } from './normEngine.js';
import { getDimensionInterpretation } from '../data/mapsPersonalityInterpretations.js';
import { generateOverallPersonalityAnalysis } from './personalityAnalysisEngine.js';

/**
 * Authoritative MAPS Adult Question-Wise Scoring Engine
 * 
 * Rules:
 * 1. Exactly 147 questions in test runner.
 * 2. 140 questions are scored.
 * 3. Questions 22, 44, 66, 88, 110, 132, 147 are intentionally UN-SCORED.
 * 4. Choices map to A / B / C.
 * 5. Selected answer choice contributes 0, 1, or 2 raw points to question's mapped dimension.
 * 6. Dimension raw score is sum of all scored question points belonging to that dimension.
 * 7. Dimension raw score is converted to Sten using specified norm tables.
 */

export const unscoredQuestionIds = MAPS_CONFIG.unscoredQuestionIds || [22, 44, 66, 88, 110, 132, 147];

export function getNormalizedChoice(qId, answerVal) {
  if (!answerVal && answerVal !== 0) return null;
  const upper = String(answerVal).trim().toUpperCase();
  if (upper === 'A' || upper === 'B' || upper === 'C') {
    return upper;
  }
  const question = MAPS_CONFIG.questions.find(q => q.id === Number(qId));
  if (question && question.options) {
    const idx = question.options.findIndex(opt => String(opt.value).trim().toUpperCase() === upper);
    if (idx === 0) return 'A';
    if (idx === 1) return 'B';
    if (idx === 2) return 'C';
  }
  if (upper === 'YES') return 'A';
  if (upper === 'NO') return 'B';
  if (upper === 'UNCERTAIN') return 'C';
  return 'A';
}

export function calculateRawScores(answers = {}, customScoringKey = null, customUnscoredIds = null) {
  const scoringKey = customScoringKey || MAPS_CONFIG.scoringKey;
  const unscoredList = customUnscoredIds || unscoredQuestionIds;
  
  // Initialize raw score accumulators for all 20 dimensions
  const rawScores = {};
  const runningDimTotals = {};
  MAPS_CONFIG.dimensions.forEach(dim => {
    rawScores[dim.code] = 0;
    runningDimTotals[dim.code] = 0;
  });

  const unconfiguredQuestions = [];
  const questionAuditTrace = [];
  let answeredCount = 0;
  let scoredAnsweredCount = 0;
  let unscoredAnsweredCount = 0;

  // Process all 147 questions sequentially (1..147)
  for (let qId = 1; qId <= 147; qId++) {
    const rawAns = answers[qId] !== undefined ? answers[qId] : answers[String(qId)];
    const hasAnswer = rawAns !== undefined && rawAns !== null && rawAns !== '';
    const isUnscored = unscoredList.includes(qId);
    const keyConfig = scoringKey[qId];
    const choice = getNormalizedChoice(qId, rawAns);
    
    let qScore = 0;
    let dimCode = isUnscored ? 'UNSCORED' : (keyConfig ? keyConfig.dimension : 'UNCONFIGURED');

    if (hasAnswer) {
      answeredCount++;
      if (isUnscored) {
        unscoredAnsweredCount++;
      } else {
        scoredAnsweredCount++;
      }
    }

    if (isUnscored) {
      // Questions 22, 44, 66, 88, 110, 132, 147 are saved normally but contribute 0 to any dimension
      qScore = 0;
    } else if (keyConfig && keyConfig.dimension) {
      const pts = keyConfig.points || {};
      const question = MAPS_CONFIG.questions.find(q => q.id === Number(qId));

      // Multi-layer robust points lookup:
      // 1. Direct choice match ('A', 'B', 'C')
      if (choice && pts[choice] !== undefined) {
        qScore = pts[choice];
      }
      // 2. Direct raw answer match ('YES', 'NO', 'UNCERTAIN', etc.)
      else if (rawAns && pts[rawAns] !== undefined) {
        qScore = pts[rawAns];
      }
      // 3. Question options index matching (0 -> A, 1 -> B, 2 -> C)
      else if (question && question.options && choice) {
        const choiceIdx = choice === 'A' ? 0 : choice === 'B' ? 1 : choice === 'C' ? 2 : -1;
        if (choiceIdx >= 0 && question.options[choiceIdx]) {
          const optVal = question.options[choiceIdx].value;
          if (pts[optVal] !== undefined) {
            qScore = pts[optVal];
          }
        }
      }

      // 4. Default text mapping fallback (A -> YES, B -> NO, C -> UNCERTAIN)
      if (qScore === 0 && pts && choice) {
        if (choice === 'A' && pts['YES'] !== undefined) qScore = pts['YES'];
        else if (choice === 'B' && pts['NO'] !== undefined) qScore = pts['NO'];
        else if (choice === 'C' && pts['UNCERTAIN'] !== undefined) qScore = pts['UNCERTAIN'];
      }

      if (hasAnswer && rawScores[keyConfig.dimension] !== undefined) {
        rawScores[keyConfig.dimension] += qScore;
        runningDimTotals[keyConfig.dimension] += qScore;
      }
    } else {
      unconfiguredQuestions.push(qId);
    }

    const pts = keyConfig ? (keyConfig.points || {}) : {};
    const scoreA = pts['A'] !== undefined ? pts['A'] : (pts['YES'] !== undefined ? pts['YES'] : 0);
    const scoreB = pts['B'] !== undefined ? pts['B'] : (pts['NO'] !== undefined ? pts['NO'] : 0);
    const scoreC = pts['C'] !== undefined ? pts['C'] : (pts['UNCERTAIN'] !== undefined ? pts['UNCERTAIN'] : 0);

    questionAuditTrace.push({
      qId,
      patientAnswer: rawAns || 'Unanswered',
      normalizedChoice: choice || 'N/A',
      dimension: dimCode,
      scoreA: isUnscored ? 0 : scoreA,
      scoreB: isUnscored ? 0 : scoreB,
      scoreC: isUnscored ? 0 : scoreC,
      questionScore: isUnscored ? 0 : qScore,
      runningDimensionRawScore: (!isUnscored && keyConfig && keyConfig.dimension) ? runningDimTotals[keyConfig.dimension] : 'N/A',
      isUnscored
    });
  }

  return {
    rawScores,
    answeredCount,
    scoredAnsweredCount,
    unscoredAnsweredCount,
    unscoredQuestionIds: unscoredList,
    unconfiguredQuestions,
    questionAuditTrace
  };
}

export function calculateStenScores(rawScores, normGroupCode) {
  const stenScores = {};
  const unconfiguredDimensions = [];

  MAPS_CONFIG.dimensions.forEach(dim => {
    const dimCode = dim.code;
    const rawVal = rawScores[dimCode] !== undefined ? rawScores[dimCode] : 0;
    const result = lookupStenScore(dimCode, rawVal, normGroupCode);

    if (result.isNotConfigured) {
      unconfiguredDimensions.push(dimCode);
      stenScores[dimCode] = {
        sten: null,
        raw: rawVal,
        isNotConfigured: true,
        reason: result.reason
      };
    } else {
      stenScores[dimCode] = {
        sten: result.stenScore,
        raw: rawVal,
        isNotConfigured: false
      };
    }
  });

  return {
    stenScores,
    unconfiguredDimensions
  };
}

export function evaluateAssessment(patient, answers = {}, normGroupOverride = null) {
  // Select norm group
  const normGroup = selectNormTable(patient ? patient.sex : 'combined', normGroupOverride);
  
  // Check age bounds
  const ageValidation = checkAgeNormValidity(patient ? patient.age : 30);

  // Raw score calculation
  const rawResult = calculateRawScores(answers);
  const { rawScores, unconfiguredQuestions, answeredCount, scoredAnsweredCount, unscoredAnsweredCount, questionAuditTrace } = rawResult;

  // Sten score calculation using exact norm tables
  const { stenScores, unconfiguredDimensions } = calculateStenScores(rawScores, normGroup);

  // Derive dimension profile with descriptions and detailed interpretations
  const profile = MAPS_CONFIG.dimensions.map(dim => {
    const dimCode = dim.code;
    const stenData = stenScores[dimCode];
    const highDescObj = MAPS_CONFIG.highScoreDescriptions[dimCode];
    const stenVal = stenData ? stenData.sten : null;
    const interp = getDimensionInterpretation(dimCode, stenVal);

    return {
      code: dimCode,
      name: dim.name,
      rawScore: rawScores[dimCode],
      stenScore: stenVal,
      isNotConfigured: stenData ? stenData.isNotConfigured : false,
      highScoreDescription: highDescObj ? highDescObj.description : "Description not available.",
      // Detailed dynamic interpretations
      level: interp.displayLevel,
      levelKey: interp.levelKey,
      shortMeaning: interp.shortMeaning,
      detailedAnalysis: interp.detailedExplanation,
      behaviouralCharacteristics: interp.behaviouralCharacteristics,
      interpretation: interp
    };
  });

  // Generate Overall 8-Part Personality Summary
  const overallAnalysis = generateOverallPersonalityAnalysis(profile);

  // Determine overall validity status
  let validityStatus = "VALID";
  if (!ageValidation.isValid) {
    validityStatus = "NORM_RANGE_WARNING";
  }
  if (unconfiguredQuestions.length > 0 || unconfiguredDimensions.length > 0) {
    validityStatus = "PARTIALLY_CONFIGURED";
  }

  return {
    normGroup,
    ageValidation,
    rawScores,
    stenScores,
    profile,
    overallAnalysis,
    validityStatus,
    unconfiguredQuestions,
    unconfiguredDimensions,
    answeredCount,
    scoredAnsweredCount,
    unscoredAnsweredCount,
    totalQuestions: MAPS_CONFIG.totalQuestions,
    unscoredQuestionIds: rawResult.unscoredQuestionIds,
    questionAuditTrace,
    testVersion: MAPS_CONFIG.version
  };
}

