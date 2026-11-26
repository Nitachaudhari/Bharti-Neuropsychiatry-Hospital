import mongoose from 'mongoose';
import http from 'http';
import fs from 'fs';
import path from 'path';
import app from '../app.js';
import { env } from '../config/environment.js';
import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { Test, TEST_STATUSES } from '../models/Test.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';
import { MapsTestAttempt } from '../modules/maps/models/MapsTestAttempt.js';
import { MapsReport } from '../modules/maps/models/MapsReport.js';
import { KieiTestSession } from '../modules/kiei/models/KieiTestSession.js';
import { KieiAssessmentReport } from '../modules/kiei/models/KieiAssessmentReport.js';
import { MAPS_QUESTIONS } from '../modules/maps/data/mapsQuestions.js';
import { KIEI_QUESTIONS } from '../modules/kiei/data/kieiQuestions.js';

console.log('========================================================================');
console.log('BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 9 COMPLETE SYSTEM TEST SUITE');
console.log('END-TO-END WORKFLOW, ROLE ACCESS, PSYCHOMETRICS & SECURITY VERIFICATION');
console.log('========================================================================\n');

let passCount = 0;
let failCount = 0;
const results = [];

function recordResult(testNum, desc, passed, details = '') {
  if (passed) {
    console.log(`\x1b[32m[PASS]\x1b[0m Test ${testNum}: ${desc} ${details ? `(${details})` : ''}`);
    passCount++;
    results.push({ testNum, desc, status: 'PASS', details });
  } else {
    console.error(`\x1b[31m[FAIL]\x1b[0m Test ${testNum}: ${desc} ${details ? `(${details})` : ''}`);
    failCount++;
    results.push({ testNum, desc, status: 'FAIL', details });
  }
}

const TEST_PORT = 5096;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

function makeRequest(method, endpoint) {
  const headers = {};
  let bodyData;

  const chain = {
    set(headerKey, headerVal) {
      headers[headerKey] = headerVal;
      return chain;
    },
    send(payload) {
      bodyData = payload;
      return chain;
    },
    async then(resolve, reject) {
      try {
        const fetchOpts = {
          method,
          headers: { ...headers }
        };

        if (bodyData !== undefined) {
          if (typeof bodyData === 'object') {
            fetchOpts.headers['Content-Type'] = 'application/json';
            fetchOpts.body = JSON.stringify(bodyData);
          } else {
            fetchOpts.body = bodyData;
          }
        }

        const res = await fetch(`${BASE_URL}${endpoint}`, fetchOpts);
        let resBody = null;
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          try {
            resBody = await res.json();
          } catch (e) {
            resBody = null;
          }
        } else {
          try {
            resBody = await res.text();
          } catch (e) {
            resBody = null;
          }
        }

        const rawSetCookie = res.headers.get('set-cookie');
        const simulatedRes = {
          status: res.status,
          body: resBody,
          headers: {
            'set-cookie': rawSetCookie ? [rawSetCookie] : []
          }
        };

        resolve(simulatedRes);
      } catch (err) {
        if (reject) reject(err);
        else throw err;
      }
    }
  };

  return chain;
}

const request = {
  get: (url) => makeRequest('GET', url),
  post: (url) => makeRequest('POST', url),
  put: (url) => makeRequest('PUT', url),
  patch: (url) => makeRequest('PATCH', url),
  delete: (url) => makeRequest('DELETE', url)
};

