import mongoose from 'mongoose';

const kieiAssessmentReportSchema = new mongoose.Schema(
  {
    reportId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    testSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'KieiTestSession',
      required: true,
      index: true
    },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestAssignment',
      required: true,
      index: true
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    psychologistName: {
      type: String,
      default: 'Dr. Parag Mahajan'
    },
    language: {
      type: String,
      enum: ['en', 'hi', 'mr'],
      default: 'en'
    },
    rawScore: Number,
    cScaleScore: Number,
    classification: String,
    interpretationText: String,
    clinicalGuidance: mongoose.Schema.Types.Mixed,
    blockScores: {
      A: Number,
      B: Number,
      C: Number,
      D: Number,
      E: Number
    },
    zScore: Number,
    observations: {
      type: String,
      default: ''
    },
    pdfGenerated: {
      type: Boolean,
      default: false
    },
    generatedAt: {
      type: Date,
      default: Date.now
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
  {
    timestamps: true
  }
);

kieiAssessmentReportSchema.index({ createdAt: -1 });
kieiAssessmentReportSchema.index({ assignmentId: 1, patient: 1 });
kieiAssessmentReportSchema.index({ patient: 1, createdAt: -1 });

export const KieiAssessmentReport = mongoose.model('KieiAssessmentReport', kieiAssessmentReportSchema, 'kiei_assessment_reports');
