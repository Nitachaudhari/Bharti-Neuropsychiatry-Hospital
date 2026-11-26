/**
 * MAPS Adult Norms - General Adult Population: Females (N=764, Age 21-62)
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

const FEMALE_RAW_TABLES = {
  Ad: ["0-2", "3-4", "5", "6", "7", "8-9", "10", "11", "12-13", "14"],
  Am: ["0-2", "3", "4", "5", "6-7", "8", "9", "10", "11", "12-14"],
  Bo: ["", "0-2", "3", "4-5", "6", "7-8", "9", "10-11", "12-13", "14"],
  Co: ["", "0-1", "2-3", "4", "5-6", "7", "8-9", "10", "11-12", "13-14"],
  En: ["0-2", "3", "4", "", "5-6", "7", "8-9", "10-11", "12", "13-14"],
  Ga: ["0-6", "7", "", "8", "9", "", "10", "11", "12", "13-14"],
  Gp: ["0-1", "2", "3-4", "5", "6-7", "8", "9-10", "11", "12-13", "14"],
  Im: ["0-3", "4-5", "6", "7", "8", "9", "10", "11-12", "13", "14"],
  In: ["0-3", "4", "5", "", "6", "7", "8", "9", "10", "11-14"],
  Ld: ["0-2", "3", "4-5", "6", "7", "8-9", "10", "11", "12", "13-14"],
  Ma: ["0-5", "6", "7", "8", "9", "10", "11", "12", "13", "14"],
  Mh: ["0-2", "3", "4-5", "6", "7", "8", "9-10", "11", "12", "13-14"],
  Mo: ["0-4", "5", "6", "7", "8-9", "10", "11", "12", "13", "14"],
  Sc: ["0-3", "4", "5", "6", "7-8", "9", "10", "11", "12", "13-14"],
  Se: ["0-4", "5", "6", "7", "8", "9", "10", "11", "12-13", "14"],
  Sh: ["0-2", "3", "4", "5", "6", "7", "8", "9", "10", "11-14"],
  Ss: ["0-2", "3", "4", "5-6", "7", "8", "9", "10", "11-12", "13-14"],
  Su: ["0-3", "4", "5", "6", "7", "8", "9", "10-11", "12", "13-14"],
  Sw: ["0-4", "5", "6", "7", "8", "9", "10", "11-12", "13", "14"],
  Tn: ["0-1", "2", "3-4", "5", "6", "7-8", "9", "10", "11", "12-14"]
};

const femaleDimensions = {};
Object.keys(FEMALE_RAW_TABLES).forEach(dim => {
  femaleDimensions[dim] = parseStenRanges(FEMALE_RAW_TABLES[dim]);
});

export const MAPS_NORMS_FEMALE = {
  meta: {
    group: "Female",
    code: "female",
    sampleSize: 764,
    ageRange: "21-62"
  },
  stats: {
    Ad: { mean: 7.97, sd: 2.63 },
    Am: { mean: 7.07, sd: 2.33 },
    Bo: { mean: 6.85, sd: 3.08 },
    Co: { mean: 6.19, sd: 3.03 },
    En: { mean: 7.41, sd: 2.59 },
    Ga: { mean: 9.25, sd: 1.49 },
    Gp: { mean: 7.23, sd: 2.90 },
    Im: { mean: 8.58, sd: 2.31 },
    In: { mean: 6.94, sd: 1.89 },
    Ld: { mean: 7.82, sd: 2.58 },
    Ma: { mean: 9.31, sd: 1.99 },
    Mh: { mean: 7.71, sd: 2.54 },
    Mo: { mean: 9.75, sd: 1.87 },
    Sc: { mean: 8.04, sd: 2.42 },
    Se: { mean: 8.64, sd: 2.23 },
    Sh: { mean: 6.91, sd: 2.01 },
    Ss: { mean: 7.36, sd: 2.38 },
    Su: { mean: 7.79, sd: 2.16 },
    Sw: { mean: 7.84, sd: 1.84 },
    Tn: { mean: 6.89, sd: 2.83 }
  },
  rawTables: FEMALE_RAW_TABLES,
  dimensions: femaleDimensions
};
