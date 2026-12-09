import bcrypt from 'bcrypt';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import { logAudit } from '../utils/audit.js';

export const getEmployees = async (req, res) => {
  try {
    const filter = {};
    if (req.query.department && req.query.department !== 'All') {
      filter.department = req.query.department;
    }

    const employees = await Employee.find(filter)
      .sort({ createdAt: -1 })
      .populate('userId', 'email role');

    const formatted = employees.map((emp) => {
      const obj = emp.toObject();
      return {
        ...obj,
        id: obj._id.toString(),
        user: obj.userId,
      };
    });

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const createEmployee = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role = 'employee',
      phone,
      position,
      department,
      basicSalary = 0,
      allowances = 0,
      deductions = 0,
      joinDate,
      bio = '',
    } = req.body;

    const hashedPassword = await bcrypt.hash(password || 'employee123', 10);
    const user = await User.create({
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
    });

    const employee = await Employee.create({
      userId: user._id,
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      phone,
      position,
      department,
      basicSalary: Number(basicSalary) || 0,
      allowances: Number(allowances) || 0,
      deductions: Number(deductions) || 0,
      joinDate: joinDate || new Date(),
      bio,
    });

    await logAudit({
      req,
      action: 'EMPLOYEE_CREATED',
      targetType: 'Employee',
      details: `Created employee ${firstName} ${lastName} (${department} - ${position})`,
    });

    return res.status(201).json({
      ...employee.toObject(),
      id: employee._id.toString(),
      user: { _id: user._id, email: user.email, role: user.role },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
      position,
      department,
      basicSalary,
      allowances,
      deductions,
      employmentStatus,
      joinDate,
      bio,
    } = req.body;

    const employee = await Employee.findById(id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (firstName !== undefined) employee.firstName = firstName;
    if (lastName !== undefined) employee.lastName = lastName;
    if (email !== undefined) employee.email = email.toLowerCase().trim();
    if (phone !== undefined) employee.phone = phone;
    if (position !== undefined) employee.position = position;
    if (department !== undefined) employee.department = department;
    if (basicSalary !== undefined) employee.basicSalary = Number(basicSalary) || 0;
    if (allowances !== undefined) employee.allowances = Number(allowances) || 0;
    if (deductions !== undefined) employee.deductions = Number(deductions) || 0;
    if (employmentStatus !== undefined) {
      employee.employmentStatus = employmentStatus;
      if (employmentStatus === 'active') {
        employee.isDeleted = false;
        employee.exitDate = null;
      } else {
        employee.exitDate = employee.exitDate || new Date();
      }
    }
    if (joinDate !== undefined) employee.joinDate = joinDate;
    if (bio !== undefined) employee.bio = bio;

    await employee.save();

    const user = await User.findById(employee.userId);
    if (user) {
      if (email !== undefined) user.email = email.toLowerCase().trim();
      if (role !== undefined) user.role = role;
      if (password && password.trim()) {
        user.password = await bcrypt.hash(password, 10);
      }
      await user.save();
    }

    await logAudit({
      req,
      action: 'EMPLOYEE_UPDATED',
      targetType: 'Employee',
      details: `Updated employee ${employee.firstName} ${employee.lastName} (${employee.department})`,
    });

    return res.json({
      ...employee.toObject(),
      id: employee._id.toString(),
      user: user ? { _id: user._id, email: user.email, role: user.role } : null,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already exists' });
    }
    return res.status(500).json({ message: error.message });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, employmentStatus: 'inactive', exitDate: new Date() },
      { new: true }
    );
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    await logAudit({
      req,
      action: 'EMPLOYEE_EXITED',
      targetType: 'Employee',
      details: `Marked ${employee.firstName} ${employee.lastName} as exited/inactive`,
    });

    return res.json({ success: true, id: employee._id.toString() });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

