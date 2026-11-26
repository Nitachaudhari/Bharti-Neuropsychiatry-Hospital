import { connectDB, closeDB } from '../config/db.js';
import { User, USER_ROLES } from '../models/User.js';

const run = async () => {
  try {
    await connectDB();
    const patients = await User.find({ role: USER_ROLES.PATIENT });
    console.log(`Found ${patients.length} patients in database.`);
    
    for (const pat of patients) {
      if (!pat.portalPassword) {
        const phone = (pat.phoneNumber || '').replace(/\D/g, '');
        const suffix = phone.slice(-4) || '4989';
        // Formula: Bharti@ + last 4 digits
        pat.portalPassword = `Bharti@${suffix}`;
        // If passwordHash was not set or we want to ensure login works with this password:
        // Do not overwrite passwordHash if it already exists, just save portalPassword
        await pat.save();
        console.log(`Updated patient ${pat.fullName} (${pat.patientId}) with portalPassword: ${pat.portalPassword}`);
      } else {
        console.log(`Patient ${pat.fullName} already has portalPassword: ${pat.portalPassword}`);
      }
    }
    await closeDB();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
