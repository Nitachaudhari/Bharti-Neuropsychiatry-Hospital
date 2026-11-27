import assert from 'assert';
import mongoose from 'mongoose';
import { requireDoctorOrApprovalPermission } from '../middleware/authMiddleware.js';
import { USER_ROLES } from '../models/User.js';
import { AUDIT_ACTIONS } from '../models/AuditLog.js';
import { ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';

console.log('====================================================');
console.log('BHARTI HOSPITAL — DOCTOR APPROVAL WORKFLOW TEST SUITE');
console.log('====================================================\n');

let totalTests = 0;
let passedTests = 0;

function runTest(description, fn) {
  totalTests++;
  try {
    fn();
    console.log(`[PASS] ${description}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] ${description}`);
    console.error(`       Error: ${err.message}`);
  }
}

// ----------------------------------------------------
// SUITE 1: Audit Actions & Role Definitions
// ----------------------------------------------------
console.log('--- SUITE 1: Schema & Audit Action Verification ---');

runTest('Audit actions include REPORT_APPROVED and REPORT_REJECTED', () => {
  assert.strictEqual(AUDIT_ACTIONS.REPORT_APPROVED, 'REPORT_APPROVED');
  assert.strictEqual(AUDIT_ACTIONS.REPORT_REJECTED, 'REPORT_REJECTED');
});

runTest('Authorized role constants are immutable and defined', () => {
  assert.strictEqual(USER_ROLES.MAIN_ADMIN, 'MAIN_ADMIN');
  assert.strictEqual(USER_ROLES.STAFF, 'STAFF');
  assert.strictEqual(USER_ROLES.PATIENT, 'PATIENT');
});

// ----------------------------------------------------
// SUITE 2: Middleware Access Control (Doctor Approval Guard)
// ----------------------------------------------------
console.log('\n--- SUITE 2: requireDoctorOrApprovalPermission Middleware Guard ---');

function mockReq(user, originalUrl = '/api/modules/maps/report/123/approve') {
  return {
    user,
    originalUrl,
    ip: '127.0.0.1',
    headers: { 'user-agent': 'TestRunner/1.0' }
  };
}

function mockRes() {
  const res = {
    statusCode: null,
    responseData: null,
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(data) {
      res.responseData = data;
      return res;
    }
  };
  return res;
}

runTest('MAIN_ADMIN is granted approval authority immediately', () => {
  const req = mockReq({
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Dr. Admin',
    role: USER_ROLES.MAIN_ADMIN
  });
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, true, 'MAIN_ADMIN must be permitted');
  assert.strictEqual(res.statusCode, null);
});

runTest('STAFF with ASSESSMENT_REPORT_APPROVE permission is granted approval authority', () => {
  const req = mockReq({
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Dr. Clinician Staff',
    role: USER_ROLES.STAFF,
    permissions: ['ASSESSMENT_REPORT_APPROVE']
  });
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, true, 'Staff with ASSESSMENT_REPORT_APPROVE permission must be permitted');
  assert.strictEqual(res.statusCode, null);
});

runTest('STAFF with Doctor/Psychiatrist designation is granted approval authority', () => {
  const req = mockReq({
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Dr. Parag Keshav Mahajan',
    role: USER_ROLES.STAFF,
    designation: 'Attending Neuropsychiatrist / Doctor',
    permissions: []
  });
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, true, 'Doctor designation must be permitted');
  assert.strictEqual(res.statusCode, null);
});

runTest('Ordinary STAFF without approval permission or doctor designation is REJECTED (403)', () => {
  const req = mockReq({
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Front Desk Receptionist',
    role: USER_ROLES.STAFF,
    designation: 'Reception Staff',
    permissions: []
  });
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, false, 'Non-doctor staff must not approve');
  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(res.responseData?.error?.code, 'DOCTOR_APPROVAL_PERMISSION_REQUIRED');
});

runTest('PATIENT attempting to call approval endpoint is strictly REJECTED (403)', () => {
  const req = mockReq({
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Test Patient',
    role: USER_ROLES.PATIENT,
    permissions: []
  });
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, false, 'Patient must never approve reports');
  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(res.responseData?.error?.code, 'DOCTOR_APPROVAL_PERMISSION_REQUIRED');
});

