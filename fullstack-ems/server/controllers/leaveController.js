import LeaveApplication from '../models/LeaveApplication.js';
import Employee from '../models/Employee.js';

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

    const leave = await LeaveApplication.create({
      employeeId: employee._id,
      type,
      startDate: start,
      endDate: end,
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

    const leave = await LeaveApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    return res.json(leave);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
