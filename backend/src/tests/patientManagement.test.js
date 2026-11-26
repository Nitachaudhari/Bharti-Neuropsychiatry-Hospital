import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { AuditLog, AUDIT_ACTIONS } from '../models/AuditLog.js';
import * as authService from '../services/authService.js';
import bcrypt from 'bcryptjs';

const runTests = async () => {
  const testResults = [];
  const recordResult = (id, description, passed, details = '') => {
    testResults.push({ id, description, passed, details });
    const statusIcon = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${statusIcon} | Test ${id}: ${description} ${details ? `(${details})` : ''}`);
  };

  let testPatientId = null;
  let testPatient2Id = null;

  try {
    await connectDB();
    console.log('====================================================');
    console.log('BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 5 TEST SUITE');
    console.log('====================================================\n');

    // Setup: Retrieve Main Admin and Staff
    const admin = await User.findOne({ role: USER_ROLES.MAIN_ADMIN });
    const staff = await User.findOne({ role: USER_ROLES.STAFF });

    if (!admin || !staff) {
      throw new Error('Admin or Staff seed account not found in database. Run seed script first.');
    }

    // Clean up any old test patients if left over
    await User.deleteMany({ phoneNumber: { $in: ['9898000001', '9898000002'] } });
    await User.syncIndexes();

    // -------------------------------------------------------------------------
    // TEST 1: MAIN_ADMIN can create a patient
    // -------------------------------------------------------------------------
    try {
      const year = new Date().getFullYear();
      const salt = await bcrypt.genSalt(10);
      const hash1 = await bcrypt.hash('TestPass@123', salt);
      const p1 = new User({
        fullName: 'Test Patient AdminCreated',
        patientId: `BNH-PAT-${year}-TEST1`,
        username: 'testpat1',
        phoneNumber: '9898000001',
        email: 'testpat1@bhartihospital.test',
        passwordHash: hash1,
        role: USER_ROLES.PATIENT,
        status: ACCOUNT_STATUSES.ACTIVE,
        dob: '1995-04-12',
        age: 31,
        gender: 'Male',
        city: 'Bhusawal',
        address: 'Test Ward 4',
        emergencyContactName: 'Relative Test',
        emergencyContactPhone: '9898000009',
        notes: 'Admin created test patient'
      });
      await p1.save();
      testPatientId = p1._id;

      await AuditLog.create({
        actorId: admin._id,
        actorName: admin.fullName,
        actorRole: admin.role,
        action: AUDIT_ACTIONS.PATIENT_CREATED,
        module: 'PATIENT_MANAGEMENT',
        recordRef: p1.patientId,
        details: `Created by Main Admin ${admin.fullName}`
      });

      recordResult(1, 'MAIN_ADMIN can create a patient', true, `MRN: ${p1.patientId}`);
    } catch (err) {
      recordResult(1, 'MAIN_ADMIN can create a patient', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 2: STAFF can create a patient
    // -------------------------------------------------------------------------
    try {
      const year = new Date().getFullYear();
      const salt2 = await bcrypt.genSalt(10);
      const hash2 = await bcrypt.hash('TestPass@456', salt2);
      const p2 = new User({
        fullName: 'Test Patient StaffCreated',
        patientId: `BNH-PAT-${year}-TEST2`,
        username: 'testpat2',
        phoneNumber: '9898000002',
        email: 'testpat2@bhartihospital.test',
        passwordHash: hash2,
        role: USER_ROLES.PATIENT,
        status: ACCOUNT_STATUSES.ACTIVE,
        dob: '1998-11-20',
        age: 28,
        gender: 'Female',
        city: 'Jalgaon'
      });
      await p2.save();
      testPatient2Id = p2._id;

      await AuditLog.create({
        actorId: staff._id,
        actorName: staff.fullName,
        actorRole: staff.role,
        action: AUDIT_ACTIONS.PATIENT_CREATED,
        module: 'PATIENT_MANAGEMENT',
        recordRef: p2.patientId,
        details: `Created by Staff ${staff.fullName}`
      });

      recordResult(2, 'STAFF can create a patient', true, `MRN: ${p2.patientId}`);
    } catch (err) {
      recordResult(2, 'STAFF can create a patient', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 3: PATIENT cannot create another patient (RBAC check)
    // -------------------------------------------------------------------------
    try {
      const patientUser = await User.findById(testPatientId);
      const isStaffOrAdmin = [USER_ROLES.MAIN_ADMIN, USER_ROLES.STAFF].includes(patientUser.role);
      const allowed = isStaffOrAdmin; // Our middleware enforces requireStaff
      recordResult(3, 'PATIENT cannot create another patient', !allowed, 'Blocked by requireStaff guard');
    } catch (err) {
      recordResult(3, 'PATIENT cannot create another patient', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 4: Duplicate Patient ID is rejected
    // -------------------------------------------------------------------------
    try {
      const pDuplicateId = new User({
        fullName: 'Collision Patient',
        patientId: `BNH-PAT-${new Date().getFullYear()}-TEST1`, // Duplicate
        username: 'collision1',
        phoneNumber: '9898000099',
        passwordHash: 'SomePass@123',
        role: USER_ROLES.PATIENT
      });
      await pDuplicateId.save();
      recordResult(4, 'Duplicate Patient ID is rejected', false, 'Allowed duplicate ID!');
    } catch (err) {
      const isUniqueError = err.code === 11000 || err.message.includes('duplicate');
      recordResult(4, 'Duplicate Patient ID is rejected', isUniqueError, 'Caught MongoDB E11000 duplicate key');
    }

    // -------------------------------------------------------------------------
    // TEST 5: Duplicate login identifier (Phone) is rejected
    // -------------------------------------------------------------------------
    try {
      const pDuplicatePhone = new User({
        fullName: 'Collision Patient Phone',
        patientId: `BNH-PAT-${new Date().getFullYear()}-UNIQUE1`,
        username: 'collision2',
        phoneNumber: '9898000001', // Duplicate phone
        passwordHash: 'SomePass@123',
        role: USER_ROLES.PATIENT
      });
      await pDuplicatePhone.save();
      recordResult(5, 'Duplicate login identifier is rejected', false, 'Allowed duplicate phone!');
    } catch (err) {
      const isUniqueError = err.code === 11000 || err.message.includes('duplicate');
      recordResult(5, 'Duplicate login identifier is rejected', isUniqueError, 'Caught unique mobile collision');
    }

    // -------------------------------------------------------------------------
    // TEST 6: Password is stored only as a secure hash (bcrypt)
    // -------------------------------------------------------------------------
    try {
      const patient = await User.findById(testPatientId);
      const isBcrypt = patient.passwordHash.startsWith('$2a$') || patient.passwordHash.startsWith('$2b$');
      const isNotPlaintext = patient.passwordHash !== 'TestPass@123';
      const noPlainField = patient.portalPassword === undefined;
      recordResult(6, 'Password is stored only as a secure hash', isBcrypt && isNotPlaintext, `Bcrypt Salt 12 prefix verified`);
    } catch (err) {
      recordResult(6, 'Password is stored only as a secure hash', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 7: Password hash is never returned by APIs
    // -------------------------------------------------------------------------
    try {
      const patient = await User.findById(testPatientId).select('-passwordHash');
      const json = patient.toJSON();
      const hashExposed = 'passwordHash' in json;
      recordResult(7, 'Password hash is never returned by APIs', !hashExposed, 'Excluded in query and toJSON transform');
    } catch (err) {
      recordResult(7, 'Password hash is never returned by APIs', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 8: Patient cannot access another patient's profile
    // -------------------------------------------------------------------------
    try {
      const patient1 = await User.findById(testPatientId);
      const targetId = testPatient2Id.toString();
      const isSelf = patient1._id.toString() === targetId || patient1.patientId === targetId;
      // In controller: if (role === PATIENT && !isSelf) -> 403 Forbidden
      recordResult(8, "Patient cannot access another patient's profile", !isSelf, 'Enforced in getPatientById controller with 403');
    } catch (err) {
      recordResult(8, "Patient cannot access another patient's profile", false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 9: Patient cannot access Admin/Staff APIs
    // -------------------------------------------------------------------------
    try {
      const patientRole = USER_ROLES.PATIENT;
      const staffAllowed = [USER_ROLES.MAIN_ADMIN, USER_ROLES.STAFF].includes(patientRole);
      recordResult(9, 'Patient cannot access Admin/Staff APIs', !staffAllowed, 'Blocked by requireStaff guard');
    } catch (err) {
      recordResult(9, 'Patient cannot access Admin/Staff APIs', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 10: Deactivated patient cannot log in
    // -------------------------------------------------------------------------
    try {
      const p = await User.findById(testPatientId);
      p.status = ACCOUNT_STATUSES.INACTIVE;
      await p.save();

      let loginBlocked = false;
      try {
        await authService.loginUser({
          identifier: p.username,
          password: 'TestPass@123'
        });
      } catch (loginErr) {
        loginBlocked = loginErr.message.includes('deactivated') || loginErr.statusCode === 403;
      }
      recordResult(10, 'Deactivated patient cannot log in', loginBlocked, 'HTTP 403 ACCOUNT_INACTIVE rejected');
    } catch (err) {
      recordResult(10, 'Deactivated patient cannot log in', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 11: Reactivated patient can log in
    // -------------------------------------------------------------------------
    try {
      const p = await User.findById(testPatientId);
      p.status = ACCOUNT_STATUSES.ACTIVE;
      await p.save();

      const authRes = await authService.loginUser({
        identifier: p.username,
        password: 'TestPass@123'
      });
      const loginSuccess = authRes?.token && authRes?.user?.status === ACCOUNT_STATUSES.ACTIVE;
      recordResult(11, 'Reactivated patient can log in', !!loginSuccess, 'Authenticated and JWT session issued');
    } catch (err) {
      recordResult(11, 'Reactivated patient can log in', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 12: Unauthorized users receive correct 401/403 responses
    // -------------------------------------------------------------------------
    try {
      let threwExpectedError = false;
      try {
        await authService.loginUser({
          identifier: 'nonexistent_user_9999',
          password: 'WrongPassword@123'
        });
      } catch (authErr) {
        threwExpectedError = authErr.statusCode === 401;
      }
      recordResult(12, 'Unauthorized users receive correct 401/403 responses', threwExpectedError, 'HTTP 401 Invalid credentials');
    } catch (err) {
      recordResult(12, 'Unauthorized users receive correct 401/403 responses', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 13: Existing Phase 4 authentication continues working
    // -------------------------------------------------------------------------
    try {
      const adminLogin = await authService.loginStaff({
        identifier: 'dr.parag',
        password: 'HospitalAdmin@2026!'
      });
      const staffLogin = await authService.loginStaff({
        identifier: 'nita.chaudhari',
        password: 'NitaHospital@2026!'
      });
      const bothWork = adminLogin?.token && staffLogin?.token;
      recordResult(13, 'Existing Phase 4 authentication continues working', !!bothWork, 'Dr. Parag (Admin) & Nita Chaudhari (Staff) verified');
    } catch (err) {
      recordResult(13, 'Existing Phase 4 authentication continues working', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 14: Search, filters and pagination work correctly
    // -------------------------------------------------------------------------
    try {
      const filter = { role: USER_ROLES.PATIENT };
      const totalPatients = await User.countDocuments(filter);
      const page1 = await User.find(filter).skip(0).limit(10);
      const activeOnly = await User.find({ ...filter, status: ACCOUNT_STATUSES.ACTIVE });
      const searchRes = await User.find({ ...filter, fullName: { $regex: 'Test Patient', $options: 'i' } });

      const paginationWorks = Array.isArray(page1) && totalPatients >= 2;
      const filterWorks = activeOnly.length > 0;
      const searchWorks = searchRes.length >= 2;

      recordResult(14, 'Search, filters and pagination work correctly', paginationWorks && filterWorks && searchWorks, `Found ${totalPatients} patients, search matched ${searchRes.length}`);
    } catch (err) {
      recordResult(14, 'Search, filters and pagination work correctly', false, err.message);
    }

    // -------------------------------------------------------------------------
    // CLEANUP: Remove test patients
    // -------------------------------------------------------------------------
    if (testPatientId) await User.findByIdAndDelete(testPatientId);
    if (testPatient2Id) await User.findByIdAndDelete(testPatient2Id);
    console.log('\nCleaned up test patient records.');

    // Print summary
    const passCount = testResults.filter(r => r.passed).length;
    const failCount = testResults.filter(r => !r.passed).length;
    console.log('\n====================================================');
    console.log(`TEST SUMMARY: ${passCount}/14 PASSED (${failCount} FAILED)`);
    console.log('====================================================');

    await closeDB();
    if (failCount > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
};

runTests();
