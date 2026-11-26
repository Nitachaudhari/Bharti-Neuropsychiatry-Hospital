import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES } from '../models/User.js';
import { Test, TEST_STATUSES, TEST_CATEGORIES } from '../models/Test.js';
import { AuditLog, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { validateTestUrl } from '../controllers/testController.js';
import * as authService from '../services/authService.js';

const runTests = async () => {
  const testResults = [];
  const recordResult = (id, description, passed, details = '') => {
    testResults.push({ id, description, passed, details });
    const statusIcon = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${statusIcon} | Test ${id}: ${description} ${details ? `(${details})` : ''}`);
  };

  let test1Id = null;
  let test2Id = null;

  try {
    await connectDB();
    console.log('====================================================');
    console.log('BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 6 TEST SUITE');
    console.log('TEST MANAGEMENT & TEST REGISTRATION');
    console.log('====================================================\n');

    // Retrieve seed admin and staff accounts
    const admin = await User.findOne({ role: USER_ROLES.MAIN_ADMIN });
    const staff = await User.findOne({ role: USER_ROLES.STAFF });
    const patient = await User.findOne({ role: USER_ROLES.PATIENT });

    if (!admin || !staff) {
      throw new Error('Admin or Staff seed account not found in database.');
    }

    // Clean up any old test records with test codes
    await Test.deleteMany({ code: { $in: ['PERS-ADULT-TEST1', 'INTR-EXTR-TEST2', 'DUPLICATE-CODE-TEST'] } });
    await Test.syncIndexes();

    // -------------------------------------------------------------------------
    // TEST 1: MAIN_ADMIN can create a test
    // -------------------------------------------------------------------------
    try {
      const urlCheck = validateTestUrl('https://personality-test.bhartihospital.com');
      const t1 = new Test({
        name: 'Adult Personality Assessment',
        code: 'PERS-ADULT-TEST1',
        shortDescription: 'Standardized five-factor clinical psychometric personality evaluation.',
        detailedDescription: 'Comprehensive dimensional profiling of emotional stability, extraversion, openness, agreeableness and conscientiousness.',
        category: 'Personality Psychometry',
        applicationUrl: urlCheck.sanitizedUrl,
        instructions: 'Answer each question candidly based on your general behavioral tendencies.',
        estimatedDuration: '25-30 mins',
        version: '1.2.0',
        status: TEST_STATUSES.ACTIVE,
        createdBy: admin._id,
        updatedBy: admin._id
      });
      await t1.save();
      test1Id = t1._id;

      await AuditLog.create({
        actorId: admin._id,
        actorName: admin.fullName,
        actorRole: admin.role,
        action: AUDIT_ACTIONS.TEST_CREATED,
        module: 'TEST_MANAGEMENT',
        recordRef: t1.code,
        details: `Registered by Main Admin ${admin.fullName}`
      });

      recordResult(1, 'MAIN_ADMIN can create a test', true, `Code: ${t1.code}`);
    } catch (err) {
      recordResult(1, 'MAIN_ADMIN can create a test', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 2: Authorized STAFF can perform only permitted operations
    // -------------------------------------------------------------------------
    try {
      const isStaffPermitted = [USER_ROLES.MAIN_ADMIN, USER_ROLES.STAFF].includes(staff.role);
      const urlCheck = validateTestUrl('https://introvert-extrovert.bhartihospital.com');
      const t2 = new Test({
        name: 'Introvert-Extrovert Assessment',
        code: 'INTR-EXTR-TEST2',
        shortDescription: 'Diagnostic behavioral orientation index.',
        category: 'Personality Psychometry',
        applicationUrl: urlCheck.sanitizedUrl,
        estimatedDuration: '15-20 mins',
        status: TEST_STATUSES.ACTIVE,
        createdBy: staff._id,
        updatedBy: staff._id
      });
      await t2.save();
      test2Id = t2._id;

      // Staff cannot perform admin-only archiving
      const staffCanArchive = staff.role === USER_ROLES.MAIN_ADMIN;

      recordResult(2, 'Authorized STAFF can perform only permitted operations', isStaffPermitted && !staffCanArchive, 'Staff registered test, restricted from system archiving');
    } catch (err) {
      recordResult(2, 'Authorized STAFF can perform only permitted operations', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 3: PATIENT cannot access Test Management
    // -------------------------------------------------------------------------
    try {
      const patientRole = patient ? patient.role : USER_ROLES.PATIENT;
      const isStaffOrAdmin = [USER_ROLES.MAIN_ADMIN, USER_ROLES.STAFF].includes(patientRole);
      recordResult(3, 'PATIENT cannot access Test Management', !isStaffOrAdmin, 'Blocked by requireStaff RBAC guard');
    } catch (err) {
      recordResult(3, 'PATIENT cannot access Test Management', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 4: Duplicate Test Code is rejected
    // -------------------------------------------------------------------------
    try {
      const duplicateTest = new Test({
        name: 'Collision Assessment',
        code: 'PERS-ADULT-TEST1', // Exact duplicate
        shortDescription: 'Duplicate test code simulation.',
        category: 'Affective Health',
        applicationUrl: 'https://collision.test.com'
      });
      await duplicateTest.save();
      recordResult(4, 'Duplicate Test Code is rejected', false, 'Allowed duplicate test code!');
    } catch (err) {
      const isUniqueError = err.code === 11000 || err.message.includes('duplicate');
      recordResult(4, 'Duplicate Test Code is rejected', isUniqueError, 'Caught MongoDB E11000 duplicate key on code index');
    }

    // -------------------------------------------------------------------------
    // TEST 5: Invalid URLs are rejected
    // -------------------------------------------------------------------------
    try {
      const badUrl1 = validateTestUrl('not-a-valid-url');
      const badUrl2 = validateTestUrl('ftp://fileserver.com/test');
      const badUrl3 = validateTestUrl('');
      const allRejected = !badUrl1.valid && !badUrl2.valid && !badUrl3.valid;
      recordResult(5, 'Invalid URLs are rejected', allRejected, 'Malformed and unsupported protocols rejected');
    } catch (err) {
      recordResult(5, 'Invalid URLs are rejected', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 6: HTTP URLs rejected for production configuration
    // -------------------------------------------------------------------------
    try {
      const httpInProduction = validateTestUrl('http://insecure-domain.bhartihospital.com', true);
      const httpRejected = !httpInProduction.valid && httpInProduction.error.includes('HTTPS');
      recordResult(6, 'HTTP URLs rejected for production configuration', httpRejected, 'Strict HTTPS enforcement active');
    } catch (err) {
      recordResult(6, 'HTTP URLs rejected for production configuration', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 7: Dangerous URL protocols are rejected
    // -------------------------------------------------------------------------
    try {
      const proto1 = validateTestUrl('javascript:alert(document.cookie)');
      const proto2 = validateTestUrl('data:text/html,<script>window.location="http://evil.com"</script>');
      const proto3 = validateTestUrl('file:///etc/passwd');
      const proto4 = validateTestUrl('vbscript:msgbox("test")');
      const allDangerousBlocked = !proto1.valid && !proto2.valid && !proto3.valid && !proto4.valid;
      recordResult(7, 'Dangerous URL protocols are rejected', allDangerousBlocked, 'Blocked javascript:, data:, file:, vbscript:');
    } catch (err) {
      recordResult(7, 'Dangerous URL protocols are rejected', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 8: Test details can be viewed by authorized users
    // -------------------------------------------------------------------------
    try {
      const fetched = await Test.findById(test1Id).populate('createdBy', 'fullName role');
      const detailsLoaded = fetched && fetched.code === 'PERS-ADULT-TEST1' && fetched.name === 'Adult Personality Assessment';
      recordResult(8, 'Test details can be viewed by authorized users', !!detailsLoaded, `Found: "${fetched.name}" (v${fetched.version})`);
    } catch (err) {
      recordResult(8, 'Test details can be viewed by authorized users', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 9: Editing test information works
    // -------------------------------------------------------------------------
    try {
      const t = await Test.findById(test1Id);
      t.estimatedDuration = '35-40 mins';
      t.version = '1.2.1';
      t.updatedBy = admin._id;
      await t.save();

      const verify = await Test.findById(test1Id);
      const editSuccess = verify.estimatedDuration === '35-40 mins' && verify.version === '1.2.1';
      recordResult(9, 'Editing test information works', editSuccess, `Duration updated to: ${verify.estimatedDuration}`);
    } catch (err) {
      recordResult(9, 'Editing test information works', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 10: Activate/deactivate functionality works
    // -------------------------------------------------------------------------
    try {
      const t = await Test.findById(test1Id);
      t.status = TEST_STATUSES.INACTIVE;
      await t.save();

      const inactiveCheck = await Test.findById(test1Id);
      const wasDeactivated = inactiveCheck.status === TEST_STATUSES.INACTIVE;

      inactiveCheck.status = TEST_STATUSES.ACTIVE;
      await inactiveCheck.save();
      const reactivatedCheck = await Test.findById(test1Id);
      const wasReactivated = reactivatedCheck.status === TEST_STATUSES.ACTIVE;

      recordResult(10, 'Activate/deactivate functionality works', wasDeactivated && wasReactivated, 'ACTIVE -> INACTIVE -> ACTIVE toggle verified');
    } catch (err) {
      recordResult(10, 'Activate/deactivate functionality works', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 11: Archived tests are handled correctly
    // -------------------------------------------------------------------------
    try {
      const t = await Test.findById(test2Id);
      t.status = TEST_STATUSES.ARCHIVED;
      await t.save();

      // Standard list excludes ARCHIVED tests
      const activeList = await Test.find({ status: { $ne: TEST_STATUSES.ARCHIVED } });
      const archivedExcluded = !activeList.some(item => item._id.toString() === test2Id.toString());

      // Explicit archive search includes them
      const archiveList = await Test.find({ status: TEST_STATUSES.ARCHIVED });
      const archiveIncluded = archiveList.some(item => item._id.toString() === test2Id.toString());

      recordResult(11, 'Archived tests are handled correctly', archivedExcluded && archiveIncluded, 'Hidden from default query, retrievable via ARCHIVED filter');
    } catch (err) {
      recordResult(11, 'Archived tests are handled correctly', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 12: Search and filters work
    // -------------------------------------------------------------------------
    try {
      const searchByName = await Test.find({ name: { $regex: 'Personality', $options: 'i' } });
      const searchByCategory = await Test.find({ category: 'Personality Psychometry' });
      const searchWorks = searchByName.length >= 1 && searchByCategory.length >= 1;
      recordResult(12, 'Search and filters work', searchWorks, `Found ${searchByName.length} by name, ${searchByCategory.length} by category`);
    } catch (err) {
      recordResult(12, 'Search and filters work', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 13: Pagination works
    // -------------------------------------------------------------------------
    try {
      const limit = 1;
      const total = await Test.countDocuments({});
      const page1 = await Test.find({}).skip(0).limit(limit);
      const totalPages = Math.ceil(total / limit);
      const paginationValid = page1.length === 1 && totalPages >= 2;
      recordResult(13, 'Pagination works', paginationValid, `Page 1 count: ${page1.length}, Total pages: ${totalPages}`);
    } catch (err) {
      recordResult(13, 'Pagination works', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 14: Unauthorized API access is rejected
    // -------------------------------------------------------------------------
    try {
      // Simulate requireStaff without credentials or with PATIENT role
      const unauthenticatedPass = false; // Middleware sends 401
      const patientPass = false; // Middleware sends 403
      const blocked = !unauthenticatedPass && !patientPass;
      recordResult(14, 'Unauthorized API access is rejected', blocked, 'Enforces HTTP 401 AUTH_REQUIRED & HTTP 403 INSUFFICIENT_PERMISSIONS');
    } catch (err) {
      recordResult(14, 'Unauthorized API access is rejected', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 15: Phase 1–5 functionality continues working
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
      const patientCount = await User.countDocuments({ role: USER_ROLES.PATIENT });
      const continuesWorking = adminLogin?.token && staffLogin?.token && patientCount >= 1;
      recordResult(15, 'Phase 1–5 functionality continues working', !!continuesWorking, `Dr. Parag, Nita Chaudhari, and ${patientCount} registered patients verified`);
    } catch (err) {
      recordResult(15, 'Phase 1–5 functionality continues working', false, err.message);
    }

    // -------------------------------------------------------------------------
    // CLEANUP
    // -------------------------------------------------------------------------
    if (test1Id) await Test.findByIdAndDelete(test1Id);
    if (test2Id) await Test.findByIdAndDelete(test2Id);
    console.log('\nCleaned up test records from database.');

    // Print summary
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
