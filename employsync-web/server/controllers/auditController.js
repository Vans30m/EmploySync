import AuditLog from '../models/AuditLog.js';

export const getAuditLogs = async (req, res) => {
  try {
    const filter = {};
    if (req.query.targetType && req.query.targetType !== 'All') {
      filter.targetType = req.query.targetType;
    }
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(150);
    return res.json(logs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

