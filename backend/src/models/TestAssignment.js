import mongoose from 'mongoose';

export const ASSIGNMENT_STATUSES = Object.freeze({
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  REVOKED: 'REVOKED',
  EXPIRED: 'EXPIRED'
});

const testAssignmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Patient ID reference is required'],
      index: true
    },
    testId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Test',
      required: [true, 'Test ID reference is required'],
      index: true
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned by user reference is required']
    },
    assignedAt: {
      type: Date,
      default: Date.now,
      index: true
    },
    expiresAt: {
      type: Date,
      index: true
    },
    status: {
      type: String,
      enum: {
        values: Object.values(ASSIGNMENT_STATUSES),
        message: '{VALUE} is not an authorized assignment status'
      },
      default: ASSIGNMENT_STATUSES.ASSIGNED,
      index: true
    },
    revokedAt: {
      type: Date
    },
    revokedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    launchedAt: {
      type: Date
    },
    completedAt: {
      type: Date
    },
    externalSessionId: {
      type: String,
      trim: true
    },
    scoringSummary: {
      type: mongoose.Schema.Types.Mixed
    },
    reportReference: {
      type: String,
      trim: true
    },
    staffNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Staff notes cannot exceed 1000 characters']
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
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Compound index to quickly look up active assignments and enforce query efficiency
testAssignmentSchema.index({ patientId: 1, testId: 1, status: 1 });
testAssignmentSchema.index({ patientId: 1, status: 1 });
testAssignmentSchema.index({ testId: 1, status: 1 });

export const TestAssignment = mongoose.model('TestAssignment', testAssignmentSchema);
