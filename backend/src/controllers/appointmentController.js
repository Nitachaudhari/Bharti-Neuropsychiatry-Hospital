import { Appointment, CONSULTATION_TYPES, APPOINTMENT_STATUSES } from '../models/Appointment.js';
import { User } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';

/**
 * Generate a clean human-readable appointment ID:
 * Format: BNH-APT-YYYYMMDD-XXXX
 */
function generateAppointmentId() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `BNH-APT-${yyyy}${mm}${dd}-${randomSuffix}`;
}

/**
 * Create a new appointment booking (Public / Authenticated)
 * POST /api/appointments
 */
export const createAppointment = async (req, res) => {
  try {
    const {
      patientName,
      phoneNumber,
      email,
      consultationType = CONSULTATION_TYPES.VIDEO_CONSULTATION,
      preferredDate,
      preferredTime,
      symptoms = '',
      serviceCategory = 'General Psychiatric Consultation',
      languagePreference = 'Marathi'
    } = req.body;

    if (!patientName || !patientName.trim()) {
      return sendError(res, 'Patient name is required.', 400, 'VALIDATION_ERROR');
    }

    if (!phoneNumber || !phoneNumber.trim()) {
      return sendError(res, 'Valid contact phone number is required.', 400, 'VALIDATION_ERROR');
    }

    if (!preferredDate) {
      return sendError(res, 'Preferred appointment date is required.', 400, 'VALIDATION_ERROR');
    }

    if (!preferredTime) {
      return sendError(res, 'Preferred consultation time slot is required.', 400, 'VALIDATION_ERROR');
    }

    if (!Object.values(CONSULTATION_TYPES).includes(consultationType)) {
      return sendError(
        res,
        `Invalid consultation type. Must be one of: ${Object.values(CONSULTATION_TYPES).join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }

    // Determine if requester is an authenticated patient
    let registeredPatient = null;
    if (req.user) {
      registeredPatient = req.user._id;
    } else if (phoneNumber) {
      // Check if phone matches an existing registered patient
      const cleanPhone = phoneNumber.replace(/[^0-9]/g, '').slice(-10);
      const existingUser = await User.findOne({ phoneNumber: cleanPhone });
      if (existingUser) {
        registeredPatient = existingUser._id;
      }
    }

    const appointmentId = generateAppointmentId();

    const appointment = await Appointment.create({
      appointmentId,
      patientName: patientName.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email ? email.trim().toLowerCase() : undefined,
      consultationType,
      preferredDate,
      preferredTime,
      symptoms: symptoms.trim(),
      serviceCategory,
      languagePreference,
      status: APPOINTMENT_STATUSES.PENDING,
      assignedDoctor: 'Dr. Parag Keshav Mahajan, M.D. (Psychiatry)',
      meetingLink: '',
      staffNotes: '',
      registeredPatient
    });

    logAuditEvent({
      actorId: req.user ? req.user._id : null,
      actorName: patientName.trim(),
      actorRole: req.user ? req.user.role : 'PUBLIC',
      action: 'APPOINTMENT_BOOKED',
      details: `New ${consultationType} booked: ${appointmentId} for ${patientName.trim()} on ${preferredDate} at ${preferredTime}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(
      res,
      'Your consultation appointment has been scheduled successfully. Hospital staff will confirm your slot shortly.',
      appointment,
      201
    );
  } catch (error) {
    console.error('Error creating appointment:', error);
    return sendError(res, error.message || 'Failed to book appointment', 500, 'APPOINTMENT_CREATE_ERROR');
  }
};

/**
 * List all appointments with filtering and search (Staff & Main Admin)
 * GET /api/appointments
 */
export const listAppointments = async (req, res) => {
  try {
    const {
      status,
      consultationType,
      date,
      search,
      page = 1,
      limit = 50
    } = req.query;

    const query = {};

    if (status && Object.values(APPOINTMENT_STATUSES).includes(status)) {
      query.status = status;
    }

    if (consultationType && Object.values(CONSULTATION_TYPES).includes(consultationType)) {
      query.consultationType = consultationType;
    }

    if (date) {
      query.preferredDate = date;
    }

    if (search && search.trim()) {
      const term = search.trim();
      query.$or = [
        { appointmentId: { $regex: term, $options: 'i' } },
        { patientName: { $regex: term, $options: 'i' } },
        { phoneNumber: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } }
      ];
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    const totalCount = await Appointment.countDocuments(query);

    const appointments = await Appointment.find(query)
      .populate('registeredPatient', 'fullName patientId email phoneNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    return sendSuccess(res, 'Appointments retrieved successfully', {
      appointments,
      pagination: {
        total: totalCount,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(totalCount / parseInt(limit, 10))
      }
    });
  } catch (error) {
    console.error('Error listing appointments:', error);
    return sendError(res, 'Failed to retrieve appointments', 500, 'APPOINTMENT_LIST_ERROR');
  }
};

/**
 * Get appointments for logged in patient
 * GET /api/appointments/my
 */
export const getMyPatientAppointments = async (req, res) => {
  try {
    const userId = req.user._id;
    const userPhone = req.user.phoneNumber;

    const query = {
      $or: [
        { registeredPatient: userId }
      ]
    };

    if (userPhone) {
      query.$or.push({ phoneNumber: userPhone });
    }

    const appointments = await Appointment.find(query).sort({ createdAt: -1 });

    return sendSuccess(res, 'Patient appointments retrieved successfully', appointments);
  } catch (error) {
    console.error('Error retrieving patient appointments:', error);
    return sendError(res, 'Failed to retrieve your appointments', 500, 'PATIENT_APPOINTMENTS_ERROR');
  }
};

/**
 * Get single appointment by ID
 * GET /api/appointments/:id
 */
export const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { appointmentId: id }
      ]
    }).populate('registeredPatient', 'fullName patientId email phoneNumber');

    if (!appointment) {
      return sendError(res, 'Appointment record not found', 404, 'NOT_FOUND');
    }

    // Role check: if patient, must own the appointment
    if (req.user.role === 'PATIENT') {
      const isOwner =
        (appointment.registeredPatient &&
          appointment.registeredPatient._id.toString() === req.user._id.toString()) ||
        appointment.phoneNumber === req.user.phoneNumber;

      if (!isOwner) {
        return sendError(res, 'Access denied to this appointment', 403, 'FORBIDDEN');
      }
    }

    return sendSuccess(res, 'Appointment retrieved successfully', appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return sendError(res, 'Failed to fetch appointment record', 500, 'APPOINTMENT_FETCH_ERROR');
  }
};

