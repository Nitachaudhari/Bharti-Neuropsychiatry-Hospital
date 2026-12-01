import { MAPS_CONFIG } from '../data/mapsConfig.js';

/**
 * Norm Engine: Converts Raw Scores to Sten Scores (1-10) using exact supplied norm tables.
 */

export function selectNormTable(patientSex, overrideGroup = null) {
  if (overrideGroup) {
    return overrideGroup.toLowerCase();
  }
  const sex = (patientSex || '').toLowerCase();
  if (sex === 'male' || sex === 'm') {
    return 'male';
  } else if (sex === 'female' || sex === 'f') {
    return 'female';
  }
  return 'combined';
}

export function lookupStenScore(dimensionCode, rawScore, normGroupCode = 'combined') {
  const normGroup = MAPS_CONFIG.norms[normGroupCode] || MAPS_CONFIG.norms.combined;
  const dimensionRanges = normGroup.dimensions[dimensionCode];

  if (!dimensionRanges || !Array.isArray(dimensionRanges)) {
    return {
      stenScore: null,
      isNotConfigured: true,
      reason: `No norm configuration found for dimension ${dimensionCode} in ${normGroupCode} norms.`
    };
  }

  // Find matching Sten range
  for (const range of dimensionRanges) {
    if (range.notConfigured) continue;
    if (range.min !== null && range.max !== null) {
      if (rawScore >= range.min && rawScore <= range.max) {
        return {
          stenScore: range.sten,
          isNotConfigured: false,
          min: range.min,
          max: range.max
        };
      }
    }
  }

  // Fallback boundary handling if raw score exceeds maximum configured in norm table
  const validRanges = dimensionRanges.filter(r => !r.notConfigured && r.min !== null);
  if (validRanges.length > 0) {
    const highestRange = validRanges[validRanges.length - 1];
    const lowestRange = validRanges[0];
    if (rawScore > highestRange.max) {
      return { stenScore: highestRange.sten, isNotConfigured: false, bounded: true };
    }
    if (rawScore < lowestRange.min) {
      return { stenScore: lowestRange.sten, isNotConfigured: false, bounded: true };
    }
  }

  return {
    stenScore: null,
    isNotConfigured: true,
    reason: `Raw score ${rawScore} could not be converted in ${normGroupCode} norm table.`
  };
}

export function checkAgeNormValidity(age) {
  const parsedAge = parseInt(age, 10);
  if (isNaN(parsedAge)) {
    return { isValid: false, warning: "Patient age is unspecified or invalid." };
  }
  if (parsedAge < MAPS_CONFIG.ageRange.min || parsedAge > MAPS_CONFIG.ageRange.max) {
    return {
      isValid: false,
      warning: `The supplied Personality Test norms cover ages ${MAPS_CONFIG.ageRange.min}–${MAPS_CONFIG.ageRange.max} years. The patient (age ${parsedAge}) is outside the provided norm range.`
    };
  }
  return { isValid: true, warning: null };
}
