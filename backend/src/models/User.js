import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = Object.freeze({
  MAIN_ADMIN: 'MAIN_ADMIN',
  STAFF: 'STAFF',
  PATIENT: 'PATIENT'
});

export const ACCOUNT_STATUSES = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  LOCKED: 'LOCKED'
});

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [120, 'Name cannot exceed 120 characters']
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [50, 'Username cannot exceed 50 characters']
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  patientId: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true,
    trim: true
  },
  staffId: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian phone number']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required']
  },
  portalPassword: {
    type: String,
    trim: true
  },
  role: {
    type: String,
    required: [true, 'User role is required'],
    enum: {
      values: Object.values(USER_ROLES),
      message: '{VALUE} is not an authorized hospital role'
    },
    default: USER_ROLES.PATIENT
  },
  status: {
    type: String,
    required: [true, 'Account status is required'],
    enum: {
      values: Object.values(ACCOUNT_STATUSES),
      message: '{VALUE} is not a valid account status'
    },
    default: ACCOUNT_STATUSES.ACTIVE
  },
  passwordChangeRequired: {
    type: Boolean,
    default: false
  },
  dob: {
    type: String,
    trim: true
  },
  age: {
    type: Number,
    min: [0, 'Age cannot be negative'],
    max: [130, 'Please enter a valid age']
  },
  gender: {
    type: String,
    enum: {
      values: ['Male', 'Female', 'Other', 'Prefer not to say'],
      message: '{VALUE} is not an authorized gender option'
    },
    default: 'Prefer not to say'
  },
  address: {
    type: String,
    trim: true,
    maxlength: [300, 'Address cannot exceed 300 characters']
  },
  city: {
    type: String,
    trim: true,
    maxlength: [100, 'City cannot exceed 100 characters']
  },
  emergencyContactName: {
    type: String,
    trim: true,
    maxlength: [120, 'Emergency contact name cannot exceed 120 characters']
  },
  emergencyContactPhone: {
    type: String,
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid 10-digit Indian phone number']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Administrative notes cannot exceed 500 characters']
  },
  department: {
    type: String,
    trim: true
  },
  designation: {
    type: String,
    trim: true
  },
  permissions: {
    type: [String],
    default: []
  },
  lastLoginAt: {
    type: Date
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    }
  }
});

// Pre-save password hashing hook
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();
  // Prevent double-hashing if password is already a bcrypt hash
  if (typeof this.passwordHash === 'string' && (/^\$2[abxy]\$\d{2}\$/.test(this.passwordHash))) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(12);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = mongoose.model('User', userSchema);
