import AuditLog from '../models/AuditLog.js';

export const logAuditEvent = async ({
  user,
  action,
  resourceType,
  resourceId,
  req,
  details = {},
  status = 'SUCCESS',
}) => {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip) : undefined;
    const userAgent = req ? req.headers['user-agent'] : undefined;

    await AuditLog.create({
      user: user?._id || user?.id,
      userEmail: user?.email,
      userRole: user?.role || 'SYSTEM',
      action,
      resourceType,
      resourceId: resourceId?.toString(),
      ipAddress,
      userAgent,
      details,
      status,
    });
  } catch (error) {
    console.error('Failed to record audit log:', error.message);
  }
};
