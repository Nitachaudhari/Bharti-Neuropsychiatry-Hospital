import mongoose from 'mongoose';

const processedCallbackSchema = new mongoose.Schema(
  {
    idempotencyKey: {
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
      required: true
    },
    testCode: {
      type: String,
      required: true,
      trim: true
    },
    sourceApp: {
      type: String,
      required: true,
      enum: ['MAPS', 'KIEI'],
      index: true
    },
    externalSessionId: {
      type: String,
      trim: true
    },
    processedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export const ProcessedCallback = mongoose.model('ProcessedCallback', processedCallbackSchema);
