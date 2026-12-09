import mongoose from 'mongoose';
import { departments } from '../constants/departments.js';

const employeeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, default: '' },
    position: { type: String, required: true, trim: true },
    department: { type: String, enum: departments, required: true },
    basicSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    employmentStatus: { type: String, enum: ['active', 'inactive'], default: 'active' },
    joinDate: { type: Date, required: true },
    exitDate: { type: Date, default: null },
    isDeleted: { type: Boolean, default: false },
    bio: { type: String, default: '' },
    leaveBalance: {
      sick: { type: Number, default: 6 },
      casual: { type: Number, default: 6 },
      annual: { type: Number, default: 12 },
    },
  },
  { timestamps: true }
);

const Employee = mongoose.model('Employee', employeeSchema);
export default Employee;

