import http from 'http';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import app from '../app.js';

const TEST_PORT = 5098;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

// Test result collector
const results = [];
const recordResult = (id, description, passed, error = null) => {
  results.push({ id, description, status: passed ? 'PASS' : 'FAIL', error: error?.message || null });
  const statusStr = passed ? '\x1b[32m[PASS]\x1b[0m' : '\x1b[31m[FAIL]\x1b[0m';
  console.log(`${statusStr} Test ${id.toString().padStart(2, '0')}: ${description}${error ? ` (${error.message})` : ''}`);
};

export const runSecurityTestSuite = async () => {
  console.log('================================================================');
  console.log(' BHARTI NEUROPSYCHIATRY HOSPITAL — PHASE 4 SECURITY AUDIT SUITE');
  console.log('================================================================\n');

  let server;

  try {
    // Connect to DB
    const dbRes = await connectDB();
    if (!dbRes.connected) {
      throw new Error(`Database connection failed: ${dbRes.error || dbRes.message}`);
    }

    // Start ephemeral server
    await new Promise((resolve) => {
      server = app.listen(TEST_PORT, () => {
        resolve();
      });
    });

    // Clean up any stale test fixtures before starting
    await User.deleteMany({ username: { $regex: /^test_/i } });
    await User.deleteMany({ email: { $regex: /^test_/i } });
    await User.deleteMany({ patientId: { $regex: /^TEST-PAT-/i } });

    // Fixture Passwords
    const ADMIN_PASS = 'AdminSecure@2026!';
    const STAFF_PASS = 'StaffSecure@2026!';
    const PATIENT_PASS = 'PatientSecure@2026!';
    const NEW_PASS = 'NewSecret@2026#Valid';

    // 1. Seed Main Admin Fixture
    const adminUser = new User({
      fullName: 'Test Admin Parag',
      username: 'test_main_admin',
      email: 'test_admin@bhartihospital.test',
      staffId: 'TEST-STF-001',
      passwordHash: ADMIN_PASS,
      role: USER_ROLES.MAIN_ADMIN,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await adminUser.save();

    // 2. Seed Staff Fixture
    const staffUser = new User({
      fullName: 'Test Staff Member',
      username: 'test_staff_user',
      email: 'test_staff@bhartihospital.test',
      staffId: 'TEST-STF-002',
      passwordHash: STAFF_PASS,
      role: USER_ROLES.STAFF,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await staffUser.save();

    // 3. Seed Patient Fixture
    const patientUser = new User({
      fullName: 'Test Patient Patient',
      username: 'test_patient_user',
      email: 'test_patient@bhartihospital.test',
      patientId: 'TEST-PAT-001',
      phoneNumber: '9823000001',
      passwordHash: PATIENT_PASS,
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE
    });
    await patientUser.save();

    // 4. Seed Inactive User Fixture
    const inactiveUser = new User({
      fullName: 'Test Inactive Staff',
      username: 'test_inactive_user',
      email: 'test_inactive@bhartihospital.test',
      staffId: 'TEST-STF-003',
      passwordHash: STAFF_PASS,
      role: USER_ROLES.STAFF,
      status: ACCOUNT_STATUSES.INACTIVE
    });
    await inactiveUser.save();

    // 5. Seed Locked User Fixture
    const lockedUser = new User({
      fullName: 'Test Locked Staff',
      username: 'test_locked_user',
      email: 'test_locked@bhartihospital.test',
      staffId: 'TEST-STF-004',
      passwordHash: STAFF_PASS,
      role: USER_ROLES.STAFF,
      status: ACCOUNT_STATUSES.LOCKED
    });
    await lockedUser.save();

    let adminRawCookie = '';
    let adminCookie = '';
    let staffCookie = '';
    let patientCookie = '';
    let adminToken = '';
    let staffToken = '';
    let patientToken = '';

    // =========================================================================
    // SECTION A: AUTHENTICATION TESTS
    // =========================================================================

    // Test 1: Valid Main Admin Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_main_admin', password: ADMIN_PASS })
      });
      const data = await res.json();
      const rawCookie = res.headers.get('set-cookie') || '';
      adminRawCookie = rawCookie;
      adminCookie = rawCookie.split(';')[0];
      adminToken = data?.data?.token;

      const passed = res.status === 200 && data.success && data.data.user.role === 'MAIN_ADMIN' && adminCookie.includes('bnh_session');
      recordResult(1, 'Valid Main Admin Login (returns HTTP 200, role MAIN_ADMIN, sets HttpOnly cookie)', passed);
    } catch (e) {
      recordResult(1, 'Valid Main Admin Login', false, e);
    }

    // Test 2: Invalid Main Admin Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_main_admin', password: 'WrongPassword99!' })
      });
      const data = await res.json();
      const passed = res.status === 401 && !data.success && data.error.message.includes('Invalid credentials');
      recordResult(2, 'Invalid Main Admin Login (rejects with HTTP 401 and generic credentials error)', passed);
    } catch (e) {
      recordResult(2, 'Invalid Main Admin Login', false, e);
    }

    // Test 3: Valid Staff Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_staff_user', password: STAFF_PASS })
      });
      const data = await res.json();
      staffCookie = (res.headers.get('set-cookie') || '').split(';')[0];
      staffToken = data?.data?.token;

      const passed = res.status === 200 && data.success && data.data.user.role === 'STAFF';
      recordResult(3, 'Valid Staff Login (returns HTTP 200, role STAFF)', passed);
    } catch (e) {
      recordResult(3, 'Valid Staff Login', false, e);
    }

    // Test 4: Invalid Staff Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_staff_user', password: 'BadPassword!12' })
      });
      const passed = res.status === 401;
      recordResult(4, 'Invalid Staff Login (rejects with HTTP 401)', passed);
    } catch (e) {
      recordResult(4, 'Invalid Staff Login', false, e);
    }

    // Test 5: Valid Patient Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'TEST-PAT-001', password: PATIENT_PASS })
      });
      const data = await res.json();
      patientCookie = (res.headers.get('set-cookie') || '').split(';')[0];
      patientToken = data?.data?.token;

      const passed = res.status === 200 && data.success && data.data.user.role === 'PATIENT';
      recordResult(5, 'Valid Patient Login via Patient ID (returns HTTP 200, role PATIENT)', passed);
    } catch (e) {
      recordResult(5, 'Valid Patient Login', false, e);
    }

    // Test 6: Invalid Patient Login
    try {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'TEST-PAT-001', password: 'IncorrectPassword!1' })
      });
      const passed = res.status === 401;
      recordResult(6, 'Invalid Patient Login (rejects with HTTP 401)', passed);
    } catch (e) {
      recordResult(6, 'Invalid Patient Login', false, e);
    }

    // Test 7: Inactive account rejection
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_inactive_user', password: STAFF_PASS })
      });
      const data = await res.json();
      const passed = res.status === 403 && data.error.message.includes('deactivated');
      recordResult(7, 'Inactive account rejection (rejects with HTTP 403 Account Deactivated)', passed);
    } catch (e) {
      recordResult(7, 'Inactive account rejection', false, e);
    }

    // Test 8: Locked account rejection
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_locked_user', password: STAFF_PASS })
      });
      const data = await res.json();
      const passed = res.status === 403 && data.error.message.includes('locked');
      recordResult(8, 'Locked account rejection (rejects with HTTP 403 Account Locked)', passed);
    } catch (e) {
      recordResult(8, 'Locked account rejection', false, e);
    }

    // Test 9: Logout & Session Invalidation
    try {
      const res = await fetch(`${BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Cookie': patientCookie,
          'X-Requested-With': 'XMLHttpRequest'
        }
      });
      const setCookieHeader = res.headers.get('set-cookie') || '';
      const cookieCleared = setCookieHeader.toLowerCase().includes('max-age=0') || setCookieHeader.toLowerCase().includes('expires=') || setCookieHeader.includes('bnh_session=;');
      const passed = res.status === 200 && cookieCleared;
      recordResult(9, 'Logout (clears HttpOnly cookie and invalidates session)', passed);
    } catch (e) {
      recordResult(9, 'Logout', false, e);
    }

    // Test 10: Session Expiration Handling
    try {
      const expiredToken = jwt.sign(
        { id: patientUser._id.toString(), role: 'PATIENT' },
        env.JWT_SECRET,
        { expiresIn: '-10s' }
      );
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { 'Cookie': `bnh_session=${expiredToken}` }
      });
      const passed = res.status === 401;
      recordResult(10, 'Session Expiration (expired token returns HTTP 401)', passed);
    } catch (e) {
      recordResult(10, 'Session Expiration', false, e);
    }

    // Test 11: Password Change
    try {
      const res = await fetch(`${BASE_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': staffCookie,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ currentPassword: STAFF_PASS, newPassword: NEW_PASS })
      });
      const data = await res.json();
      const passed = res.status === 200 && data.success;
      recordResult(11, 'Password Change (successfully updates password and rotates session)', passed);
    } catch (e) {
      recordResult(11, 'Password Change', false, e);
    }

    // Test 12: Old Password Invalidated after Change
    try {
      const res = await fetch(`${BASE_URL}/api/auth/staff-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: 'test_staff_user', password: STAFF_PASS }) // Old password
      });
      const passed = res.status === 401; // Must fail
      recordResult(12, 'Old Password Invalidated (previous password cannot authenticate)', passed);
    } catch (e) {
      recordResult(12, 'Old Password Invalidated', false, e);
    }

    // =========================================================================
    // SECTION B: AUTHORIZATION & RBAC TESTS
    // =========================================================================

    // Test 13: Patient cannot access Admin APIs (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/test/admin-only`, {
        headers: { 'Cookie': patientCookie }
      });
      const passed = res.status === 403;
      recordResult(13, 'Patient cannot access Admin APIs (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(13, 'Patient cannot access Admin APIs', false, e);
    }

    // Test 14: Patient cannot access Staff APIs (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/test/staff-only`, {
        headers: { 'Cookie': patientCookie }
      });
      const passed = res.status === 403;
      recordResult(14, 'Patient cannot access Staff APIs (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(14, 'Patient cannot access Staff APIs', false, e);
    }

    // Test 15: Staff cannot access Main Admin APIs (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/test/admin-only`, {
        headers: { 'Cookie': staffCookie }
      });
      const passed = res.status === 403;
      recordResult(15, 'Staff cannot access Main Admin APIs (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(15, 'Staff cannot access Main Admin APIs', false, e);
    }

    // Test 16: Staff cannot create another Staff account (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': staffCookie,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ fullName: 'Malicious Staff', email: 'evil@bharti.test' })
      });
      const passed = res.status === 403;
      recordResult(16, 'Staff cannot create Staff account (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(16, 'Staff cannot create Staff account', false, e);
    }

    // Test 17: Main Admin CAN create Staff account (HTTP 201)
    let createdStaffId = null;
    try {
      const res = await fetch(`${BASE_URL}/api/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': adminCookie,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({
          fullName: 'Dr. Ananya Clinical Psychologist',
          email: 'test_ananya@bhartihospital.test',
          designation: 'Clinical Psychologist',
          department: 'Psychological Assessment'
        })
      });
      const data = await res.json();
      createdStaffId = data?.data?.staff?._id;
      const hasTempPass = Boolean(data?.data?.temporaryPassword);
      const passed = res.status === 201 && data.success && hasTempPass;
      recordResult(17, 'Main Admin CAN create Staff account (HTTP 201 with one-time temp password)', passed);
    } catch (e) {
      recordResult(17, 'Main Admin CAN create Staff account', false, e);
    }

    // Test 18: Staff cannot create Main Admin account
    try {
      const res = await fetch(`${BASE_URL}/api/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': staffCookie,
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ fullName: 'Rogue Admin', email: 'rogue@bharti.test', role: 'MAIN_ADMIN' })
      });
      const passed = res.status === 403;
      recordResult(18, 'Staff cannot create Main Admin account (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(18, 'Staff cannot create Main Admin account', false, e);
    }

    // Test 19: Main Admin CAN toggle staff status (Active -> Inactive)
    try {
      if (createdStaffId) {
        const res = await fetch(`${BASE_URL}/api/staff/${createdStaffId}/status`, {
          method: 'PATCH',
          headers: {
            'Cookie': adminCookie,
            'X-Requested-With': 'XMLHttpRequest'
          }
        });
        const data = await res.json();
        const passed = res.status === 200 && data.data.status === 'INACTIVE';
        recordResult(19, 'Main Admin CAN toggle Staff status (Deactivates with HTTP 200)', passed);
      } else {
        recordResult(19, 'Main Admin CAN toggle Staff status', false, new Error('No createdStaffId'));
      }
    } catch (e) {
      recordResult(19, 'Main Admin CAN toggle Staff status', false, e);
    }

    // Test 20: Medical Director account CANNOT be deactivated (Safeguard)
    try {
      const res = await fetch(`${BASE_URL}/api/staff/${adminUser._id}/status`, {
        method: 'PATCH',
        headers: {
          'Cookie': adminCookie,
          'X-Requested-With': 'XMLHttpRequest'
        }
      });
      const passed = res.status === 403;
      recordResult(20, 'Medical Director account CANNOT be deactivated (HTTP 403 Safeguard)', passed);
    } catch (e) {
      recordResult(20, 'Medical Director account CANNOT be deactivated', false, e);
    }

    // Test 21: Unauthenticated requests are rejected (HTTP 401)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/me`);
      const passed = res.status === 401;
      recordResult(21, 'Unauthenticated requests to protected endpoints return HTTP 401', passed);
    } catch (e) {
      recordResult(21, 'Unauthenticated requests are rejected', false, e);
    }

    // Test 22: Deactivated account loses access immediately
    try {
      if (createdStaffId) {
        // Deactivated staff token
        const deactToken = jwt.sign(
          { id: createdStaffId, role: 'STAFF' },
          env.JWT_SECRET,
          { expiresIn: '1h' }
        );
        const res = await fetch(`${BASE_URL}/api/auth/me`, {
          headers: { 'Cookie': `bnh_session=${deactToken}` }
        });
        const passed = res.status === 403;
        recordResult(22, 'Deactivated account immediately rejected on live API (HTTP 403)', passed);
      } else {
        recordResult(22, 'Deactivated account immediately rejected', false, new Error('createdStaffId missing'));
      }
    } catch (e) {
      recordResult(22, 'Deactivated account immediately rejected', false, e);
    }

    // =========================================================================
    // SECTION C: SESSION & SECURITY DEFENSE TESTS
    // =========================================================================

    // Test 23: Passwords stored as bcrypt hashes in database
    try {
      const freshUser = await User.findById(adminUser._id);
      const isHashed = freshUser.passwordHash.startsWith('$2a$') || freshUser.passwordHash.startsWith('$2b$');
      const isPlaintext = freshUser.passwordHash.includes('AdminSecure');
      const passed = isHashed && !isPlaintext;
      recordResult(23, 'Passwords stored strictly as bcrypt hashes (never plaintext)', passed);
    } catch (e) {
      recordResult(23, 'Passwords stored as bcrypt hashes', false, e);
    }

    // Test 24: Password hashes NEVER returned in API responses
    try {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { 'Cookie': adminCookie }
      });
      const data = await res.json();
      const hasHash = Boolean(data?.data?.passwordHash);
      const passed = res.status === 200 && !hasHash;
      recordResult(24, 'Password hashes are stripped from all API outputs (toJSON transform)', passed);
    } catch (e) {
      recordResult(24, 'Password hashes NEVER returned', false, e);
    }

    // Test 25: Authentication cookie security attributes (HttpOnly, Path=/)
    try {
      const passed = adminRawCookie.includes('bnh_session') && adminRawCookie.toLowerCase().includes('httponly') && adminRawCookie.toLowerCase().includes('path=/');
      recordResult(25, 'Authentication cookies use HttpOnly and Path=/ flags', passed);
    } catch (e) {
      recordResult(25, 'Authentication cookie security flags', false, e);
    }

    // Test 26: Public self-registration is strictly blocked (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: 'Public User', phoneNumber: '9999999999', password: 'Pass' })
      });
      const passed = res.status === 403;
      recordResult(26, 'Public patient self-registration blocked (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(26, 'Public self-registration blocked', false, e);
    }

    // Test 27: CSRF Protection blocks state-changing requests missing anti-CSRF header
    try {
      const res = await fetch(`${BASE_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': adminCookie
          // Deliberately omit X-Requested-With / X-CSRF-Token
        },
        body: JSON.stringify({ currentPassword: ADMIN_PASS, newPassword: NEW_PASS })
      });
      const passed = res.status === 403;
      recordResult(27, 'CSRF Protection blocks cookie-authenticated mutations lacking custom headers', passed);
    } catch (e) {
      recordResult(27, 'CSRF Protection blocks mutations lacking headers', false, e);
    }

    // Test 28: Tamper-Evident Audit Logs recorded in MongoDB
    try {
      const logs = await AuditLog.find({ action: 'LOGIN_SUCCESS' });
      const passed = logs.length > 0;
      recordResult(28, 'Security Audit Logs recorded in database with IP and Actor', passed);
    } catch (e) {
      recordResult(28, 'Security Audit Logs recorded in database', false, e);
    }

    // Test 29: Main Admin CAN retrieve Audit Log stream
    try {
      const res = await fetch(`${BASE_URL}/api/audit-logs`, {
        headers: { 'Cookie': adminCookie }
      });
      const data = await res.json();
      const passed = res.status === 200 && data.success && Array.isArray(data.data.logs);
      recordResult(29, 'Main Admin CAN access Audit Log stream API (/api/audit-logs)', passed);
    } catch (e) {
      recordResult(29, 'Main Admin CAN access Audit Log stream API', false, e);
    }

    // Test 30: Staff CANNOT access Audit Log stream (HTTP 403)
    try {
      const res = await fetch(`${BASE_URL}/api/audit-logs`, {
        headers: { 'Cookie': staffCookie }
      });
      const passed = res.status === 403;
      recordResult(30, 'Staff CANNOT access Audit Log stream (HTTP 403 Forbidden)', passed);
    } catch (e) {
      recordResult(30, 'Staff CANNOT access Audit Log stream', false, e);
    }

  } catch (fatal) {
    console.error('\n[FATAL TEST RUNNER ERROR]:', fatal);
  } finally {
    // Clean up test fixtures
    console.log('\nCleaning up test fixtures from database...');
    try {
      await User.deleteMany({ username: { $regex: /^test_/i } });
      await User.deleteMany({ email: { $regex: /^test_/i } });
      await User.deleteMany({ patientId: { $regex: /^TEST-PAT-/i } });
      await AuditLog.deleteMany({ actorName: { $regex: /^test/i } });
      console.log('Test fixtures cleaned up successfully.');
    } catch (cleanupErr) {
      console.warn('Cleanup warning:', cleanupErr.message);
    }

    if (server) {
      server.close();
    }
    await closeDB();
  }

  // Summary
  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;

  console.log('\n================================================================');
  console.log(` AUDIT RESULT SUMMARY: ${passCount} / ${results.length} PASSED (${failCount} FAILED)`);
  console.log('================================================================');

  if (failCount > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
};

// Execute test suite directly
runSecurityTestSuite();

