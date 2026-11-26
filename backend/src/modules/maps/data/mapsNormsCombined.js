/**
 * MAPS Adult Norms - General Adult Population: Combined (N=1601, Age 21-62)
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

const COMBINED_RAW_TABLES = {
  Ad: ["0-2", "3", "4", "5-6", "7", "8", "9-10", "11", "12", "13-14"],
  Am: ["0-2", "3", "4", "5-6", "7", "8", "9", "10", "11", "12-14"],
  Bo: ["0-1", "2", "3-4", "5", "6-7", "8", "9-10", "11-12", "13", "14"],
  Co: ["0-1", "2", "3-4", "5", "6-7", "8", "9-10", "11", "12-13", "14"],
  En: ["0-2", "3-4", "5", "6", "7", "8-9", "10", "11", "12", "13-14"],
  Ga: ["0-6", "7", "", "8", "9", "", "10", "11", "12", "13-14"],
  Gp: ["", "0-1", "2-3", "4", "5-6", "7", "8-9", "10", "11", "12-14"],
  Im: ["0-3", "4", "5", "6", "7-8", "9", "10", "11", "12", "13-14"],
  In: ["0-2", "3", "4", "5", "6-7", "8", "9", "10", "11", "12-14"],
  Ld: ["0-2", "3", "4-5", "6", "7-8", "9", "10", "11-12", "13", "14"],
  Ma: ["0-3", "4", "5-6", "7", "8", "9", "10-11", "12", "13", "14"],
  Mh: ["0-2", "3", "4", "5-6", "7", "8", "9-10", "11", "12-13", "14"],
  Mo: ["0-4", "5", "6", "7", "8", "9-10", "11", "12", "13", "14"],
  Sc: ["0-3", "4", "5-6", "7", "8", "9", "10-11", "12", "13", "14"],
  Se: ["0-1", "2-3", "4", "5", "6-7", "8", "9-10", "11", "12", "13-14"],
  Sh: ["0-2", "3", "4", "5", "6", "7", "8", "9", "10", "11-14"],
  Ss: ["0-2", "3", "4", "5-6", "7", "8", "9-10", "11", "12", "13-14"],
  Su: ["0-3", "4", "5", "6", "7", "8", "9", "10", "11", "12-14"],
  Sw: ["0-2", "3-4", "5", "6", "7", "8", "9", "10", "11", "12-14"],
  Tn: ["", "0-1", "2-3", "4", "5-6", "7", "8-9", "10", "11-12", "13-14"]
};

const combinedDimensions = {};
Object.keys(COMBINED_RAW_TABLES).forEach(dim => {
  combinedDimensions[dim] = parseStenRanges(COMBINED_RAW_TABLES[dim]);
});

export const MAPS_NORMS_COMBINED = {
  meta: {
    group: "Combined",
    code: "combined",
    sampleSize: 1601,
    ageRange: "21-62"
  },
  stats: {
    Ad: { mean: 7.54, sd: 2.64 },
    Am: { mean: 7.29, sd: 2.32 },
    Bo: { mean: 7.41, sd: 3.13 },
    Co: { mean: 7.26, sd: 3.28 },
    En: { mean: 7.84, sd: 2.51 },
    Ga: { mean: 9.25, sd: 1.49 },
    Gp: { mean: 6.18, sd: 2.89 },
    Im: { mean: 8.14, sd: 2.31 },
    In: { mean: 7.04, sd: 2.32 },
    Ld: { mean: 8.08, sd: 2.86 },
    Ma: { mean: 8.72, sd: 2.50 },
    Mh: { mean: 7.64, sd: 2.71 },
    Mo: { mean: 8.90, sd: 2.23 },
    Sc: { mean: 8.61, sd: 2.58 },
    Se: { mean: 7.31, sd: 2.80 },
    Sh: { mean: 6.38, sd: 2.02 },
    Ss: { mean: 7.43, sd: 2.65 },
    Su: { mean: 7.68, sd: 2.07 },
    Sw: { mean: 7.29, sd: 2.16 },
    Tn: { mean: 6.34, sd: 2.97 }
  },
  rawTables: COMBINED_RAW_TABLES,
  dimensions: combinedDimensions
};
