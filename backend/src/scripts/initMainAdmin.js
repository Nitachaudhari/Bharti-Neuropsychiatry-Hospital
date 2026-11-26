import readline from 'readline';
import mongoose from 'mongoose';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { AuditLog, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { env } from '../config/environment.js';
import { connectDB, closeDB } from '../config/db.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

// Strong password policy validation
const isStrongPassword = (pwd) => {
  if (!pwd || pwd.length < 8) return false;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd);
  return hasUpper && hasLower && hasNumber && hasSpecial;
};

export const runInitialization = async () => {
  console.log('================================================================');
  console.log(' BHARTI NEUROPSYCHIATRY HOSPITAL — SECURE MAIN ADMIN SETUP');
  console.log('================================================================');

  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Prevent repeated initialization
    const existing = await User.findOne({ role: USER_ROLES.MAIN_ADMIN });
    if (existing) {
      console.error('\n[SECURITY LOCKOUT] A Main Administrator already exists in this database:');
      console.error(`- Name:     ${existing.fullName}`);
      console.error(`- Username: ${existing.username || existing.email}`);
      console.error(`- Staff ID: ${existing.staffId}`);
      console.error('\nFor security compliance, re-initialization of Main Admin is strictly blocked.');
      await closeDB();
      rl.close();
      process.exit(1);
    }

    // 3. Prompt or read configuration
    const defaultName = 'Dr. Parag Keshav Mahajan';
    const defaultEmail = 'dr.parag@bhartineuro.com';
    const defaultUsername = 'dr.parag';

    const envPassword = process.env.ADMIN_SETUP_PASSWORD;
    let password = envPassword;

    let fullName = defaultName;
    let email = defaultEmail;
    let username = defaultUsername;

    if (!envPassword) {
      const inputName = await askQuestion(`Enter Medical Director Full Name [${defaultName}]: `);
      if (inputName.trim()) fullName = inputName.trim();

      const inputEmail = await askQuestion(`Enter Official Email [${defaultEmail}]: `);
      if (inputEmail.trim()) email = inputEmail.trim().toLowerCase();

      const inputUser = await askQuestion(`Enter Admin Username [${defaultUsername}]: `);
      if (inputUser.trim()) username = inputUser.trim().toLowerCase();

      let valid = false;
      while (!valid) {
        const p1 = await askQuestion('\nEnter Secure Password (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special): ');
        if (!isStrongPassword(p1)) {
          console.error('[ERROR] Password does not meet security requirements.');
          continue;
        }

        const p2 = await askQuestion('Confirm Secure Password: ');
        if (p1 !== p2) {
          console.error('[ERROR] Passwords do not match. Please try again.');
          continue;
        }

        password = p1;
        valid = true;
      }
    } else {
      if (!isStrongPassword(password)) {
        console.error('[ERROR] ADMIN_SETUP_PASSWORD does not meet complexity requirements.');
        await closeDB();
        rl.close();
        process.exit(1);
      }
    }

    // 4. Create Main Admin
    const mainAdmin = new User({
      fullName,
      email,
      username,
      staffId: 'BNH-STF-001',
      passwordHash: password, // Pre-save hook hashes with bcrypt salt 12
      role: USER_ROLES.MAIN_ADMIN,
      status: ACCOUNT_STATUSES.ACTIVE,
      passwordChangeRequired: false,
      department: 'Clinical Leadership & Psychiatry',
      designation: 'Medical Director & Chief Neuropsychiatrist'
    });

    await mainAdmin.save();

    // 5. Audit Log
    const audit = new AuditLog({
      actorId: mainAdmin._id,
      actorName: mainAdmin.fullName,
      actorRole: USER_ROLES.MAIN_ADMIN,
      action: AUDIT_ACTIONS.STAFF_CREATED,
      module: 'AUTH',
      recordRef: 'INITIAL-MAIN-ADMIN',
      details: `First Main Admin initialized for ${mainAdmin.fullName} (${mainAdmin.username})`,
      status: 'SUCCESS'
    });
    await audit.save();

    console.log('\n================================================================');
    console.log(' [SUCCESS] MAIN ADMINISTRATOR CREATED SUCCESSFULLY');
    console.log('================================================================');
    console.log(`- Medical Director: ${mainAdmin.fullName}`);
    console.log(`- Username:         ${mainAdmin.username}`);
    console.log(`- Email:            ${mainAdmin.email}`);
    console.log(`- Staff ID:         ${mainAdmin.staffId}`);
    console.log(`- Role:             ${mainAdmin.role}`);
    console.log(`- Account Status:   ${mainAdmin.status}`);
    console.log('----------------------------------------------------------------');
    console.log('Credentials are encrypted with bcrypt salt factor 12.');
    console.log('No passwords or secrets were printed to logs.');
    console.log('================================================================\n');

    await closeDB();
    rl.close();
    process.exit(0);
  } catch (err) {
    console.error('\n[FATAL ERROR] Failed to initialize Main Administrator:', err.message);
    await closeDB();
    rl.close();
    process.exit(1);
  }
};

// Execute setup when run from CLI
runInitialization();

