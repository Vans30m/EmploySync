import Employee from '../models/Employee.js';

export const getProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.json({
        firstName: 'Admin',
        lastName: '',
        email: req.session.email,
      });
    }
    return res.json(employee);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const employee = await Employee.findOne({ userId: req.session.userId });
    if (!employee) {
      return res.status(404).json({ message: 'Employee profile not found' });
    }
    if (employee.isDeleted) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    employee.bio = req.body.bio ?? employee.bio;
    await employee.save();

    return res.json(employee);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

