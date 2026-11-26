import mongoose from 'mongoose';

const launchTicketSchema = new mongoose.Schema(
  {
    ticketHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    jti: {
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
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: true
    },
    testCode: {
      type: String,
      required: true,
      trim: true
    },
    patientData: {
      patientId: { type: String, required: true },
      patientCode: { type: String },
      fullName: { type: String, required: true },
      age: { type: Number },
      gender: { type: String }
    },
    signedToken: {
      type: String,
      required: true
    },
    expiresAt: {
      type: Date,
      required: true
    },
    used: {
      type: Boolean,
      default: false,
      index: true
    },
    usedAt: {
      type: Date
    },
    usedBySource: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Auto-expire documents 1 hour after expiresAt
launchTicketSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

export const LaunchTicket = mongoose.model('LaunchTicket', launchTicketSchema);
