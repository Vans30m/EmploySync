import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Employee from '../models/Employee.js';

export const login = async (req, res) => {
  try {
    const { email, password, roleType } = req.body;
    if (!email || !password || !roleType) {
      return res.status(400).json({ message: 'Email, password, and roleType are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role !== roleType) {
      return res.status(403).json({ message: `Access denied for ${roleType} portal` });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role === 'employee') {
      const employee = await Employee.findOne({ userId: user._id }).select('isDeleted employmentStatus');
      if (employee?.isDeleted || employee?.employmentStatus === 'inactive') {
        return res.status(403).json({
          message: 'Your account has been deactivated. Please contact HR.',
        });
      }
    }

    const payload = {
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({ user: payload, token });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getSession = (req, res) => {
  return res.json({ user: req.session });
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }

    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

