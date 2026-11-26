import { MAPS_QUESTIONS } from './mapsQuestions.js';
import { MAPS_SCORING_KEY } from './mapsScoring.js';
import { MAPS_NORMS_MALE } from './mapsNormsMale.js';
import { MAPS_NORMS_FEMALE } from './mapsNormsFemale.js';
import { MAPS_NORMS_COMBINED } from './mapsNormsCombined.js';
import { MAPS_HIGH_SCORE_DESCRIPTIONS } from './mapsDescriptions.js';

export const unscoredQuestionIds = [22, 44, 66, 88, 110, 132, 147];

export const MAPS_CONFIG = {
  version: "MAPS-A-1.0",
  testName: "MAPS Adult Personality Assessment",
  totalQuestions: 147,
  scoredQuestionsCount: 140,
  unscoredQuestionsCount: 7,
  unscoredQuestionIds,
  ageRange: { min: 21, max: 62 },
  questions: MAPS_QUESTIONS,
  scoringKey: MAPS_SCORING_KEY,
  norms: {
    male: MAPS_NORMS_MALE,
    female: MAPS_NORMS_FEMALE,
    combined: MAPS_NORMS_COMBINED
  },
  highScoreDescriptions: MAPS_HIGH_SCORE_DESCRIPTIONS,
  dimensions: [
    { code: "Ad", name: "Adaptability" },
    { code: "Am", name: "Achievement Motivation" },
    { code: "Bo", name: "Boldness" },
    { code: "Co", name: "Competition" },
    { code: "En", name: "Enthusiasm" },
    { code: "Ga", name: "General Ability" },
    { code: "Gp", name: "Guilt Proneness" },
    { code: "Im", name: "Imagination" },
    { code: "In", name: "Innovation" },
    { code: "Ld", name: "Leadership" },
    { code: "Ma", name: "Maturity" },
    { code: "Mh", name: "Mental Health" },
    { code: "Mo", name: "Morality" },
    { code: "Sc", name: "Self Control" },
    { code: "Se", name: "Sensitivity" },
    { code: "Sh", name: "Shrewdness" },
    { code: "Ss", name: "Self Sufficiency" },
    { code: "Su", name: "Suspiciousness" },
    { code: "Sw", name: "Social Warmth" },
    { code: "Tn", name: "Tension" }
  ]
};
