import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB } from './config/db.js';
import User from './models/User.js';

const seedAdmin = async () => {
  try {
    await connectDB();
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error('ADMIN_EMAIL is not defined in .env');
      process.exit(1);
    }

    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existing) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);
    await User.create({
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: 'admin',
    });

    console.log(`Admin user created: ${adminEmail}`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();

