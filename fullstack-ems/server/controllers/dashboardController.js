import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import LeaveApplication from '../models/LeaveApplication.js';
import Payslip from '../models/Payslip.js';
import { departments } from '../constants/departments.js';

export const getDashboard = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [totalEmployees, todayAttendance, pendingLeaves] = await Promise.all([
        Employee.countDocuments({ isDeleted: false }),
        Attendance.countDocuments({ date: today }),
        LeaveApplication.countDocuments({ status: 'pending' }),
      ]);

      return res.json({
        role: 'admin',
        totalEmployees,
        totalDepartments: departments.length,
        todayAttendance,
        pendingLeaves,
      });
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [currentMonthAttendance, pendingLeaves, latestPayslip] = await Promise.all([
      Attendance.countDocuments({
        employeeId: employee._id,
        date: { $gte: startOfMonth },
      }),
      LeaveApplication.countDocuments({
        employeeId: employee._id,
        status: 'pending',
      }),
      Payslip.findOne({ employeeId: employee._id }).sort({ year: -1, month: -1, createdAt: -1 }),
    ]);

    return res.json({
      role: 'employee',
      employee,
      currentMonthAttendance,
      pendingLeaves,
      latestPayslip,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

