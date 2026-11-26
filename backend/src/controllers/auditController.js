import { AuditLog } from '../models/AuditLog.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * List Audit Logs (Requires MAIN_ADMIN)
 * GET /api/audit-logs
 */
export const listAuditLogs = async (req, res, next) => {
  try {
    const { module, status, search, limit = 100 } = req.query;

    const query = {};
    if (module && module !== 'ALL') query.module = module;
    if (status && status !== 'ALL') query.status = status;
    if (search) {
      query.$or = [
        { action: { $regex: search, $options: 'i' } },
        { actorName: { $regex: search, $options: 'i' } },
        { details: { $regex: search, $options: 'i' } },
        { recordRef: { $regex: search, $options: 'i' } }
      ];
    }

    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit, 10));

    const totalCount = await AuditLog.countDocuments();
    const loginCount = await AuditLog.countDocuments({ action: { $in: ['LOGIN_SUCCESS', 'LOGIN_FAILED', 'LOGOUT'] } });
    const staffCount = await AuditLog.countDocuments({ module: 'STAFF_MANAGEMENT' });
    const securityCount = await AuditLog.countDocuments({ status: { $in: ['FAILURE', 'WARNING'] } });

    return sendSuccess(res, 'Audit log stream retrieved', {
      logs,
      metrics: {
        totalEvents: totalCount,
        loginEvents: loginCount,
        staffEvents: staffCount,
        securityEvents: securityCount
      }
    }, 200);
  } catch (error) {
    next(error);
  }
};
