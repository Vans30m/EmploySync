import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';

export const clockInOut = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    if (employee.isDeleted) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    let record = await Attendance.findOne({ employeeId: employee._id, date: today });

    if (!record) {
      const nineOne = new Date(now);
      nineOne.setHours(9, 1, 0, 0);
      const status = now >= nineOne ? 'late' : 'present';

      record = await Attendance.create({
        employeeId: employee._id,
        date: today,
        checkIn: now,
        status,
      });

      return res.status(201).json(record);
    }

    if (record.checkIn && !record.checkOut) {
      record.checkOut = now;
      const diffHours = (now.getTime() - record.checkIn.getTime()) / (1000 * 60 * 60);
      const workingHours = Number(diffHours.toFixed(2));
      record.workingHours = workingHours;

      if (workingHours >= 8) {
        record.dayType = 'full_day';
      } else if (workingHours >= 6) {
        record.dayType = 'three_quarter_day';
      } else if (workingHours >= 4) {
        record.dayType = 'half_day';
      } else {
        record.dayType = 'short_day';
      }

      await record.save();
      return res.json(record);
    }

    return res.status(400).json({ message: 'Attendance already completed for today' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const limit = Number(req.query.limit) || 30;
    const history = await Attendance.find({ employeeId: employee._id })
      .sort({ date: -1 })
      .limit(limit);

    return res.json({
      data: history,
      employee: { isDeleted: employee.isDeleted },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
