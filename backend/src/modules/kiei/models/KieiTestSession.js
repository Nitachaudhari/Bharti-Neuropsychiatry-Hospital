import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    questionNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 70
    },
    block: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'E'],
      required: true
    },
    selectedOption: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    answeredAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const kieiTestSessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestAssignment',
      required: true,
      index: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    testName: {
      type: String,
      default: 'Kundu Introversion Extraversion Inventory (K.I.E.I.)'
    },
    testLanguage: {
      type: String,
      enum: ['en', 'hi', 'mr'],
      default: 'en'
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'in_progress',
      index: true
    },
    answers: [answerSchema],
    rawScore: Number,
    cScaleScore: Number,
    classification: String,
    blockScores: {
      A: Number,
      B: Number,
      C: Number,
      D: Number,
      E: Number
    },
    zScore: Number,
    interpretationText: String,
    clinicalGuidance: mongoose.Schema.Types.Mixed,
    itemScores: Array,
    submittedAt: Date,
    completedAt: Date
  },
  {
    timestamps: true
  }
);

// Compound index for instant assignment and patient lookups
kieiTestSessionSchema.index({ assignmentId: 1, patientId: 1 });
kieiTestSessionSchema.index({ patientId: 1, status: 1 });

export const KieiTestSession = mongoose.model('KieiTestSession', kieiTestSessionSchema, 'kiei_test_sessions');
