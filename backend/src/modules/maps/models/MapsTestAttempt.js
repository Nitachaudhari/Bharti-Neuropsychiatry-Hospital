import mongoose from 'mongoose';

const mapsTestAttemptSchema = new mongoose.Schema(
  {
    testAttemptId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    testId: {
      type: String,
      default: 'MAPS-ADULT-01'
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
    patientCode: String,
    patientName: String,
    age: Number,
    sex: String,
    testName: {
      type: String,
      default: 'MAPS Adult Personality Assessment'
    },
    answers: {
      type: Map,
      of: String,
      default: {}
    },
    submittedAt: Date,
    completedAt: Date,
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
      index: true
    },
    questionScores: {
      type: Array,
      default: []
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
    reportReference: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MapsReport'
    },
    normGroup: {
      type: String,
      enum: ['male', 'female', 'combined'],
      default: 'combined'
    },
    language: {
      type: String,
      default: 'en'
    },
    doctorNotes: {
      clinicalObservations: { type: String, default: '' },
      recommendations: { type: String, default: '' },
      reviewedAt: Date,
      reviewedBy: String
    }
  },
  {
    timestamps: true
  }
);

// Compound index for instant assignment and patient lookups
mapsTestAttemptSchema.index({ assignmentId: 1, patientId: 1 });
mapsTestAttemptSchema.index({ patientId: 1, status: 1 });

export const MapsTestAttempt = mongoose.model('MapsTestAttempt', mapsTestAttemptSchema, 'maps_test_attempts');
