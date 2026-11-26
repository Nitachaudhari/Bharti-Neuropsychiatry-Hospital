import mongoose from 'mongoose';

export const TEST_STATUSES = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ARCHIVED: 'ARCHIVED'
});

export const TEST_CATEGORIES = Object.freeze([
  'Cognitive Profiling',
  'Affective Health',
  'Executive Function',
  'Personality Psychometry',
  'Neuropsychological Battery',
  'Pediatric Behavioral',
  'General Psychological'
]);

const testSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Test name is required'],
      trim: true,
      maxlength: [120, 'Test name cannot exceed 120 characters']
    },
    code: {
      type: String,
      required: [true, 'Test code is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-Z0-9_-]{2,30}$/, 'Test code must be 2-30 alphanumeric characters, hyphens or underscores'],
      index: true
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [250, 'Short description cannot exceed 250 characters']
    },
    detailedDescription: {
      type: String,
      trim: true,
      maxlength: [2000, 'Detailed description cannot exceed 2000 characters']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: TEST_CATEGORIES,
        message: '{VALUE} is not a supported test category'
      },
      default: 'Cognitive Profiling',
      index: true
    },
    applicationUrl: {
      type: String,
      required: [true, 'Test application URL is required'],
      trim: true
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: [1500, 'Patient instructions cannot exceed 1500 characters']
    },
    estimatedDuration: {
      type: String,
      trim: true,
      default: '25-30 mins'
    },
    version: {
      type: String,
      trim: true,
      default: '1.0.0'
    },
    thumbnail: {
      type: String,
      trim: true
    },
    displayOrder: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: {
        values: Object.values(TEST_STATUSES),
        message: '{VALUE} is not an authorized test status'
      },
      default: TEST_STATUSES.ACTIVE,
      index: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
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

// Compound text index for search across name, code, shortDescription and detailedDescription
testSchema.index({
  name: 'text',
  code: 'text',
  shortDescription: 'text',
  detailedDescription: 'text'
});

export const Test = mongoose.model('Test', testSchema);
