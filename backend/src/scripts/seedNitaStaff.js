import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';

const run = async () => {
  try {
    await connectDB();

    // 1. Delete Ananya Sharma
    const delRes = await User.deleteMany({
      $or: [
        { username: /ananya/i },
        { email: /ananya/i },
        { fullName: /ananya/i }
      ]
    });
    console.log('[DELETED ANANYA]:', delRes.deletedCount, 'record(s)');

    // 2. Check if Nita Chaudhari exists, or create
    let nita = await User.findOne({
      $or: [
        { username: 'nita.chaudhari' },
        { email: 'nita@bhartineuro.com' },
        { staffId: 'BNH-STF-002' }
      ]
    });

    if (!nita) {
      nita = new User({
        fullName: 'Nita Chaudhari',
        username: 'nita.chaudhari',
        email: 'nita@bhartineuro.com',
        staffId: 'BNH-STF-002',
        phoneNumber: '9143430505',
        passwordHash: 'NitaHospital@2026!',
        role: USER_ROLES.STAFF,
        status: ACCOUNT_STATUSES.ACTIVE,
        passwordChangeRequired: false,
        department: 'Clinic Administration & Patient Intake',
        designation: 'Clinic Coordinator & Receptionist'
      });
      await nita.save();
      console.log('[CREATED NITA CHAUDHARI]: Success! Username: nita.chaudhari, ID: BNH-STF-002');
    } else {
      nita.fullName = 'Nita Chaudhari';
      nita.username = 'nita.chaudhari';
      nita.email = 'nita@bhartineuro.com';
      nita.phoneNumber = '9143430505';
      nita.passwordHash = 'NitaHospital@2026!';
      nita.passwordChangeRequired = false;
      nita.status = ACCOUNT_STATUSES.ACTIVE;
      nita.role = USER_ROLES.STAFF;
      await nita.save();
      console.log('[UPDATED NITA CHAUDHARI]: Success!');
    }

    const currentUsers = await User.find({}, 'fullName username email staffId role status');
    console.log('[CURRENT USERS IN ATLAS]:\n', JSON.stringify(currentUsers, null, 2));

    await closeDB();
    process.exit(0);
  } catch (err) {
    console.error('Error seeding Nita Chaudhari:', err);
    await closeDB();
    process.exit(1);
  }
};

run();

