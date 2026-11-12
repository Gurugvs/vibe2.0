import AdminActivityLog from '../models/AdminActivityLog.js';

export const logAdminActivity = async ({ adminId, action, targetType, targetId, details, req }) => {
  try {
    const ipAddress = req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress || '';
    await AdminActivityLog.create({
      admin: adminId,
      action,
      targetType,
      targetId: String(targetId || ''),
      details: details || {},
      ipAddress
    });
  } catch (error) {
    console.error('[AdminActivityLogger Error]', error.message);
  }
};
