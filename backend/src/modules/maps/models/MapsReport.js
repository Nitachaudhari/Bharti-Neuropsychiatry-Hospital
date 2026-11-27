import mongoose from 'mongoose';

const mapsReportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    testAttemptId: {
      type: String,
      required: true,
      index: true
    },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestAssignment',
      required: true,
      index: true
    },
    rawScores: {
      type: Map,
      of: Number,
      default: {}
    },
    stenScores: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {}
    },
    profile: [
      {
        code: String,
        name: String,
        rawScore: Number,
        stenScore: Number,
        isNotConfigured: Boolean,
        highScoreDescription: String
      }
    ],
    analysis: {
      validityStatus: { type: String, default: 'VALID' },
      answeredCount: { type: Number, default: 147 },
      scoredAnsweredCount: { type: Number, default: 140 },
      unscoredAnsweredCount: { type: Number, default: 7 },
      summaryText: { type: String, default: '' },
      overallAnalysis: mongoose.Schema.Types.Mixed
    },
    normGroup: {
      type: String,
      default: 'combined'
    },
    language: {
      type: String,
      default: 'en'
    },
    approvalStatus: {
      type: String,
      enum: ['PENDING_DOCTOR_APPROVAL', 'APPROVED', 'REJECTED'],
      default: 'PENDING_DOCTOR_APPROVAL',
      index: true
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedByName: {
      type: String,
      trim: true
    },
    reviewedAt: {
      type: Date
    },
    reviewNote: {
      type: String,
      trim: true,
      maxlength: [1000, 'Review note cannot exceed 1000 characters']
    }
  },
  { timestamps: true }
);

mapsReportSchema.index({ createdAt: -1 });
mapsReportSchema.index({ assignmentId: 1, patientId: 1 });
mapsReportSchema.index({ patientId: 1, createdAt: -1 });

export const MapsReport = mongoose.model('MapsReport', mapsReportSchema, 'maps_reports');