/**
 * Update appointment status, meeting link or notes (Staff & Main Admin)
 * PATCH /api/appointments/:id
 */
export const updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      status,
      meetingLink,
      staffNotes,
      preferredDate,
      preferredTime,
      assignedDoctor
    } = req.body;

    const appointment = await Appointment.findOne({
      $or: [
        { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null },
        { appointmentId: id }
      ]
    });

    if (!appointment) {
      return sendError(res, 'Appointment record not found', 404, 'NOT_FOUND');
    }

    if (status) {
      if (!Object.values(APPOINTMENT_STATUSES).includes(status)) {
        return sendError(res, 'Invalid appointment status value', 400, 'VALIDATION_ERROR');
      }
      appointment.status = status;
    }

    if (meetingLink !== undefined) {
      appointment.meetingLink = meetingLink.trim();
    }

    if (staffNotes !== undefined) {
      appointment.staffNotes = staffNotes.trim();
    }

    if (preferredDate) {
      appointment.preferredDate = preferredDate;
    }

    if (preferredTime) {
      appointment.preferredTime = preferredTime;
    }

    if (assignedDoctor) {
      appointment.assignedDoctor = assignedDoctor.trim();
    }

    await appointment.save();

    logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: 'APPOINTMENT_UPDATED',
      details: `Appointment ${appointment.appointmentId} updated: Status=${appointment.status}, Doctor=${appointment.assignedDoctor}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, 'Appointment updated successfully', appointment);
  } catch (error) {
    console.error('Error updating appointment:', error);
    return sendError(res, 'Failed to update appointment', 500, 'APPOINTMENT_UPDATE_ERROR');
  }
};
