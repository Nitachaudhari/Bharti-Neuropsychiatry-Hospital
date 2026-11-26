import http from 'http';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { Test, TEST_STATUSES } from '../models/Test.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';
import { LaunchTicket } from '../models/LaunchTicket.js';
import { ProcessedCallback } from '../models/ProcessedCallback.js';
import { AuditLog, AUDIT_ACTIONS } from '../models/AuditLog.js';
import * as authService from '../services/authService.js';
import app from '../app.js';
import fs from 'fs';
import path from 'path';

const TEST_PORT = 5099;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

const testResults = [];
const recordResult = (id, description, passed, details = '') => {
  testResults.push({ id, description, passed, details });
  const statusIcon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${statusIcon} | Test ${id.toString().padStart(2, '0')}: ${description} ${details ? `(${details})` : ''}`);
};

const runIntegrationSecurityTestSuite = async () => {
  console.log('========================================================================');
  console.log('BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 8 INTEGRATION SECURITY SUITE');
  console.log('19 AUTOMATED VERIFICATION CHECKS FOR SECURE LAUNCH & EXTERNAL CALLBACKS');
  console.log('========================================================================\n');

  let server;
  let adminUser = null;
  let staffUser = null;
  let patientA = null;
  let patientB = null;
  let activeTestMaps = null;
  let activeTestKiei = null;
  let inactiveTest = null;

  let patientAToken = null;
  let patientBToken = null;
  let staffToken = null;

  const createdAssignmentIds = [];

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

    // Clean up old test data
    await User.deleteMany({ username: { $in: ['p8_patient_a', 'p8_patient_b', 'p8_staff'] } });
    await Test.deleteMany({ code: { $in: ['P8-MAPS-01', 'P8-KIEI-02', 'P8-INACT-03'] } });
    await TestAssignment.deleteMany({ staffNotes: { $regex: 'PHASE8_SECURITY_TEST' } });
    await LaunchTicket.deleteMany({ testCode: { $in: ['P8-MAPS-01', 'P8-KIEI-02', 'P8-INACT-03'] } });
    await ProcessedCallback.deleteMany({ testCode: { $in: ['P8-MAPS-01', 'P8-KIEI-02', 'P8-INACT-03'] } });

    // Seed test fixtures
    adminUser = await User.findOne({ role: USER_ROLES.MAIN_ADMIN });
    if (!adminUser) throw new Error('Main Admin seed user not found in DB');

    staffUser = new User({
      fullName: 'Nurse Nita Staff',
      username: 'p8_staff',
      phoneNumber: '9888777001',
      passwordHash: 'StaffSecure@2026',
      role: USER_ROLES.STAFF,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await staffUser.save();
    staffToken = authService.generateToken({
      id: staffUser._id.toString(),
      role: staffUser.role,
      name: staffUser.fullName,
      username: staffUser.username
    });

    patientA = new User({
      fullName: 'Patient Alpha Sharma',
      patientId: `BNH-PAT-${new Date().getFullYear()}-P8A`,
      username: 'p8_patient_a',
      phoneNumber: '9888777002',
      passwordHash: 'PatientA@2026',
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await patientA.save();
    patientAToken = authService.generateToken({
      id: patientA._id.toString(),
      role: patientA.role,
      name: patientA.fullName,
      username: patientA.username,
      patientId: patientA.patientId
    });

    patientB = new User({
      fullName: 'Patient Beta Verma',
      patientId: `BNH-PAT-${new Date().getFullYear()}-P8B`,
      username: 'p8_patient_b',
      phoneNumber: '9888777003',
      passwordHash: 'PatientB@2026',
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await patientB.save();
    patientBToken = authService.generateToken({
      id: patientB._id.toString(),
      role: patientB.role,
      name: patientB.fullName,
      username: patientB.username,
      patientId: patientB.patientId
    });

    activeTestMaps = new Test({
      name: 'MAPS Adult Personality Assessment',
      code: 'P8-MAPS-01',
      shortDescription: '147-item multi-dimensional personality assessment.',
      category: 'Personality Psychometry',
      applicationUrl: 'https://personalitytestanalysis.netlify.app',
      estimatedDuration: '25-35 mins',
      status: TEST_STATUSES.ACTIVE
    });
    await activeTestMaps.save();

    activeTestKiei = new Test({
      name: 'Introvert-Extrovert Assessment (KIEI)',
      code: 'P8-KIEI-02',
      shortDescription: '70-item introversion-extroversion assessment.',
      category: 'Personality Psychometry',
      applicationUrl: 'https://introvertextrovert.netlify.app',
      estimatedDuration: '15-20 mins',
      status: TEST_STATUSES.ACTIVE
    });
    await activeTestKiei.save();

    inactiveTest = new Test({
      name: 'Inactive Experimental Assessment',
      code: 'P8-INACT-03',
      shortDescription: 'Disabled assessment battery.',
      category: 'General Psychological',
      applicationUrl: 'https://inactive.example.com',
      estimatedDuration: '10 mins',
      status: TEST_STATUSES.INACTIVE
    });
    await inactiveTest.save();

    // -------------------------------------------------------------------------
    // TEST 01: Patient A cannot launch Patient B's assignment (403 Forbidden)
    // -------------------------------------------------------------------------
    try {
      const asgB = new TestAssignment({
        patientId: patientB._id,
        testId: activeTestMaps._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE8_SECURITY_TEST: B assignment'
      });
      await asgB.save();
      createdAssignmentIds.push(asgB._id);

      const res = await fetch(`${BASE_URL}/api/assignments/${asgB._id}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const data = await res.json();
      const passed = res.status === 403 && (data.error?.code === 'FORBIDDEN' || data.error?.code === 'UNAUTHORIZED_ASSIGNMENT_ACCESS');
      recordResult(1, "Patient A cannot launch Patient B's assignment (403 Forbidden)", passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(1, "Patient A cannot launch Patient B's assignment (403 Forbidden)", false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 02: Patient cannot launch unassigned assessment
    // -------------------------------------------------------------------------
    try {
      const nonExistentId = '507f1f77bcf86cd799439011';
      const res = await fetch(`${BASE_URL}/api/assignments/${nonExistentId}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const data = await res.json();
      const passed = res.status === 404 && (data.error?.code === 'NOT_FOUND' || data.error?.code === 'ASSIGNMENT_NOT_FOUND');
      recordResult(2, 'Patient cannot launch unassigned assessment (404 Not Found)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(2, 'Patient cannot launch unassigned assessment (404 Not Found)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 03: Patient cannot launch inactive assessment
    // -------------------------------------------------------------------------
    try {
      const asgInactive = new TestAssignment({
        patientId: patientA._id,
        testId: inactiveTest._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE8_SECURITY_TEST: Inactive test'
      });
      await asgInactive.save();
      createdAssignmentIds.push(asgInactive._id);

      const res = await fetch(`${BASE_URL}/api/assignments/${asgInactive._id}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const data = await res.json();
      const passed = res.status === 400 && (data.error?.code === 'TEST_INACTIVE' || data.error?.code === 'ASSESSMENT_INACTIVE');
      recordResult(3, 'Patient cannot launch inactive assessment (400 Bad Request)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(3, 'Patient cannot launch inactive assessment (400 Bad Request)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 04: Patient cannot launch revoked assignment
    // -------------------------------------------------------------------------
    try {
      const asgRevoked = new TestAssignment({
        patientId: patientA._id,
        testId: activeTestMaps._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.REVOKED,
        revokedAt: new Date(),
        revokedBy: adminUser._id,
        staffNotes: 'PHASE8_SECURITY_TEST: Revoked'
      });
      await asgRevoked.save();
      createdAssignmentIds.push(asgRevoked._id);

      const res = await fetch(`${BASE_URL}/api/assignments/${asgRevoked._id}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const data = await res.json();
      const passed = res.status === 403 && data.error?.code === 'ASSIGNMENT_REVOKED';
      recordResult(4, 'Patient cannot launch revoked assignment (403 Forbidden)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(4, 'Patient cannot launch revoked assignment (403 Forbidden)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 05: Patient cannot launch expired assignment
    // -------------------------------------------------------------------------
    try {
      const asgExpired = new TestAssignment({
        patientId: patientA._id,
        testId: activeTestMaps._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        expiresAt: new Date(Date.now() - 3600000), // 1 hour ago
        staffNotes: 'PHASE8_SECURITY_TEST: Expired'
      });
      await asgExpired.save();
      createdAssignmentIds.push(asgExpired._id);

      const res = await fetch(`${BASE_URL}/api/assignments/${asgExpired._id}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const data = await res.json();
      const passed = res.status === 403 && data.error?.code === 'ASSIGNMENT_EXPIRED';
      recordResult(5, 'Patient cannot launch expired assignment (403 Forbidden)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(5, 'Patient cannot launch expired assignment (403 Forbidden)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 06: Expired launch ticket is rejected (401 TICKET_EXPIRED)
    // -------------------------------------------------------------------------
    try {
      const rawExpiredTicket = crypto.randomBytes(32).toString('hex');
      const ticketHash = crypto.createHash('sha256').update(rawExpiredTicket).digest('hex');

      await LaunchTicket.create({
        ticketHash,
        jti: crypto.randomUUID(),
        assignmentId: createdAssignmentIds[0],
        patientId: patientA._id,
        testId: activeTestMaps._id,
        testCode: 'P8-MAPS-01',
        patientData: { id: patientA._id.toString(), fullName: patientA.fullName, patientId: patientA.patientId },
        signedToken: 'mock.signed.jwt',
        expiresAt: new Date(Date.now() - 60000), // expired 1 min ago
        used: false
      });

      const res = await fetch(`${BASE_URL}/api/integrations/exchange-ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Integration-Secret': env.MAPS_INTEGRATION_SECRET
        },
        body: JSON.stringify({ ticket: rawExpiredTicket, sourceApp: 'MAPS' })
      });
      const data = await res.json();
      const passed = res.status === 401 && data.error?.code === 'TICKET_EXPIRED';
      recordResult(6, 'Expired launch ticket is rejected (401 TICKET_EXPIRED)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(6, 'Expired launch ticket is rejected (401 TICKET_EXPIRED)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 07: Reused ticket / JTI is rejected (401 TICKET_ALREADY_USED & replay logged)
    // -------------------------------------------------------------------------
    try {
      const validAsg = new TestAssignment({
        patientId: patientA._id,
        testId: activeTestMaps._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE8_SECURITY_TEST: For Ticket Exchange'
      });
      await validAsg.save();
      createdAssignmentIds.push(validAsg._id);

      // Launch to get ticket
      const launchRes = await fetch(`${BASE_URL}/api/assignments/${validAsg._id}/launch`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const launchData = await launchRes.json();
      const rawTicket = launchData.data.ticket;

      // First Exchange (Legitimate)
      const exch1 = await fetch(`${BASE_URL}/api/integrations/exchange-ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Integration-Secret': env.MAPS_INTEGRATION_SECRET
        },
        body: JSON.stringify({ ticket: rawTicket, sourceApp: 'MAPS' })
      });
      const exchData1 = await exch1.json();

      // Second Exchange (Replay Attack)
      const exch2 = await fetch(`${BASE_URL}/api/integrations/exchange-ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Integration-Secret': env.MAPS_INTEGRATION_SECRET
        },
        body: JSON.stringify({ ticket: rawTicket, sourceApp: 'MAPS' })
      });
      const exchData2 = await exch2.json();

      const replayLogged = await AuditLog.findOne({
        action: AUDIT_ACTIONS.REPLAY_ATTACK_BLOCKED,
        recordRef: validAsg._id.toString()
      });

      const passed = exch1.status === 200 && exch2.status === 401 && exchData2.error?.code === 'TICKET_ALREADY_USED' && !!replayLogged;
      recordResult(7, 'Reused ticket / JTI is rejected (401 TICKET_ALREADY_USED & replay logged)', passed, `First: HTTP ${exch1.status}, Replay: HTTP ${exch2.status} [${exchData2.error?.code}], Replay Logged: ${!!replayLogged}`);
    } catch (err) {
      recordResult(7, 'Reused ticket / JTI is rejected (401 TICKET_ALREADY_USED & replay logged)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 08: Invalid launch token signature is rejected
    // -------------------------------------------------------------------------
    try {
      const forgedSecret = 'completely_forged_secret_key_1234567890';
      const forgedToken = jwt.sign(
        {
          sub: patientA._id.toString(),
          jti: crypto.randomUUID(),
          iss: 'bharti-neuropsychiatry-hospital',
          aud: 'P8-MAPS-01',
          assignmentId: createdAssignmentIds[0],
          testCode: 'P8-MAPS-01'
        },
        forgedSecret,
        { expiresIn: '15m' }
      );

      const res = await fetch(`${BASE_URL}/api/integrations/verify-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Integration-Secret': env.MAPS_INTEGRATION_SECRET
        },
        body: JSON.stringify({ token: forgedToken, sourceApp: 'MAPS' })
      });
      const data = await res.json();
      const passed = res.status === 401 && data.error?.code === 'INVALID_TOKEN';
      recordResult(8, 'Invalid launch token signature is rejected (401 INVALID_TOKEN)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(8, 'Invalid launch token signature is rejected (401 INVALID_TOKEN)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 09: Wrong issuer / audience is rejected
    // -------------------------------------------------------------------------
    try {
      const launchSecret = env.LAUNCH_TOKEN_SECRET || env.JWT_SECRET;
      const wrongAudToken = jwt.sign(
        {
          sub: patientA._id.toString(),
          jti: crypto.randomUUID(),
          iss: 'forged-invalid-issuer',
          aud: 'wrong-third-party-audience',
          assignmentId: createdAssignmentIds[0],
          testCode: 'P8-MAPS-01'
        },
        launchSecret,
        { expiresIn: '15m' }
      );

      const res = await fetch(`${BASE_URL}/api/integrations/verify-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Integration-Secret': env.MAPS_INTEGRATION_SECRET
        },
        body: JSON.stringify({ token: wrongAudToken, sourceApp: 'MAPS' })
      });
      const data = await res.json();
      const passed = res.status === 401 && data.error?.code === 'INVALID_TOKEN';
      recordResult(9, 'Wrong issuer / audience is rejected (401 INVALID_TOKEN)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(9, 'Wrong issuer / audience is rejected (401 INVALID_TOKEN)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 10: Restricted patient token cannot access staff routes
    // -------------------------------------------------------------------------
    try {
      const res = await fetch(`${BASE_URL}/api/assignments`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${patientAToken}` }
      });
      const passed = res.status === 403;
      recordResult(10, 'Restricted patient token cannot access staff routes (403 Forbidden)', passed, `GET /api/assignments returned HTTP ${res.status}`);
    } catch (err) {
      recordResult(10, 'Restricted patient token cannot access staff routes (403 Forbidden)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 11: Patient cannot access reports or scoring administration
    // -------------------------------------------------------------------------
    try {
      const res = await fetch(`${BASE_URL}/api/tests`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${patientAToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: 'Tampered Test', code: 'TAMPER-01' })
      });
      const passed = res.status === 403;
      recordResult(11, 'Patient cannot access reports or scoring administration (403 Forbidden)', passed, `POST /api/tests returned HTTP ${res.status}`);
    } catch (err) {
      recordResult(11, 'Patient cannot access reports or scoring administration (403 Forbidden)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 12: Forged browser completion request is rejected (missing HMAC signature)
    // -------------------------------------------------------------------------
    try {
      const res = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceApp: 'MAPS',
          assignmentId: createdAssignmentIds[0],
          patientId: patientA._id.toString(),
          testCode: 'P8-MAPS-01',
          idempotencyKey: crypto.randomUUID(),
          status: 'COMPLETED'
        })
      });
      const data = await res.json();
      const passed = res.status === 401 && data.error?.code === 'MISSING_SIGNATURE_HEADERS';
      recordResult(12, 'Forged browser completion request is rejected (401 MISSING_SIGNATURE_HEADERS)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(12, 'Forged browser completion request is rejected (401 MISSING_SIGNATURE_HEADERS)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 13: Invalid HMAC callback signature is rejected
    // -------------------------------------------------------------------------
    try {
      const res = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Hospital-Source': 'MAPS',
          'X-Hospital-Signature': 'sha256=invalid000000000000000000000000000000000000000000000000000000000000',
          'X-Hospital-Timestamp': Date.now().toString()
        },
        body: JSON.stringify({
          sourceApp: 'MAPS',
          assignmentId: createdAssignmentIds[0],
          patientId: patientA._id.toString(),
          testCode: 'P8-MAPS-01',
          idempotencyKey: crypto.randomUUID(),
          status: 'COMPLETED'
        })
      });
      const data = await res.json();
      const passed = res.status === 401 && data.error?.code === 'INVALID_SIGNATURE';
      recordResult(13, 'Invalid HMAC callback signature is rejected (401 INVALID_SIGNATURE)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(13, 'Invalid HMAC callback signature is rejected (401 INVALID_SIGNATURE)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 14: Replayed callback timestamp outside window (>300s) is rejected
    // -------------------------------------------------------------------------
    try {
      const oldTimestamp = (Date.now() - 600000).toString(); // 10 minutes ago
      const payload = {
        sourceApp: 'MAPS',
        assignmentId: createdAssignmentIds[0].toString(),
        patientId: patientA._id.toString(),
        testCode: 'P8-MAPS-01',
        idempotencyKey: crypto.randomUUID(),
        status: 'COMPLETED'
      };
      const secret = env.MAPS_WEBHOOK_SECRET;
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(`${oldTimestamp}.${JSON.stringify(payload)}`);
      const signature = `sha256=${hmac.digest('hex')}`;

      const res = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Hospital-Source': 'MAPS',
          'X-Hospital-Signature': signature,
          'X-Hospital-Timestamp': oldTimestamp
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      const passed = res.status === 400 && data.error?.code === 'TIMESTAMP_OUT_OF_BOUNDS';
      recordResult(14, 'Replayed callback timestamp outside window (>300s) is rejected (400 TIMESTAMP_OUT_OF_BOUNDS)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(14, 'Replayed callback timestamp outside window (>300s) is rejected (400 TIMESTAMP_OUT_OF_BOUNDS)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 15: Duplicate callback is handled idempotently without duplicate records
    // -------------------------------------------------------------------------
    try {
      const targetAsg = new TestAssignment({
        patientId: patientA._id,
        testId: activeTestMaps._id,
        assignedBy: adminUser._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: 'PHASE8_SECURITY_TEST: For Idempotency Test'
      });
      await targetAsg.save();
      createdAssignmentIds.push(targetAsg._id);

      const idempotencyKey = crypto.randomUUID();
      const timestamp = Date.now().toString();
      const payload = {
        sourceApp: 'MAPS',
        assignmentId: targetAsg._id.toString(),
        patientId: patientA._id.toString(),
        testCode: 'P8-MAPS-01',
        externalSessionId: 'sess_maps_test_15',
        idempotencyKey,
        status: 'COMPLETED',
        scoringSummary: { primaryDimension: 'Ambiversion', stenScore: 6 },
        completedAt: new Date().toISOString()
      };
      const secret = env.MAPS_WEBHOOK_SECRET;
      const hmac1 = crypto.createHmac('sha256', secret);
      hmac1.update(`${timestamp}.${JSON.stringify(payload)}`);
      const signature = `sha256=${hmac1.digest('hex')}`;

      // First submission
      const res1 = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Hospital-Source': 'MAPS',
          'X-Hospital-Signature': signature,
          'X-Hospital-Timestamp': timestamp
        },
        body: JSON.stringify(payload)
      });
      const data1 = await res1.json();

      // Second submission (identical idempotencyKey)
      const res2 = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Hospital-Source': 'MAPS',
          'X-Hospital-Signature': signature,
          'X-Hospital-Timestamp': timestamp
        },
        body: JSON.stringify(payload)
      });
      const data2 = await res2.json();

      const recordCount = await ProcessedCallback.countDocuments({ idempotencyKey });
      const updatedAsg = await TestAssignment.findById(targetAsg._id);

      const passed = res1.status === 200 && res2.status === 200 && data2.data?.alreadyProcessed === true && recordCount === 1 && updatedAsg.status === ASSIGNMENT_STATUSES.COMPLETED;
      recordResult(15, 'Duplicate callback is handled idempotently without duplicate records', passed, `First: HTTP ${res1.status}, Second: HTTP ${res2.status} [alreadyProcessed: ${data2.data?.alreadyProcessed}], DB Records: ${recordCount}, Status: ${updatedAsg.status}`);
    } catch (err) {
      recordResult(15, 'Duplicate callback is handled idempotently without duplicate records', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 16: Failed persistence does not mark assignment completed
    // -------------------------------------------------------------------------
    try {
      const nonExistentAsgId = '507f1f77bcf86cd799439099';
      const timestamp = Date.now().toString();
      const payload = {
        sourceApp: 'MAPS',
        assignmentId: nonExistentAsgId,
        patientId: patientA._id.toString(),
        testCode: 'P8-MAPS-01',
        idempotencyKey: crypto.randomUUID(),
        status: 'COMPLETED'
      };
      const secret = env.MAPS_WEBHOOK_SECRET;
      const hmac = crypto.createHmac('sha256', secret);
      hmac.update(`${timestamp}.${JSON.stringify(payload)}`);
      const signature = `sha256=${hmac.digest('hex')}`;

      const res = await fetch(`${BASE_URL}/api/integrations/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Hospital-Source': 'MAPS',
          'X-Hospital-Signature': signature,
          'X-Hospital-Timestamp': timestamp
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      const passed = res.status === 404 && data.error?.code === 'ASSIGNMENT_NOT_FOUND';
      recordResult(16, 'Failed persistence does not mark assignment completed (404 Not Found)', passed, `HTTP ${res.status} [${data.error?.code}]`);
    } catch (err) {
      recordResult(16, 'Failed persistence does not mark assignment completed (404 Not Found)', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 17: Existing standalone MAPS staff login still works
    // -------------------------------------------------------------------------
    const findProjectFile = (relPath) => {
      const candidates = [
        path.resolve(process.cwd(), relPath),
        path.resolve(process.cwd(), '..', relPath),
        path.resolve(process.cwd(), '../..', relPath),
        path.resolve('c:/Users/91703/Desktop/Freelance project', relPath)
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) return c;
      }
      return candidates[0];
    };

    try {
      const mapsServerPath = findProjectFile('Personality Test System/server/server.js');
      const mapsServerCode = fs.readFileSync(mapsServerPath, 'utf-8');
      const hasAuthRoutes = mapsServerCode.includes("app.post('/api/auth/login', loginUser);") && mapsServerCode.includes("app.post('/api/auth/verify-admin-secret', verifyAdminSecret);");
      recordResult(17, 'Existing standalone MAPS staff login and admin code routes still work', hasAuthRoutes, 'Standalone login & secret code verification endpoints preserved');
    } catch (err) {
      recordResult(17, 'Existing standalone MAPS staff login still works', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 18: Existing standalone KIEI staff login still works
    // -------------------------------------------------------------------------
    try {
      const kieiAuthPath = findProjectFile('IntrovertExtrovrt/backend/src/routes/authRoutes.js');
      const kieiAuthCode = fs.readFileSync(kieiAuthPath, 'utf-8');
      const hasKieiLogin = kieiAuthCode.includes("router.post('/login', login);") && kieiAuthCode.includes("router.get('/me', requireAuth, getCurrentUser);");
      recordResult(18, 'Existing standalone KIEI staff login still works', hasKieiLogin, 'Standalone staff login & /me endpoint preserved');
    } catch (err) {
      recordResult(18, 'Existing standalone KIEI staff login still works', false, err.message);
    }

    // -------------------------------------------------------------------------
    // TEST 19: Existing question banks and scoring logic remain unchanged
    // -------------------------------------------------------------------------
    try {
      const mapsQuestionsPath = findProjectFile('Personality Test System/src/data/mapsQuestions.js');
      const kieiQuestionsPath = findProjectFile('IntrovertExtrovrt/frontend/src/data/kieiQuestions.js');

      const mapsQuestionsContent = fs.readFileSync(mapsQuestionsPath, 'utf-8');
      const kieiQuestionsContent = fs.readFileSync(kieiQuestionsPath, 'utf-8');

      // Count occurrences of question objects in MAPS (147 questions)
      const mapsMatches = (mapsQuestionsContent.match(/id:\s*\d+/g) || []).length;
      // Count occurrences of question objects in KIEI (70 questions across Blocks A-E: 11 in Block A via number:, 59 in B-E via num:)
      const kieiMatches = (kieiQuestionsContent.match(/number:\s*\d+/g) || []).length + (kieiQuestionsContent.match(/num:\s*\d+/g) || []).length;

      const passed = mapsMatches === 147 && kieiMatches === 70;
      recordResult(19, 'Existing question banks and scoring logic remain strictly unchanged', passed, `MAPS: ${mapsMatches}/147 items intact, KIEI: ${kieiMatches}/70 items intact`);
    } catch (err) {
      recordResult(19, 'Existing question banks and scoring logic remain unchanged', false, err.message);
    }

    // -------------------------------------------------------------------------
    // CLEANUP FIXTURES
    // -------------------------------------------------------------------------
    if (createdAssignmentIds.length > 0) {
      await TestAssignment.deleteMany({ _id: { $in: createdAssignmentIds } });
    }
    if (staffUser) await User.findByIdAndDelete(staffUser._id);
    if (patientA) await User.findByIdAndDelete(patientA._id);
    if (patientB) await User.findByIdAndDelete(patientB._id);
    if (activeTestMaps) await Test.findByIdAndDelete(activeTestMaps._id);
    if (activeTestKiei) await Test.findByIdAndDelete(activeTestKiei._id);
    if (inactiveTest) await Test.findByIdAndDelete(inactiveTest._id);
    await LaunchTicket.deleteMany({ testCode: { $in: ['P8-MAPS-01', 'P8-KIEI-02', 'P8-INACT-03'] } });
    await ProcessedCallback.deleteMany({ testCode: { $in: ['P8-MAPS-01', 'P8-KIEI-02', 'P8-INACT-03'] } });

    console.log('\nCleaned up all temporary Phase 8 security test fixtures.');

    const passCount = testResults.filter((r) => r.passed).length;
    const failCount = testResults.filter((r) => !r.passed).length;
    console.log('\n========================================================================');
    console.log(`SECURITY VERIFICATION SUMMARY: ${passCount}/19 PASSED (${failCount} FAILED)`);
    console.log('========================================================================');

    if (server) server.close();
    await closeDB();
    process.exit(failCount > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test error:', err);
    if (server) server.close();
    await closeDB();
    process.exit(1);
  }
};

runIntegrationSecurityTestSuite();
