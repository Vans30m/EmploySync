import Employee from '../models/Employee.js';
import Attendance from '../models/Attendance.js';
import LeaveApplication from '../models/LeaveApplication.js';
import Payslip from '../models/Payslip.js';
import Holiday from '../models/Holiday.js';
import Announcement from '../models/Announcement.js';
import { departments } from '../constants/departments.js';

export const getDashboard = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [totalEmployees, todayAttendanceRecords, pendingLeaves, departmentBreakdown, pendingLeaveList] =
        await Promise.all([
          Employee.countDocuments({ isDeleted: false }),
          Attendance.find({ date: today }).select('status'),
          LeaveApplication.countDocuments({ status: 'pending' }),
          Employee.aggregate([
            { $match: { isDeleted: false } },
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ]),
          LeaveApplication.find({ status: 'pending' })
            .populate('employeeId', 'firstName lastName email department')
            .sort({ createdAt: -1 })
            .limit(5),
        ]);

      const todayAttendanceBreakdown = {
        present: todayAttendanceRecords.filter((a) => a.status === 'present').length,
        late: todayAttendanceRecords.filter((a) => a.status === 'late').length,
        absent: Math.max(0, totalEmployees - todayAttendanceRecords.length),
      };

      return res.json({
        role: 'admin',
        totalEmployees,
        totalDepartments: departments.length,
        todayAttendance: todayAttendanceRecords.length,
        todayAttendanceBreakdown,
        pendingLeaves,
        departmentBreakdown,
        pendingLeaveList,
      });
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [currentMonthAttendance, pendingLeaves, latestPayslip, announcements, upcomingHolidays] =
      await Promise.all([
        Attendance.countDocuments({
          employeeId: employee._id,
          date: { $gte: startOfMonth },
        }),
        LeaveApplication.countDocuments({
          employeeId: employee._id,
          status: 'pending',
        }),
        Payslip.findOne({ employeeId: employee._id }).sort({ year: -1, month: -1, createdAt: -1 }),
        Announcement.find().sort({ createdAt: -1 }).limit(3),
        Holiday.find({ date: { $gte: todayStart } }).sort({ date: 1 }).limit(3),
      ]);

    return res.json({
      role: 'employee',
      employee,
      currentMonthAttendance,
      pendingLeaves,
      latestPayslip,
      announcements,
      upcomingHolidays,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

