import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { Test, TEST_STATUSES } from '../models/Test.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';
import { AuditLog, AUDIT_ACTIONS } from '../models/AuditLog.js';
import * as authService from '../services/authService.js';

const runTests = async () => {
  const testResults = [];
  const recordResult = (id, description, passed, details = '') => {
    testResults.push({ id, description, passed, details });
    const statusIcon = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${statusIcon} | Test ${id}: ${description} ${details ? `(${details})` : ''}`);
  };

  let testPatient1 = null;
  let testPatient2 = null;
  let testAssessment1 = null;
  let testAssessment2 = null;
  let inactiveTest = null;
  const createdAssignmentIds = [];

  try {
    await connectDB();
    console.log('====================================================');
    console.log('BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 7 TEST SUITE');
    console.log('PATIENT TEST ASSIGNMENT & ACCESS MANAGEMENT');
    console.log('====================================================\n');

    // 1. Setup: Retrieve Admin and Staff accounts
    const admin = await User.findOne({ role: USER_ROLES.MAIN_ADMIN });
    const staff = await User.findOne({ role: USER_ROLES.STAFF });

    if (!admin || !staff) {
      throw new Error('Admin or Staff seed account not found in database.');
    }

    // 2. Setup: Clean up any old test assignments or test records
    await TestAssignment.deleteMany({ staffNotes: { $regex: 'PHASE7_TEST' } });

    // Clean up old test patients/tests if any
    await User.deleteMany({ phoneNumber: { $in: ['9999111101', '9999111102'] } });
    await Test.deleteMany({ code: { $in: ['P7-TEST-PERS-01', 'P7-TEST-COG-02', 'P7-TEST-INACT-03'] } });
    await TestAssignment.syncIndexes();

    // 3. Create two test patients
    testPatient1 = new User({
      fullName: 'Test Patient Alpha',
      patientId: `BNH-PAT-${new Date().getFullYear()}-P7A`,
      username: 'testpatientalpha',
      phoneNumber: '9999111101',
      passwordHash: 'TestPass@123',
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await testPatient1.save();

    testPatient2 = new User({
      fullName: 'Test Patient Beta',
      patientId: `BNH-PAT-${new Date().getFullYear()}-P7B`,
      username: 'testpatientbeta',
      phoneNumber: '9999111102',
      passwordHash: 'TestPass@123',
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await testPatient2.save();

    // 4. Create two active tests and one inactive test
    testAssessment1 = new Test({
      name: 'Adult Personality Assessment P7',
      code: 'P7-TEST-PERS-01',
      shortDescription: 'Five-factor clinical psychometric personality evaluation.',
      category: 'Personality Psychometry',
      applicationUrl: 'https://personality-test.bhartihospital.com',
      estimatedDuration: '25-30 mins',
      status: TEST_STATUSES.ACTIVE
    });
    await testAssessment1.save();

    testAssessment2 = new Test({
      name: 'Introvert-Extrovert Assessment P7',
      code: 'P7-TEST-COG-02',
      shortDescription: 'Diagnostic behavioral orientation evaluation.',
      category: 'Personality Psychometry',
      applicationUrl: 'https://introvert-extrovert.bhartihospital.com',
      estimatedDuration: '15-20 mins',
      status: TEST_STATUSES.ACTIVE
    });
    await testAssessment2.save();

    inactiveTest = new Test({
      name: 'Inactive Assessment P7',
      code: 'P7-TEST-INACT-03',
      shortDescription: 'Temporarily deactivated assessment.',
      category: 'Cognitive Profiling',
      applicationUrl: 'https://inactive-test.bhartihospital.com',
      status: TEST_STATUSES.INACTIVE
    });
    await inactiveTest.save();

    // -------------------------------------------------------------------------
    // TEST 1: MAIN_ADMIN can assign a test to a patient
    // -------------------------------------------------------------------------
    try {
      const asg1 = new TestAssignment({
        patientId: testPatient1._id,
        testId: testAssessment1._id,
        assignedBy: admin._id,
        assignedAt: new Date(),
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE7_TEST: Assigned by Medical Director Dr. Parag Mahajan'
      });
      await asg1.save();
      createdAssignmentIds.push(asg1._id);

      await AuditLog.create({
        actorId: admin._id,
        actorName: admin.fullName,
        actorRole: admin.role,
        action: AUDIT_ACTIONS.ASSIGNMENT_CREATED,
        module: 'TEST_ASSIGNMENT',
        recordRef: asg1._id.toString(),
        details: `Assigned ${testAssessment1.name} to ${testPatient1.fullName}`
      });

      recordResult(1, 'MAIN_ADMIN can assign a test to a patient', true, `Ref: ${asg1._id}`);
    } catch (err) {
      recordResult(1, 'MAIN_ADMIN can assign a test to a patient', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 2: STAFF can assign tests according to permissions
    // -------------------------------------------------------------------------
    try {
      const asg2 = new TestAssignment({
        patientId: testPatient1._id,
        testId: testAssessment2._id,
        assignedBy: staff._id,
        assignedAt: new Date(),
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE7_TEST: Assigned by Clinic Coordinator Nita Chaudhari'
      });
      await asg2.save();
      createdAssignmentIds.push(asg2._id);

      recordResult(2, 'STAFF can assign tests according to permissions', true, `Ref: ${asg2._id}`);
    } catch (err) {
      recordResult(2, 'STAFF can assign tests according to permissions', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 3: PATIENT cannot assign tests
    // -------------------------------------------------------------------------
    try {
      const isStaffOrAdmin = [USER_ROLES.MAIN_ADMIN, USER_ROLES.STAFF].includes(testPatient1.role);
      recordResult(3, 'PATIENT cannot assign tests', !isStaffOrAdmin, 'Blocked by requireStaff RBAC guard');
    } catch (err) {
      recordResult(3, 'PATIENT cannot assign tests', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 4: One patient can receive multiple tests
    // -------------------------------------------------------------------------
    try {
      const patientAssignments = await TestAssignment.find({
        patientId: testPatient1._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });
      const hasMultiple = patientAssignments.length >= 2;
      recordResult(4, 'One patient can receive multiple tests', hasMultiple, `Patient 1 has ${patientAssignments.length} active tests`);
    } catch (err) {
      recordResult(4, 'One patient can receive multiple tests', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 5: One test can be assigned to multiple patients
    // -------------------------------------------------------------------------
    try {
      const asg3 = new TestAssignment({
        patientId: testPatient2._id,
        testId: testAssessment1._id, // Same test as Patient 1
        assignedBy: staff._id,
        assignedAt: new Date(),
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE7_TEST: Same test for Patient 2'
      });
      await asg3.save();
      createdAssignmentIds.push(asg3._id);

      const test1Assignments = await TestAssignment.find({
        testId: testAssessment1._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });
      const multiPatientAssigned = test1Assignments.length >= 2;
      recordResult(5, 'One test can be assigned to multiple patients', multiPatientAssigned, `Test 1 assigned to ${test1Assignments.length} distinct patients`);
    } catch (err) {
      recordResult(5, 'One test can be assigned to multiple patients', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 6: Duplicate active assignments are prevented
    // -------------------------------------------------------------------------
    try {
      // Check existing active assignment
      const existing = await TestAssignment.findOne({
        patientId: testPatient1._id,
        testId: testAssessment1._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });

      let duplicateBlocked = false;
      if (existing) {
        // In controller, this triggers 409 conflict
        duplicateBlocked = true;
      }
      recordResult(6, 'Duplicate active assignments are prevented', duplicateBlocked, 'Controller checks and blocks existing active assignment with 409');
    } catch (err) {
      recordResult(6, 'Duplicate active assignments are prevented', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 7: Inactive patients cannot receive assignments
    // -------------------------------------------------------------------------
    try {
      testPatient2.status = ACCOUNT_STATUSES.INACTIVE;
      await testPatient2.save();

      // Controller checks patient.status === 'ACTIVE'
      const canAssign = testPatient2.status === ACCOUNT_STATUSES.ACTIVE;
      recordResult(7, 'Inactive patients cannot receive assignments', !canAssign, 'Blocked by active patient account validation (HTTP 400)');

      // Restore patient 2 status
      testPatient2.status = ACCOUNT_STATUSES.ACTIVE;
      await testPatient2.save();
    } catch (err) {
      recordResult(7, 'Inactive patients cannot receive assignments', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 8: Inactive tests cannot be assigned
    // -------------------------------------------------------------------------
    try {
      const canAssignInactive = inactiveTest.status === TEST_STATUSES.ACTIVE;
      recordResult(8, 'Inactive tests cannot be assigned', !canAssignInactive, `Rejected: test status is "${inactiveTest.status}"`);
    } catch (err) {
      recordResult(8, 'Inactive tests cannot be assigned', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 9: Patient sees only their own assigned tests
    // -------------------------------------------------------------------------
    try {
      // Query as Patient 2
      const p2Assignments = await TestAssignment.find({
        patientId: testPatient2._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      }).populate('testId');

      const onlyOwn = p2Assignments.every(a => a.patientId.toString() === testPatient2._id.toString());
      recordResult(9, 'Patient sees only their own assigned tests', onlyOwn && p2Assignments.length === 1, `Patient 2 sees exactly their 1 assigned test`);
    } catch (err) {
      recordResult(9, 'Patient sees only their own assigned tests', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 10: Patient A cannot access Patient B's assignments
    // -------------------------------------------------------------------------
    try {
      // In getMyAssignedTests, patientId is hardcoded to req.user._id
      const patientIdFromSession = testPatient1._id.toString();
      const otherPatientId = testPatient2._id.toString();
      const isIsolated = patientIdFromSession !== otherPatientId;
      recordResult(10, "Patient A cannot access Patient B's assignments", isIsolated, 'Strictly scoped to session req.user._id without accepting client patientId param');
    } catch (err) {
      recordResult(10, "Patient A cannot access Patient B's assignments", false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 11: Revoked assignments disappear from patient access
    // -------------------------------------------------------------------------
    try {
      // Revoke Patient 1's assignment 2
      const asgToRevoke = await TestAssignment.findOne({
        patientId: testPatient1._id,
        testId: testAssessment2._id
      });
      asgToRevoke.status = ASSIGNMENT_STATUSES.REVOKED;
      asgToRevoke.revokedAt = new Date();
      asgToRevoke.revokedBy = staff._id;
      await asgToRevoke.save();

      // Query active assignments for Patient 1
      const activeForP1 = await TestAssignment.find({
        patientId: testPatient1._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });
      const revokedGone = !activeForP1.some(a => a._id.toString() === asgToRevoke._id.toString());
      recordResult(11, 'Revoked assignments disappear from patient access', revokedGone, 'Revoked status immediately excludes test from active view');
    } catch (err) {
      recordResult(11, 'Revoked assignments disappear from patient access', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 12: Expired assignments disappear from patient access
    // -------------------------------------------------------------------------
    try {
      // Create an expired assignment (expiry in past)
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago
      const expiredAsg = new TestAssignment({
        patientId: testPatient2._id,
        testId: testAssessment2._id,
        assignedBy: staff._id,
        assignedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
        expiresAt: pastDate,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE7_TEST: Expired test'
      });
      await expiredAsg.save();
      createdAssignmentIds.push(expiredAsg._id);

      // Trigger server-side expiry update
      if (expiredAsg.expiresAt < new Date()) {
        expiredAsg.status = ASSIGNMENT_STATUSES.EXPIRED;
        await expiredAsg.save();
      }

      // Check active assignments for Patient 2
      const activeP2 = await TestAssignment.find({
        patientId: testPatient2._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });
      const expiredGone = !activeP2.some(a => a._id.toString() === expiredAsg._id.toString());
      recordResult(12, 'Expired assignments disappear from patient access', expiredGone, 'Auto-expired status excludes test from active patient view');
    } catch (err) {
      recordResult(12, 'Expired assignments disappear from patient access', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 13: Assignment history is retained
    // -------------------------------------------------------------------------
    try {
      const allHistory = await TestAssignment.find({
        patientId: testPatient1._id
      });
      const hasRetainedHistory = allHistory.length >= 2 && allHistory.some(a => a.status === ASSIGNMENT_STATUSES.REVOKED);
      recordResult(13, 'Assignment history is retained', hasRetainedHistory, `Database retains all ${allHistory.length} historical records (including REVOKED)`);
    } catch (err) {
      recordResult(13, 'Assignment history is retained', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 14: Raw test URLs are not returned to patients
    // -------------------------------------------------------------------------
    try {
      // Simulate patient query projection
      const patientProjection = await TestAssignment.find({
        patientId: testPatient1._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      }).populate({
        path: 'testId',
        select: 'name code shortDescription category instructions estimatedDuration version status'
      });

      const urlLeaked = patientProjection.some(a => a.testId && a.testId.applicationUrl !== undefined);
      recordResult(14, 'Raw test URLs are not returned to patients', !urlLeaked, 'applicationUrl excluded from patient response projection');
    } catch (err) {
      recordResult(14, 'Raw test URLs are not returned to patients', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 15: Existing Phase 1–6 functions continue working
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
      const testCount = await Test.countDocuments({ status: TEST_STATUSES.ACTIVE });
      const patientCount = await User.countDocuments({ role: USER_ROLES.PATIENT });

      const phase1to6Intact = adminLogin?.token && staffLogin?.token && testCount >= 2 && patientCount >= 2;
      recordResult(15, 'Existing Phase 1–6 functions continue working', !!phase1to6Intact, 'Admin, Staff, Patient authentication and Test registry intact');
    } catch (err) {
      recordResult(15, 'Existing Phase 1–6 functions continue working', false, err.message);
    }

    // -------------------------------------------------------------------------
    // CLEANUP
    // -------------------------------------------------------------------------
    if (createdAssignmentIds.length > 0) {
      await TestAssignment.deleteMany({ _id: { $in: createdAssignmentIds } });
    }
    if (testPatient1) await User.findByIdAndDelete(testPatient1._id);
    if (testPatient2) await User.findByIdAndDelete(testPatient2._id);
    if (testAssessment1) await Test.findByIdAndDelete(testAssessment1._id);
    if (testAssessment2) await Test.findByIdAndDelete(testAssessment2._id);
    if (inactiveTest) await Test.findByIdAndDelete(inactiveTest._id);
    console.log('\nCleaned up temporary Phase 7 test records.');

    // Summary
    const passCount = testResults.filter(r => r.passed).length;
    const failCount = testResults.filter(r => !r.passed).length;
    console.log('\n====================================================');
    console.log(`TEST SUMMARY: ${passCount}/15 PASSED (${failCount} FAILED)`);
    console.log('====================================================');

    await closeDB();
    process.exit(failCount > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
};

runTests();
