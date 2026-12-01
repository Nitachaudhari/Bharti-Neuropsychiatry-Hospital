/**
 * User-friendly display helpers for psychological tests.
 * Replaces technical acronyms (MAPS, KIEI, K.I.E.I., Kundu) with
 * simple, patient-friendly names:
 *  - "Personality Test"
 *  - "Introvert-Extrovert Test"
 */

export const detectAssessmentKind = (testOrName, explicitCode = '') => {
  const isObj = testOrName && typeof testOrName === 'object';
  const rawCode = (isObj ? (testOrName.code || testOrName.testCode || '') : explicitCode).toUpperCase();
  const rawName = (isObj ? (testOrName.name || testOrName.title || testOrName.testName || '') : String(testOrName || '')).toLowerCase();

  if (
    rawCode.includes('KIEI') ||
    rawName.includes('kiei') ||
    rawName.includes('k.i.e.i') ||
    rawName.includes('introvert') ||
    rawName.includes('extrovert') ||
    rawName.includes('introversion') ||
    rawName.includes('extraversion') ||
    rawName.includes('kundu')
  ) {
    return 'KIEI';
  }

  if (
    rawCode.includes('MAPS') ||
    rawName.includes('maps') ||
    rawName.includes('m.a.p.s') ||
    rawName.includes('personality')
  ) {
    return 'MAPS';
  }

  return 'OTHER';
};

export const getFriendlyTestName = (testOrName, explicitCode = '') => {
  const kind = detectAssessmentKind(testOrName, explicitCode);
  if (kind === 'KIEI') return 'Introvert-Extrovert Test';
  if (kind === 'MAPS') return 'Personality Test';
  if (testOrName && typeof testOrName === 'object') {
    return testOrName.name || testOrName.title || testOrName.testName || 'Psychological Assessment';
  }
  return testOrName || 'Psychological Assessment';
};

export const getFriendlyTestCode = (testOrCode, explicitName = '') => {
  const isObj = testOrCode && typeof testOrCode === 'object';
  const kind = isObj
    ? detectAssessmentKind(testOrCode)
    : detectAssessmentKind(explicitName, String(testOrCode || ''));

  if (kind === 'KIEI') return 'INTRO-EXTRO-TEST';
  if (kind === 'MAPS') return 'PERSONALITY-TEST';
  if (isObj) return testOrCode.code || testOrCode.testCode || 'TEST';
  return testOrCode || 'TEST';
};

export const sanitizeTestDescription = (text = '') => {
  if (!text || typeof text !== 'string') return text;
  return text
    .replace(/MAPS\s+Adult\s+Personality\s+Assessment/gi, 'Personality Test')
    .replace(/Kundu\s+Introversion[-–\s]+Extraversion\s+Inventory\s*(\(K\.?I\.?E\.?I\.?\))?/gi, 'Introvert-Extrovert Test')
    .replace(/Introvert[-–\s]+Extrovert\s+Assessment\s*\(K\.?I\.?E\.?I\.?\)/gi, 'Introvert-Extrovert Test')
    .replace(/\bK\.?I\.?E\.?I\.?\b/gi, 'Introvert-Extrovert Test')
    .replace(/\bMAPS\b/g, 'Personality Test')
    .replace(/\(Personality Test\)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
};
