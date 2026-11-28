import 'dotenv/config';
import bcrypt from 'bcrypt';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Employee from './models/Employee.js';

const sampleEmployees = [
  {
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'test.employee1@gmail.com',
    phone: '+91 98765 43210',
    position: 'Senior Software Engineer',
    department: 'Engineering',
    basicSalary: 7500,
    allowances: 1200,
    deductions: 600,
    joinDate: new Date('2024-03-15'),
    bio: 'Full-stack engineer specializing in React and Node.js.',
  },
  {
    firstName: 'Priya',
    lastName: 'Patel',
    email: 'test.employee2@gmail.com',
    phone: '+91 98765 43211',
    position: 'HR Manager',
    department: 'Human Resources',
    basicSalary: 6500,
    allowances: 900,
    deductions: 450,
    joinDate: new Date('2023-11-01'),
    bio: 'Leads talent acquisition and employee engagement.',
  },
  {
    firstName: 'Rohan',
    lastName: 'Verma',
    email: 'test.employee3@gmail.com',
    phone: '+91 98765 43212',
    position: 'Financial Analyst',
    department: 'Finance',
    basicSalary: 6000,
    allowances: 800,
    deductions: 400,
    joinDate: new Date('2024-06-10'),
    bio: 'Manages budgeting, forecasting, and payroll audits.',
  },
  {
    firstName: 'Ananya',
    lastName: 'Iyer',
    email: 'test.employee4@gmail.com',
    phone: '+91 98765 43213',
    position: 'Product Designer',
    department: 'Design',
    basicSalary: 6800,
    allowances: 1000,
    deductions: 500,
    joinDate: new Date('2024-01-20'),
    bio: 'Designs intuitive user interfaces and design systems.',
  },
  {
    firstName: 'Kabir',
    lastName: 'Mehta',
    email: 'test.employee5@gmail.com',
    phone: '+91 98765 43214',
    position: 'Marketing Lead',
    department: 'Marketing',
    basicSalary: 6200,
    allowances: 850,
    deductions: 420,
    joinDate: new Date('2024-08-05'),
    bio: 'Drives growth campaigns and brand strategy.',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error('ADMIN_EMAIL is not defined in .env');
      process.exit(1);
    }

    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        email: adminEmail.toLowerCase(),
        password: hashedPassword,
        role: 'admin',
      });
      console.log(`Admin user created: ${adminEmail}`);
    } else {
      console.log('Admin user already exists');
    }

    const empPassword = await bcrypt.hash('employee123', 10);
    let createdCount = 0;

    for (const emp of sampleEmployees) {
      const existingUser = await User.findOne({ email: emp.email });
      if (existingUser) continue;

      const user = await User.create({
        email: emp.email,
        password: empPassword,
        role: 'employee',
      });

      await Employee.create({
        userId: user._id,
        ...emp,
      });
      createdCount++;
    }

    console.log(`Seeded ${createdCount} new employee(s) (default password: employee123)`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
