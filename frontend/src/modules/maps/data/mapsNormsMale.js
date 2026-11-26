/**
 * MAPS Adult Norms - General Adult Population: Males (N=845, Age 21-62)
 * Source provided exact raw-score to Sten conversion tables.
 */

function parseStenRanges(rangeStrings) {
  return rangeStrings.map((str, idx) => {
    const sten = idx + 1;
    if (!str || str.trim() === "") {
      return { sten, min: null, max: null, notConfigured: true };
    }
    const trimmed = str.trim();
    if (trimmed.includes("-")) {
      const parts = trimmed.split("-");
      return { sten, min: parseInt(parts[0], 10), max: parseInt(parts[1], 10) };
    } else {
      const val = parseInt(trimmed, 10);
      return { sten, min: val, max: val };
    }
  });
}

const MALE_RAW_TABLES = {
  Ad: ["0-2", "3", "4", "5", "6-7", "8", "9", "10", "11", "12-14"],
  Am: ["0-2", "3", "4-5", "6", "7", "8", "9", "10-11", "12", "13-14"],
  Bo: ["0-2", "3", "4-5", "6", "7", "8-9", "10", "11-12", "13", "14"],
  Co: ["0-2", "3-4", "5", "6", "7-8", "9", "10-11", "12", "13", "14"],
  En: ["0-3", "4", "5", "6-7", "8", "9", "10", "11", "12-13", "14"],
  Ga: ["0-6", "7", "", "8", "9", "", "10", "11", "12", "13-14"],
  Gp: ["", "1", "2", "3", "4-5", "6", "7", "8", "9-10", "11-14"],
  Im: ["0-3", "4", "5", "6", "7", "8", "9", "10-11", "12", "13-14"],
  In: ["0-1", "2-3", "4", "5", "6-7", "8", "9", "10-11", "12", "13-14"],
  Ld: ["0-2", "3-4", "5", "6", "7-8", "9", "10", "11-12", "13", "14"],
  Ma: ["0-4", "5", "6", "7-8", "9", "10", "11", "12", "13", "14"],
  Mh: ["0-2", "3", "4-5", "6", "7", "8", "9-10", "11", "12", "13-14"],
  Mo: ["0-4", "5", "6", "7", "8-9", "10", "11", "12", "13", "14"],
  Sc: ["0-3", "4", "5-6", "7", "8", "9", "10-11", "12", "13", "14"],
  Se: ["", "0-1", "2-3", "4", "5", "6-7", "8", "9-10", "11", "12-14"],
  Sh: ["0-2", "", "3", "4", "5", "6", "7", "8", "9", "10-14"],
  Ss: ["0-1", "2-3", "4", "5-6", "7", "8", "9-10", "11", "12-13", "14"],
  Su: ["0-3", "4", "5", "6", "7", "8", "9", "10", "11", "12-14"],
  Sw: ["0-1", "2-3", "4", "5", "6", "7", "8-9", "10", "11", "12-14"],
  Tn: ["", "0-1", "2", "3-4", "5", "6-7", "8", "9-10", "11", "12-14"]
};

const maleDimensions = {};
Object.keys(MALE_RAW_TABLES).forEach(dim => {
  maleDimensions[dim] = parseStenRanges(MALE_RAW_TABLES[dim]);
});

export const MAPS_NORMS_MALE = {
  meta: {
    group: "Male",
    code: "male",
    sampleSize: 845,
    ageRange: "21-62"
  },
  stats: {
    Ad: { mean: 7.11, sd: 1.78 },
    Am: { mean: 7.51, sd: 1.88 },
    Bo: { mean: 7.82, sd: 2.88 },
    Co: { mean: 8.33, sd: 2.08 },
    En: { mean: 8.85, sd: 2.25 },
    Ga: { mean: 9.25, sd: 1.49 },
    Gp: { mean: 5.13, sd: 1.28 },
    Im: { mean: 7.70, sd: 1.92 },
    In: { mean: 7.14, sd: 1.78 },
    Ld: { mean: 8.34, sd: 2.08 },
    Ma: { mean: 9.61, sd: 1.95 },
    Mh: { mean: 7.62, sd: 2.34 },
    Mo: { mean: 9.12, sd: 1.98 },
    Sc: { mean: 8.01, sd: 2.41 },
    Se: { mean: 5.98, sd: 1.49 },
    Sh: { mean: 6.85, sd: 1.46 },
    Ss: { mean: 7.81, sd: 2.71 },
    Su: { mean: 7.59, sd: 1.90 },
    Sw: { mean: 6.65, sd: 2.09 },
    Tn: { mean: 5.79, sd: 1.45 }
  },
  rawTables: MALE_RAW_TABLES,
  dimensions: maleDimensions
};