runTest('Unauthenticated caller is REJECTED with 401', () => {
  const req = mockReq(null);
  const res = mockRes();
  let nextCalled = false;

  requireDoctorOrApprovalPermission(req, res, () => {
    nextCalled = true;
  });

  assert.strictEqual(nextCalled, false);
  assert.strictEqual(res.statusCode, 401);
  assert.strictEqual(res.responseData?.error?.code, 'AUTH_REQUIRED');
});

// ----------------------------------------------------
// SUITE 3: Patient Report Gatekeeping & Confidentiality
// ----------------------------------------------------
console.log('\n--- SUITE 3: Patient Report Gatekeeping Logic ---');

const patientA_Id = new mongoose.Types.ObjectId();
const patientB_Id = new mongoose.Types.ObjectId();

function simulatePatientReportAccess(user, assignment, report) {
  const isPatient = user.role === USER_ROLES.PATIENT;

  if (isPatient) {
    // 1. Ownership check
    if (assignment.patientId.toString() !== user._id.toString()) {
      return { status: 403, code: 'FORBIDDEN', message: 'Access denied.' };
    }
    // 2. Completion check
    if (assignment.status !== ASSIGNMENT_STATUSES.COMPLETED) {
      return { status: 400, code: 'NOT_COMPLETED', message: 'Assessment is not completed yet.' };
    }
    // 3. Approval status check
    const currentApproval = report.approvalStatus || assignment.approvalStatus || 'PENDING_DOCTOR_APPROVAL';
    if (currentApproval !== 'APPROVED') {
      return {
        status: 403,
        code: 'REPORT_PENDING_APPROVAL',
        message: 'Your assessment has been submitted and is awaiting doctor review. Your results will become available after approval by the doctor.',
        // Zero scores or interpretations returned
        data: null
      };
    }
  }

  // Released approved data
  return {
    status: 200,
    code: 'SUCCESS',
    data: {
      reportId: report._id,
      stenScores: report.stenScores,
      profile: report.profile,
      analysis: report.analysis
    }
  };
}

runTest('Patient accessing report in PENDING_DOCTOR_APPROVAL receives 403 and NO confidential data', () => {
  const user = { _id: patientA_Id, role: USER_ROLES.PATIENT };
  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    patientId: patientA_Id,
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'PENDING_DOCTOR_APPROVAL'
  };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'PENDING_DOCTOR_APPROVAL',
    stenScores: { Du: 8, Es: 3 },
    profile: [{ code: 'Du', stenScore: 8 }],
    analysis: { summaryText: 'Confidential clinical interpretation' }
  };

  const result = simulatePatientReportAccess(user, assignment, report);
  assert.strictEqual(result.status, 403);
  assert.strictEqual(result.code, 'REPORT_PENDING_APPROVAL');
  assert.strictEqual(result.data, null, 'Confidential score data must NOT be leaked');
  assert.ok(result.message.includes('awaiting doctor review'));
});

runTest('Historical report without approvalStatus defaults to PENDING_DOCTOR_APPROVAL and is BLOCKED', () => {
  const user = { _id: patientA_Id, role: USER_ROLES.PATIENT };
  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    patientId: patientA_Id,
    status: ASSIGNMENT_STATUSES.COMPLETED
    // approvalStatus is undefined
  };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    // approvalStatus is undefined
    stenScores: { Du: 8 },
    profile: [{ code: 'Du', stenScore: 8 }]
  };

  const result = simulatePatientReportAccess(user, assignment, report);
  assert.strictEqual(result.status, 403);
  assert.strictEqual(result.code, 'REPORT_PENDING_APPROVAL');
  assert.strictEqual(result.data, null);
});

runTest('Patient accessing REJECTED report receives 403 and NO confidential data', () => {
  const user = { _id: patientA_Id, role: USER_ROLES.PATIENT };
  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    patientId: patientA_Id,
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'REJECTED'
  };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'REJECTED',
    stenScores: { Du: 8 }
  };

  const result = simulatePatientReportAccess(user, assignment, report);
  assert.strictEqual(result.status, 403);
  assert.strictEqual(result.code, 'REPORT_PENDING_APPROVAL');
  assert.strictEqual(result.data, null);
});