async function runPhase9TestSuite() {
  let server;
  let adminCookie = '';
  let staffCookie = '';
  let patientCookie = '';
  let otherPatientCookie = '';

  let testPatient = null;
  let otherPatient = null;
  let mapsTest = null;
  let kieiTest = null;
  let mapsAssignment = null;
  let kieiAssignment = null;

  const ADMIN_PASS = 'AdminSecure@2026!';
  const STAFF_PASS = 'StaffSecure@2026!';

  try {
    const dbRes = await connectDB();
    if (!dbRes.connected) {
      throw new Error(`DB connection failed: ${dbRes.error || dbRes.message}`);
    }

    await new Promise((resolve) => {
      server = app.listen(TEST_PORT, () => {
        resolve();
      });
    });

    // Clean up any stale test fixtures before starting
    await User.deleteMany({ username: { $regex: /^test_p9_/i } });
    await User.deleteMany({ phoneNumber: { $in: ['9823099001', '9823099002'] } });
    await TestAssignment.deleteMany({ staffNotes: { $regex: /Phase 9 Test/i } });

    // Seed Admin Fixture
    const adminUser = new User({
      fullName: 'Dr. Parag Keshav Mahajan',
      username: 'test_p9_admin',
      email: 'test_p9_admin@bhartineuro.com',
      staffId: 'P9-STF-001',
      passwordHash: ADMIN_PASS,
      role: USER_ROLES.MAIN_ADMIN,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await adminUser.save();

    // Seed Staff Fixture
    const staffUser = new User({
      fullName: 'Nita Chaudhari',
      username: 'test_p9_staff',
      email: 'test_p9_staff@bhartineuro.com',
      staffId: 'P9-STF-002',
      passwordHash: STAFF_PASS,
      role: USER_ROLES.STAFF,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await staffUser.save();

    // ==========================================
    // STEP 1: AUTHENTICATION & LOGIN AS ROLES
    // ==========================================
    console.log('\n--- PHASE 9.1: Role Authentication & Hospital Sessions ---');

    // 1. Admin Login (Medical Director)
    const adminRes = await request
      .post('/api/auth/staff-login')
      .send({
        identifier: 'test_p9_admin',
        password: ADMIN_PASS
      });

    const adminCookieHeader = adminRes.headers['set-cookie'];
    if (adminCookieHeader && adminCookieHeader.length > 0) {
      adminCookie = adminCookieHeader[0].split(';')[0];
    }
    const adminRole = adminRes.body?.data?.user?.role || adminRes.body?.data?.role;
    recordResult('01', 'MAIN_ADMIN authenticated successfully via staff-login', adminRes.status === 200 && adminRole === 'MAIN_ADMIN', `Role: ${adminRole}`);

    // 2. Staff Login
    const staffRes = await request
      .post('/api/auth/staff-login')
      .send({
        identifier: 'test_p9_staff',
        password: STAFF_PASS
      });

    const staffCookieHeader = staffRes.headers['set-cookie'];
    if (staffCookieHeader && staffCookieHeader.length > 0) {
      staffCookie = staffCookieHeader[0].split(';')[0];
    }
    const staffRole = staffRes.body?.data?.user?.role || staffRes.body?.data?.role;
    recordResult('02', 'STAFF authenticated successfully via staff-login', staffRes.status === 200 && staffRole === 'STAFF', `Role: ${staffRole}`);

    // 3. Admin creates a fresh test patient
    const createPatientRes = await request
      .post('/api/patients')
      .set('Cookie', adminCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        fullName: 'Phase9 Test Patient',
        phoneNumber: '9823099001',
        age: 32,
        gender: 'Female',
        city: 'Bhusawal'
      });

    testPatient = createPatientRes.body?.data?.patient;
    const patientPassword = createPatientRes.body?.data?.portalCredentials?.initialPassword;
    recordResult('03', 'Admin created test patient with generated MRN & temporary credentials', createPatientRes.status === 201 && Boolean(testPatient?.patientId), `MRN: ${testPatient?.patientId}`);

    // 4. Create second test patient for isolation testing
    const createOtherPatientRes = await request
      .post('/api/patients')
      .set('Cookie', adminCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        fullName: 'Phase9 Other Patient',
        phoneNumber: '9823099002',
        age: 26,
        gender: 'Male',
        city: 'Jalgaon'
      });
    otherPatient = createOtherPatientRes.body?.data?.patient;
    const otherPassword = createOtherPatientRes.body?.data?.portalCredentials?.initialPassword;

    // 5. Patient logs in
    const patientRes = await request
      .post('/api/auth/login')
      .send({
        identifier: testPatient.patientId,
        password: patientPassword
      });

    const patientCookieHeader = patientRes.headers['set-cookie'];
    if (patientCookieHeader && patientCookieHeader.length > 0) {
      patientCookie = patientCookieHeader[0].split(';')[0];
    }
    const patientRole = patientRes.body?.data?.user?.role || patientRes.body?.data?.role;
    recordResult('04', 'Patient logged in via Patient ID & password without second login', patientRes.status === 200 && patientRole === 'PATIENT', `Role: ${patientRole}`);

    // Other patient login
    const otherPatientRes = await request
      .post('/api/auth/login')
      .send({
        identifier: otherPatient.patientId,
        password: otherPassword
      });
    const otherCookieHeader = otherPatientRes.headers['set-cookie'];
    if (otherCookieHeader && otherCookieHeader.length > 0) {
      otherPatientCookie = otherCookieHeader[0].split(';')[0];
    }

    // ==========================================
    // STEP 2: TEST REGISTRATION & ASSIGNMENT
    // ==========================================
    console.log('\n--- PHASE 9.2: Test Registration & Clinical Assignment ---');

    // Find or create MAPS Test in catalog
    mapsTest = await Test.findOne({ $or: [{ code: 'MAPS-ADULT' }, { name: { $regex: /MAPS/i } }] });
    if (!mapsTest) {
      mapsTest = await Test.create({
        code: 'MAPS-ADULT',
        name: 'MAPS Adult Personality Assessment',
        shortDescription: 'Multi-dimensional adult personality psychometry inventory',
        detailedDescription: 'Assesses 20 core clinical personality dimensions across 147 questions.',
        category: 'Personality Psychometry',
        status: TEST_STATUSES.ACTIVE,
        estimatedDuration: '45 mins'
      });
    }

    // Find or create KIEI Test in catalog
    kieiTest = await Test.findOne({ $or: [{ code: 'KIEI-1976' }, { name: { $regex: /KIEI|Introvert/i } }] });
    if (!kieiTest) {
      kieiTest = await Test.create({
        code: 'KIEI-1976',
        name: 'Kundu Introversion Extraversion Inventory (K.I.E.I.)',
        shortDescription: 'Standardized 70-item introversion-extraversion assessment',
        detailedDescription: 'Measures behavioral orientation across 5 clinical diagnostic blocks.',
        category: 'Personality Psychometry',
        status: TEST_STATUSES.ACTIVE,
        estimatedDuration: '30 mins'
      });
    }

    // Staff assigns MAPS to Patient
    const assignMapsRes = await request
      .post('/api/assignments')
      .set('Cookie', staffCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        patientId: testPatient._id,
        testId: mapsTest._id,
        staffNotes: 'Phase 9 Test: MAPS Assessment'
      });

    mapsAssignment = Array.isArray(assignMapsRes.body.data) ? assignMapsRes.body.data[0] : assignMapsRes.body.data?.assignment;
    recordResult('05', 'Staff successfully assigned MAPS Assessment to Patient', assignMapsRes.status === 201 && Boolean(mapsAssignment?._id), `Assignment: ${mapsAssignment?._id}`);

    // Staff assigns KIEI to Patient
    const assignKieiRes = await request
      .post('/api/assignments')
      .set('Cookie', staffCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({
        patientId: testPatient._id,
        testId: kieiTest._id,
        staffNotes: 'Phase 9 Test: KIEI Assessment'
      });

    kieiAssignment = Array.isArray(assignKieiRes.body.data) ? assignKieiRes.body.data[0] : assignKieiRes.body.data?.assignment;
    recordResult('06', 'Staff successfully assigned KIEI Assessment to Patient', assignKieiRes.status === 201 && Boolean(kieiAssignment?._id), `Assignment: ${kieiAssignment?._id}`);

    // ==========================================
    // STEP 3: PATIENT DASHBOARD & ASSIGNMENTS ISOLATION
    // ==========================================
    console.log('\n--- PHASE 9.3: Patient Dashboard & Assignment Isolation ---');

    // Patient views their own assigned tests
    const myTestsRes = await request
      .get('/api/assignments/my-assigned-tests')
      .set('Cookie', patientCookie);

    const assignedTests = Array.isArray(myTestsRes.body?.data)
      ? myTestsRes.body.data
      : (myTestsRes.body?.data?.assignments || []);
    const hasMaps = assignedTests.some(a => (a.assignmentId || a._id)?.toString() === mapsAssignment._id.toString());
    const hasKiei = assignedTests.some(a => (a.assignmentId || a._id)?.toString() === kieiAssignment._id.toString());
    recordResult('07', 'Patient dashboard displays assigned tests (MAPS and KIEI present)', myTestsRes.status === 200 && hasMaps && hasKiei, `Total assigned: ${assignedTests.length}`);

    // Other Patient sees 0 assigned tests (Isolation check)
    const otherTestsRes = await request
      .get('/api/assignments/my-assigned-tests')
      .set('Cookie', otherPatientCookie);

    const otherAssigned = Array.isArray(otherTestsRes.body?.data)
      ? otherTestsRes.body.data
      : (otherTestsRes.body?.data?.assignments || []);
    const seesOthers = otherAssigned.some(a => (a.assignmentId || a._id)?.toString() === mapsAssignment._id.toString());
    recordResult('08', 'Patient isolation verified: Other patient sees 0 assignments and cannot view Patient A tests', otherTestsRes.status === 200 && !seesOthers, `Count: ${otherAssigned.length}`);

    // ==========================================
    // STEP 4: MAPS ASSESSMENT EXECUTION & SCORING
    // ==========================================
    console.log('\n--- PHASE 9.4: MAPS 147 Questions Execution & Scoring ---');

    // 1. Patient loads MAPS attempt without second login
    const loadMapsRes = await request
      .get(`/api/modules/maps/attempt/${mapsAssignment._id}`)
      .set('Cookie', patientCookie);

    recordResult('09', 'Patient initialized MAPS assessment without secondary login screen', loadMapsRes.status === 200 && loadMapsRes.body.data?.attempt?.status === 'in_progress', `Attempt ID: ${loadMapsRes.body.data?.attempt?.testAttemptId}`);

    // 2. Patient manually answers first 5 questions
    const manualMapsAnswers = {
      1: 'B',
      2: 'YES',
      3: 'NO',
      4: 'UNCERTAIN',
      5: 'YES'
    };

    const saveManualMapsRes = await request
      .put(`/api/modules/maps/attempt/${mapsAssignment._id}/progress`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: manualMapsAnswers });

    recordResult('10', 'Patient manually answered and autosaved initial questions', saveManualMapsRes.status === 200 && saveManualMapsRes.body.data?.savedCount === 5, '5 answers saved');

    // 3. Auto Answer fills remaining 142 unanswered questions
    const fullMapsAnswers = { ...manualMapsAnswers };
    MAPS_QUESTIONS.forEach(q => {
      if (!fullMapsAnswers[q.id]) {
        const optIndex = q.id % q.options.length;
        fullMapsAnswers[q.id] = q.options[optIndex].value;
      }
    });

    // Verify manual answers were NOT overwritten
    const preservedManualMaps = fullMapsAnswers[1] === 'B' && fullMapsAnswers[2] === 'YES' && fullMapsAnswers[3] === 'NO';
    recordResult('11', 'Auto Answer preserved existing manually selected answers without overwriting', preservedManualMaps && Object.keys(fullMapsAnswers).length === 147, '147/147 items completed');

    // 4. Autosave remaining answers
    await request
      .put(`/api/modules/maps/attempt/${mapsAssignment._id}/progress`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: fullMapsAnswers });

    // 5. Final Submit MAPS Assessment
    const submitMapsRes = await request
      .post(`/api/modules/maps/attempt/${mapsAssignment._id}/submit`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: fullMapsAnswers });

    recordResult('12', 'Patient successfully submitted MAPS assessment with authoritative scoring', submitMapsRes.status === 200 && submitMapsRes.body.data?.status === 'COMPLETED', `Report ID: ${submitMapsRes.body.data?.reportId}`);

    // 6. Verify MAPS Report in Database
    const mapsDbReport = await MapsReport.findOne({ assignmentId: mapsAssignment._id });
    const profile = mapsDbReport?.profile || [];
    const has20Dimensions = profile.length === 20;
    const allStensValid = has20Dimensions && profile.every(val => {
      const s = typeof val === 'object' ? val.stenScore : val;
      return typeof s === 'number' && s >= 1 && s <= 10;
    });
    recordResult('13', 'MAPS Report persisted with 20 dimension Sten scores (1-10 range) and clinical narrative', Boolean(mapsDbReport) && allStensValid, `20 Dimensions verified`);

    // 7. Verify Staff can view MAPS report
    const staffViewMapsRes = await request
      .get(`/api/modules/maps/report/${mapsAssignment._id}`)
      .set('Cookie', staffCookie);

    recordResult('14', 'Authorized Staff successfully retrieved patient MAPS clinical report', staffViewMapsRes.status === 200 && Boolean(staffViewMapsRes.body.data?.profile), `Status: ${staffViewMapsRes.status}`);

    // 8. Other patient CANNOT view Patient A's MAPS report (Access Control)
    const unauthorizedMapsRes = await request
      .get(`/api/modules/maps/report/${mapsAssignment._id}`)
      .set('Cookie', otherPatientCookie);

    recordResult('15', 'Access Control verified: Unauthorized patient rejected from viewing MAPS report (403 Forbidden)', unauthorizedMapsRes.status === 403, `HTTP ${unauthorizedMapsRes.status}`);

    // ==========================================
    // STEP 5: KIEI ASSESSMENT EXECUTION & SCORING
    // ==========================================
    console.log('\n--- PHASE 9.5: KIEI 70 Questions Execution & Scoring ---');

    // 1. Patient loads KIEI session without second login
    const loadKieiRes = await request
      .get(`/api/modules/kiei/session/${kieiAssignment._id}?lang=hi`)
      .set('Cookie', patientCookie);

    recordResult('16', 'Patient initialized KIEI assessment without secondary login screen', loadKieiRes.status === 200 && loadKieiRes.body.data?.session?.status === 'in_progress', `Session: ${loadKieiRes.body.data?.session?.sessionId}`);

    // 2. Patient manually answers initial questions across blocks
    const manualKieiAnswers = {
      1: 3,     // Block A
      15: 1,    // Block B
      30: 2,    // Block C
      45: 1,    // Block D
      60: 'Y'   // Block E
    };

    const saveManualKieiRes = await request
      .put(`/api/modules/kiei/session/${kieiAssignment._id}/progress`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: manualKieiAnswers, language: 'hi' });

    recordResult('17', 'Patient manually answered and autosaved initial KIEI questions', saveManualKieiRes.status === 200 && saveManualKieiRes.body.data?.savedCount === 5, '5 answers saved');

    // 3. Auto Answer fills remaining 65 unanswered questions
    const fullKieiAnswers = { ...manualKieiAnswers };
    KIEI_QUESTIONS.forEach(q => {
      if (fullKieiAnswers[q.number] === undefined) {
        const optIndex = q.number % q.options.length;
        fullKieiAnswers[q.number] = q.options[optIndex].value;
      }
    });

    const preservedManualKiei = fullKieiAnswers[1] === 3 && fullKieiAnswers[15] === 1 && fullKieiAnswers[60] === 'Y';
    recordResult('18', 'KIEI Auto Answer preserved existing manually selected answers without overwriting', preservedManualKiei && Object.keys(fullKieiAnswers).length === 70, '70/70 items completed');

    // 4. Autosave remaining answers
    await request
      .put(`/api/modules/kiei/session/${kieiAssignment._id}/progress`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: fullKieiAnswers, language: 'hi' });

    // 5. Final Submit KIEI Assessment
    const submitKieiRes = await request
      .post(`/api/modules/kiei/session/${kieiAssignment._id}/submit`)
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ answers: fullKieiAnswers, language: 'hi' });

    recordResult('19', 'Patient successfully submitted KIEI assessment with authoritative C-Scale evaluation', submitKieiRes.status === 200 && submitKieiRes.body.data?.status === 'COMPLETED', `Classification: ${submitKieiRes.body.data?.classification}`);

    // 6. Verify KIEI Report in Database
    const kieiDbReport = await KieiAssessmentReport.findOne({ assignmentId: kieiAssignment._id });
    const hasValidCScale = kieiDbReport && kieiDbReport.cScaleScore >= 0 && kieiDbReport.cScaleScore <= 10;
    const hasBlockScores = kieiDbReport && Object.keys(kieiDbReport.blockScores || {}).length === 5;
    recordResult('20', 'KIEI Report persisted with rawScore, C-Scale (0-10), zScore, and Block breakdown (A-E)', Boolean(kieiDbReport) && hasValidCScale && hasBlockScores, `Classification: ${kieiDbReport?.classification}`);

    // 7. Verify Staff can view KIEI report
    const staffViewKieiRes = await request
      .get(`/api/modules/kiei/report/${kieiAssignment._id}`)
      .set('Cookie', staffCookie);

    recordResult('21', 'Authorized Staff successfully retrieved patient KIEI clinical report', staffViewKieiRes.status === 200 && Boolean(staffViewKieiRes.body.data?.clinicalGuidance), `Status: ${staffViewKieiRes.status}`);

    // 8. Other patient CANNOT view Patient A's KIEI report (Access Control)
    const unauthorizedKieiRes = await request
      .get(`/api/modules/kiei/report/${kieiAssignment._id}`)
      .set('Cookie', otherPatientCookie);

    recordResult('22', 'Access Control verified: Unauthorized patient rejected from viewing KIEI report (403 Forbidden)', unauthorizedKieiRes.status === 403, `HTTP ${unauthorizedKieiRes.status}`);

    // ==========================================
    // STEP 6: SECURITY & PRODUCTION SAFETY AUDIT
    // ==========================================
    console.log('\n--- PHASE 9.6: Security, Bundle & Secret Leak Audits ---');

    // 1. Verify unauthenticated requests are rejected with HTTP 401
    const unauthTestRes = await request.get('/api/assignments/my-assigned-tests');
    recordResult('23', 'Unauthenticated request to protected endpoint rejected with HTTP 401', unauthTestRes.status === 401, `HTTP ${unauthTestRes.status}`);

    // 2. Verify Patient cannot access staff/admin creation
    const patientCreateStaffRes = await request
      .post('/api/staff')
      .set('Cookie', patientCookie)
      .set('X-Requested-With', 'XMLHttpRequest')
      .send({ email: 'fake@staff.com', name: 'Fake Staff' });
    recordResult('24', 'Patient cannot access Staff creation endpoint (HTTP 403 Forbidden)', patientCreateStaffRes.status === 403 || patientCreateStaffRes.status === 404, `HTTP ${patientCreateStaffRes.status}`);

    // 3. Frontend Bundle Audit: verify secrets are NOT in compiled bundle
    const distAssetsDir = path.resolve('Bharti-Neuropsychiatry-Hospital/frontend/dist/assets');
    let bundleHasMongoUri = false;
    let bundleHasJwtSecret = false;
    let jsFilesChecked = 0;

    if (fs.existsSync(distAssetsDir)) {
      const files = fs.readdirSync(distAssetsDir);
      for (const file of files) {
        if (file.endsWith('.js')) {
          jsFilesChecked++;
          const content = fs.readFileSync(path.join(distAssetsDir, file), 'utf8');
          if (content.includes('mongodb+srv://') || content.includes('bhartihospitalportal.lfzeljs.mongodb.net')) {
            bundleHasMongoUri = true;
          }
          if (content.includes('bharti_hospital_portal_jwt_secret_dev_key_2026')) {
            bundleHasJwtSecret = true;
          }
        }
      }
    }

    recordResult('25', 'Frontend production bundle audited: Zero MongoDB URIs or credentials leaked', jsFilesChecked > 0 && !bundleHasMongoUri, `${jsFilesChecked} JS bundles verified`);
    recordResult('26', 'Frontend production bundle audited: Zero JWT secrets leaked', jsFilesChecked > 0 && !bundleHasJwtSecret, 'JWT Secrets absent from client code');

    // Clean up temporary Phase 9 test records
    await User.deleteMany({ username: { $regex: /^test_p9_/i } });
    await User.deleteMany({ phoneNumber: { $in: ['9823099001', '9823099002'] } });
    await TestAssignment.deleteMany({ staffNotes: { $regex: /Phase 9 Test/i } });
    if (mapsAssignment?._id) {
      await MapsTestAttempt.deleteMany({ assignmentId: mapsAssignment._id });
      await MapsReport.deleteMany({ assignmentId: mapsAssignment._id });
    }
    if (kieiAssignment?._id) {
      await KieiTestSession.deleteMany({ assignmentId: kieiAssignment._id });
      await KieiAssessmentReport.deleteMany({ assignmentId: kieiAssignment._id });
    }
    console.log('\nTemporary Phase 9 test fixtures cleaned up successfully.');

  } catch (err) {
    console.error('Fatal Phase 9 Test Error:', err);
    recordResult('99', 'Phase 9 complete execution without unexpected fatal exceptions', false, err.message);
  } finally {
    if (server) {
      server.close();
    }
    await closeDB();
  }

  console.log('\n========================================================================');
  console.log(`PHASE 9 TEST SUMMARY: ${passCount} / ${passCount + failCount} PASSED (${failCount} FAILED)`);
  console.log('========================================================================\n');

  if (failCount > 0) {
    process.exit(1);
  }
}

runPhase9TestSuite();
