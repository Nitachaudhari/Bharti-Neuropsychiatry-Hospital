import mongoose from 'mongoose';

export const CONSULTATION_TYPES = Object.freeze({
  VIDEO_CONSULTATION: 'VIDEO_CONSULTATION',
  IN_PERSON: 'IN_PERSON'
});

export const APPOINTMENT_STATUSES = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
});

const appointmentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      trim: true,
      index: true
    },
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters']
    },
    phoneNumber: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
      match: [/^[0-9+ -]{10,15}$/, 'Please provide a valid phone number']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    consultationType: {
      type: String,
      enum: Object.values(CONSULTATION_TYPES),
      default: CONSULTATION_TYPES.VIDEO_CONSULTATION,
      required: true,
      index: true
    },
    preferredDate: {
      type: String,
      required: [true, 'Preferred appointment date is required']
    },
    preferredTime: {
      type: String,
      required: [true, 'Preferred time slot is required']
    },
    symptoms: {
      type: String,
      trim: true,
      maxlength: [2000, 'Symptoms / Reason cannot exceed 2000 characters'],
      default: ''
    },
    serviceCategory: {
      type: String,
      trim: true,
      default: 'General Psychiatric Consultation'
    },
    languagePreference: {
      type: String,
      enum: ['Marathi', 'Hindi', 'English'],
      default: 'Marathi'
    },
    status: {
      type: String,
      enum: Object.values(APPOINTMENT_STATUSES),
      default: APPOINTMENT_STATUSES.PENDING,
      index: true
    },
    assignedDoctor: {
      type: String,
      default: 'Dr. Parag Keshav Mahajan, M.D. (Psychiatry)'
    },
    meetingLink: {
      type: String,
      trim: true,
      default: ''
    },
    staffNotes: {
      type: String,
      trim: true,
      default: ''
    },
    registeredPatient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for staff queries
appointmentSchema.index({ consultationType: 1, status: 1, preferredDate: 1 });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