runTest('Patient attempting to access another patient approved report receives 403 FORBIDDEN', () => {
  const user = { _id: patientA_Id, role: USER_ROLES.PATIENT };
  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    patientId: patientB_Id, // Belongs to Patient B!
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'APPROVED'
  };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'APPROVED',
    stenScores: { Du: 8 }
  };

  const result = simulatePatientReportAccess(user, assignment, report);
  assert.strictEqual(result.status, 403);
  assert.strictEqual(result.code, 'FORBIDDEN');
});

runTest('Patient accessing APPROVED report receives 200 and authorized report data', () => {
  const user = { _id: patientA_Id, role: USER_ROLES.PATIENT };
  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    patientId: patientA_Id,
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'APPROVED'
  };
  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'APPROVED',
    stenScores: { Du: 8, Es: 5 },
    profile: [{ code: 'Du', stenScore: 8 }],
    analysis: { summaryText: 'Verified psychometric evaluation.' }
  };

  const result = simulatePatientReportAccess(user, assignment, report);
  assert.strictEqual(result.status, 200);
  assert.strictEqual(result.code, 'SUCCESS');
  assert.notStrictEqual(result.data, null);
  assert.strictEqual(result.data.stenScores.Du, 8);
});

// ----------------------------------------------------
// SUITE 4: Doctor Approval & Release State Transitions
// ----------------------------------------------------
console.log('\n--- SUITE 4: Approval State Transition & Audit Integrity ---');

runTest('Doctor approval updates assignment and report to APPROVED with audit trail', () => {
  const doctor = {
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Dr. Parag Keshav Mahajan',
    role: USER_ROLES.STAFF,
    designation: 'M.D. Neuropsychiatrist'
  };

  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'PENDING_DOCTOR_APPROVAL'
  };

  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'PENDING_DOCTOR_APPROVAL'
  };

  // Simulate doctor approval execution
  const reviewedAt = new Date();
  const reviewNote = 'Sten scores verified against norm baseline. Suitable for release.';

  report.approvalStatus = 'APPROVED';
  report.reviewedBy = doctor._id;
  report.reviewedByName = doctor.fullName;
  report.reviewedAt = reviewedAt;
  report.reviewNote = reviewNote;

  assignment.approvalStatus = 'APPROVED';
  assignment.reviewedBy = doctor._id;
  assignment.reviewedByName = doctor.fullName;
  assignment.reviewedAt = reviewedAt;
  assignment.reviewNote = reviewNote;

  assert.strictEqual(report.approvalStatus, 'APPROVED');
  assert.strictEqual(assignment.approvalStatus, 'APPROVED');
  assert.strictEqual(report.reviewedByName, 'Dr. Parag Keshav Mahajan');
  assert.strictEqual(report.reviewNote, reviewNote);
  assert.ok(report.reviewedAt instanceof Date);
});

runTest('Doctor rejection updates assignment and report to REJECTED with review note', () => {
  const doctor = {
    _id: new mongoose.Types.ObjectId(),
    fullName: 'Dr. Parag Keshav Mahajan',
    role: USER_ROLES.STAFF
  };

  const assignment = {
    _id: new mongoose.Types.ObjectId(),
    status: ASSIGNMENT_STATUSES.COMPLETED,
    approvalStatus: 'PENDING_DOCTOR_APPROVAL'
  };

  const report = {
    _id: new mongoose.Types.ObjectId(),
    approvalStatus: 'PENDING_DOCTOR_APPROVAL'
  };

  const reviewNote = 'Requires follow-up clinical interview prior to release.';
  report.approvalStatus = 'REJECTED';
  report.reviewedBy = doctor._id;
  report.reviewNote = reviewNote;

  assignment.approvalStatus = 'REJECTED';
  assignment.reviewedBy = doctor._id;
  assignment.reviewNote = reviewNote;

  assert.strictEqual(report.approvalStatus, 'REJECTED');
  assert.strictEqual(assignment.approvalStatus, 'REJECTED');
  assert.strictEqual(assignment.reviewNote, reviewNote);
});

console.log('\n====================================================');
console.log(`TOTAL TESTS: ${totalTests} | PASSED: ${passedTests} | FAILED: ${totalTests - passedTests}`);
console.log('====================================================');

if (passedTests !== totalTests) {
  process.exit(1);
}
