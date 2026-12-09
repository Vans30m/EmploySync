import LeaveApplication from '../models/LeaveApplication.js';
import Employee from '../models/Employee.js';
import { logAudit } from '../utils/audit.js';

const DEFAULT_QUOTAS = { sick: 6, casual: 6, annual: 12 };

const calculateLeaveDays = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  s.setHours(0, 0, 0, 0);
  e.setHours(0, 0, 0, 0);
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
};

const getBalanceForType = (employee, type) => {
  const val = employee.leaveBalance?.[type];
  return typeof val === 'number' ? val : DEFAULT_QUOTAS[type] ?? 0;
};

export const applyLeave = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    if (employee.isDeleted) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const { type, startDate, endDate, reason } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start <= today) {
      return res.status(400).json({ message: 'Start date must be in the future' });
    }
    if (end < start) {
      return res.status(400).json({ message: 'End date must be on or after start date' });
    }

    const days = calculateLeaveDays(start, end);
    const available = getBalanceForType(employee, type);
    if (days > available) {
      return res.status(400).json({
        message: `Insufficient ${type} leave balance (available: ${available} day(s), requested: ${days} day(s))`,
      });
    }

    const leave = await LeaveApplication.create({
      employeeId: employee._id,
      type,
      startDate: start,
      endDate: end,
      days,
      reason,
      status: 'pending',
    });

    return res.status(201).json(leave);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getLeaves = async (req, res) => {
  try {
    if (req.session.role === 'admin') {
      const filter = {};
      if (req.query.status) {
        filter.status = req.query.status;
      }
      const leaves = await LeaveApplication.find(filter)
        .sort({ createdAt: -1 })
        .populate('employeeId', 'firstName lastName email department position');
      return res.json(leaves);
    }

    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    const leaves = await LeaveApplication.find({ employeeId: employee._id }).sort({
      createdAt: -1,
    });
    return res.json({ data: leaves, employee });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid leave status' });
    }

    const existing = await LeaveApplication.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    const prevStatus = existing.status;
    if (prevStatus !== status) {
      const employee = await Employee.findById(existing.employeeId);
      if (employee) {
        const days = existing.days || calculateLeaveDays(existing.startDate, existing.endDate);
        const currentBal = getBalanceForType(employee, existing.type);
        if (!employee.leaveBalance) {
          employee.leaveBalance = { ...DEFAULT_QUOTAS };
        }
        if (status === 'approved' && prevStatus !== 'approved') {
          employee.leaveBalance[existing.type] = Math.max(0, currentBal - days);
          await employee.save();
        } else if (prevStatus === 'approved' && status !== 'approved') {
          employee.leaveBalance[existing.type] = currentBal + days;
          await employee.save();
        }
      }
    }

    existing.status = status;
    await existing.save();

    await logAudit({
      req,
      action: `LEAVE_${status.toUpperCase()}`,
      targetType: 'Leave',
      details: `Marked ${existing.type} leave (${existing.days || 1} day(s)) as ${status}`,
    });

    return res.json(existing);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
