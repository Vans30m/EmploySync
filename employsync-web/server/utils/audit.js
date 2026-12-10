import AuditLog from '../models/AuditLog.js';

export const logAudit = async ({ req, action, targetType, details }) => {
  try {
    await AuditLog.create({
      actorId: req?.session?.userId,
      actorEmail: req?.session?.email || 'system',
      action,
      targetType,
      details,
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
};

