import { Test, TEST_STATUSES, TEST_CATEGORIES } from '../models/Test.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { USER_ROLES } from '../models/User.js';

/**
 * Standard API error response helper
 */
const sendError = (res, message, statusCode = 400, code = 'BAD_REQUEST') => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message
    },
    timestamp: new Date().toISOString()
  });
};

/**
 * Comprehensive Server-Side Test Application URL Validator
 * Enforces HTTPS for production, prevents dangerous protocols, and validates format.
 */
export const validateTestUrl = (rawUrl, forceProductionCheck = null) => {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: false, error: 'Test Application URL is required.' };
  }

  const trimmed = rawUrl.trim();
  const lower = trimmed.toLowerCase();

  // 1. Strictly reject dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'file:', 'vbscript:', 'blob:'];
  for (const proto of dangerousProtocols) {
    if (lower.startsWith(proto)) {
      return { valid: false, error: `Dangerous URL protocol "${proto}" is strictly prohibited.` };
    }
  }

  // 2. Validate standard URL format parsing
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: 'Malformed URL format. Please provide a complete, valid URL.' };
  }

  // 3. Reject non-web protocols
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { valid: false, error: 'Only HTTPS and HTTP web protocols are supported.' };
  }

  // 4. Production HTTPS enforcement
  const isProduction = forceProductionCheck !== null 
    ? forceProductionCheck 
    : (process.env.NODE_ENV === 'production');

  const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';

  if (isProduction && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Production psychological test applications must strictly use secure HTTPS URLs.'
    };
  }

  return { valid: true, sanitizedUrl: parsed.toString() };
};

/**
 * Register / Create New Psychological Assessment
 * POST /api/tests
 * Authorized: MAIN_ADMIN, STAFF
 */
export const createTest = async (req, res) => {
  try {
    const {
      name,
      code,
      shortDescription,
      detailedDescription,
      category,
      applicationUrl,
      instructions,
      estimatedDuration,
      version,
      thumbnail,
      displayOrder,
      status
    } = req.body;

    // 1. Required field validations
    if (!name || !name.trim()) {
      return sendError(res, 'Test Name is required.', 400, 'MISSING_FIELD');
    }
    if (!code || !code.trim()) {
      return sendError(res, 'Unique Test Code is required.', 400, 'MISSING_FIELD');
    }
    if (!shortDescription || !shortDescription.trim()) {
      return sendError(res, 'Short description is required.', 400, 'MISSING_FIELD');
    }
    if (!category || !category.trim()) {
      return sendError(res, 'Category is required.', 400, 'MISSING_FIELD');
    }
    if (!applicationUrl || !applicationUrl.trim()) {
      return sendError(res, 'Test Application URL is required.', 400, 'MISSING_FIELD');
    }

    // 2. Code format validation (2-30 characters, alphanumeric, hyphens, underscores)
    const normalizedCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{2,30}$/.test(normalizedCode)) {
      return sendError(
        res,
        'Test Code must be 2-30 characters consisting of uppercase letters, numbers, hyphens, or underscores.',
        400,
        'INVALID_CODE_FORMAT'
      );
    }

    // 3. Category validation
    if (!TEST_CATEGORIES.includes(category.trim())) {
      return sendError(
        res,
        `Invalid category. Must be one of: ${TEST_CATEGORIES.join(', ')}`,
        400,
        'INVALID_CATEGORY'
      );
    }

    // 4. Server-Side URL validation
    const urlValidation = validateTestUrl(applicationUrl);
    if (!urlValidation.valid) {
      return sendError(res, urlValidation.error, 400, 'INVALID_URL');
    }

    // 5. Uniqueness check for Test Code
    const existingTest = await Test.findOne({ code: normalizedCode });
    if (existingTest) {
      return sendError(
        res,
        `Test with code "${normalizedCode}" is already registered. Test codes must be unique.`,
        409,
        'DUPLICATE_TEST_CODE'
      );
    }

    // 6. Create Test Document
    const testDoc = new Test({
      name: name.trim(),
      code: normalizedCode,
      shortDescription: shortDescription.trim(),
      detailedDescription: detailedDescription?.trim() || undefined,
      category: category.trim(),
      applicationUrl: urlValidation.sanitizedUrl,
      instructions: instructions?.trim() || undefined,
      estimatedDuration: estimatedDuration?.trim() || '25-30 mins',
      version: version?.trim() || '1.0.0',
      thumbnail: thumbnail?.trim() || undefined,
      displayOrder: typeof displayOrder === 'number' ? displayOrder : 0,
      status: status && Object.values(TEST_STATUSES).includes(status) ? status : TEST_STATUSES.ACTIVE,
      createdBy: req.user?._id,
      updatedBy: req.user?._id
    });

    await testDoc.save();

    // 7. Audit Logging
    await logAuditEvent({
      actorId: req.user?._id,
      actorName: req.user?.fullName || 'Hospital Admin',
      actorRole: req.user?.role || USER_ROLES.MAIN_ADMIN,
      action: AUDIT_ACTIONS.TEST_CREATED,
      module: 'TEST_MANAGEMENT',
      recordRef: testDoc.code,
      details: `Registered new assessment: "${testDoc.name}" (${testDoc.code}) in category "${testDoc.category}"`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(201).json({
      success: true,
      data: testDoc,
      message: `Psychological assessment "${testDoc.name}" registered successfully.`
    });
  } catch (err) {
    if (err.code === 11000) {
      return sendError(res, 'Test code already exists. Please choose a unique code.', 409, 'DUPLICATE_TEST_CODE');
    }
    return sendError(res, err.message || 'Internal error registering assessment.', 500, 'SERVER_ERROR');
  }
};

/**
 * List Registered Psychological Assessments with Search, Filters & Pagination
 * GET /api/tests
 * Authorized: MAIN_ADMIN, STAFF
 */
export const listTests = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const { search, category, status } = req.query;

    const filter = {};

    // Status filter: If ALL, shows all statuses including ARCHIVED; otherwise defaults to excluding ARCHIVED unless requested
    if (status && status !== 'ALL') {
      if (Object.values(TEST_STATUSES).includes(status)) {
        filter.status = status;
      }
    } else if (status !== 'ALL') {
      // By default exclude ARCHIVED tests from standard roster
      filter.status = { $ne: TEST_STATUSES.ARCHIVED };
    }

    // Category filter
    if (category && category !== 'All' && category !== 'ALL') {
      filter.category = category.trim();
    }

    // Search query (across name, code, shortDescription, detailedDescription)
    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { code: { $regex: q, $options: 'i' } },
        { shortDescription: { $regex: q, $options: 'i' } },
        { detailedDescription: { $regex: q, $options: 'i' } }
      ];
    }

    const [tests, total] = await Promise.all([
      Test.find(filter)
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'fullName role')
        .populate('updatedBy', 'fullName role'),
      Test.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      data: {
        tests,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to retrieve test registry.', 500, 'SERVER_ERROR');
  }
};

/**
 * Retrieve Single Test Details
 * GET /api/tests/:id
 * Authorized: MAIN_ADMIN, STAFF
 */
export const getTestById = async (req, res) => {
  try {
    const { id } = req.params;

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { code: id.toUpperCase() };

    const test = await Test.findOne(query)
      .populate('createdBy', 'fullName role')
      .populate('updatedBy', 'fullName role');

    if (!test) {
      return sendError(res, `Assessment with identifier "${id}" not found.`, 404, 'NOT_FOUND');
    }

    return res.status(200).json({
      success: true,
      data: test
    });
  } catch (err) {
    return sendError(res, err.message || 'Error fetching assessment details.', 500, 'SERVER_ERROR');
  }
};

/**
 * Update Assessment Details
 * PUT /api/tests/:id
 * Authorized: MAIN_ADMIN, STAFF
 */
export const updateTest = async (req, res) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { code: id.toUpperCase() };

    const test = await Test.findOne(query);
    if (!test) {
      return sendError(res, `Assessment not found.`, 404, 'NOT_FOUND');
    }

    const {
      name,
      code,
      shortDescription,
      detailedDescription,
      category,
      applicationUrl,
      instructions,
      estimatedDuration,
      version,
      thumbnail,
      displayOrder,
      status
    } = req.body;

    // Validate code if changed
    if (code && code.trim().toUpperCase() !== test.code) {
      const normalizedCode = code.trim().toUpperCase();
      if (!/^[A-Z0-9_-]{2,30}$/.test(normalizedCode)) {
        return sendError(res, 'Invalid test code format.', 400, 'INVALID_CODE_FORMAT');
      }
      const collision = await Test.findOne({ code: normalizedCode, _id: { $ne: test._id } });
      if (collision) {
        return sendError(res, `Test code "${normalizedCode}" is already in use.`, 409, 'DUPLICATE_TEST_CODE');
      }
      test.code = normalizedCode;
    }

    // Validate URL if provided/changed
    if (applicationUrl !== undefined) {
      const urlValidation = validateTestUrl(applicationUrl);
      if (!urlValidation.valid) {
        return sendError(res, urlValidation.error, 400, 'INVALID_URL');
      }
      test.applicationUrl = urlValidation.sanitizedUrl;
    }

    if (name !== undefined) test.name = name.trim();
    if (shortDescription !== undefined) test.shortDescription = shortDescription.trim();
    if (detailedDescription !== undefined) test.detailedDescription = detailedDescription.trim();
    if (category !== undefined) {
      if (!TEST_CATEGORIES.includes(category.trim())) {
        return sendError(res, `Invalid category: ${category}`, 400, 'INVALID_CATEGORY');
      }
      test.category = category.trim();
    }
    if (instructions !== undefined) test.instructions = instructions.trim();
    if (estimatedDuration !== undefined) test.estimatedDuration = estimatedDuration.trim();
    if (version !== undefined) test.version = version.trim();
    if (thumbnail !== undefined) test.thumbnail = thumbnail.trim();
    if (displayOrder !== undefined) test.displayOrder = displayOrder;
    if (status !== undefined && Object.values(TEST_STATUSES).includes(status)) {
      test.status = status;
    }

    test.updatedBy = req.user?._id;
    await test.save();

    await logAuditEvent({
      actorId: req.user?._id,
      actorName: req.user?.fullName || 'Hospital User',
      actorRole: req.user?.role || USER_ROLES.MAIN_ADMIN,
      action: AUDIT_ACTIONS.TEST_UPDATED,
      module: 'TEST_MANAGEMENT',
      recordRef: test.code,
      details: `Updated assessment details: "${test.name}" (${test.code})`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      data: test,
      message: `Assessment "${test.name}" updated successfully.`
    });
  } catch (err) {
    return sendError(res, err.message || 'Error updating assessment.', 500, 'SERVER_ERROR');
  }
};

/**
 * Toggle Test Status (ACTIVE <-> INACTIVE)
 * PATCH /api/tests/:id/status
 * Authorized: MAIN_ADMIN, STAFF
 */
export const toggleTestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { code: id.toUpperCase() };

    const test = await Test.findOne(query);
    if (!test) {
      return sendError(res, 'Assessment not found.', 404, 'NOT_FOUND');
    }

    const targetStatus = req.body?.status;
    let newStatus;
    if (targetStatus && Object.values(TEST_STATUSES).includes(targetStatus)) {
      newStatus = targetStatus;
    } else {
      newStatus = test.status === TEST_STATUSES.ACTIVE ? TEST_STATUSES.INACTIVE : TEST_STATUSES.ACTIVE;
    }

    test.status = newStatus;
    test.updatedBy = req.user?._id;
    await test.save();

    const auditAction = newStatus === TEST_STATUSES.ACTIVE 
      ? AUDIT_ACTIONS.TEST_ACTIVATED 
      : AUDIT_ACTIONS.TEST_DEACTIVATED;

    await logAuditEvent({
      actorId: req.user?._id,
      actorName: req.user?.fullName || 'Hospital User',
      actorRole: req.user?.role || USER_ROLES.MAIN_ADMIN,
      action: auditAction,
      module: 'TEST_MANAGEMENT',
      recordRef: test.code,
      details: `Assessment "${test.name}" (${test.code}) status changed to ${newStatus}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      data: test,
      message: `Assessment "${test.name}" is now ${newStatus}.`
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to update test status.', 500, 'SERVER_ERROR');
  }
};

/**
 * Archive Assessment
 * PATCH /api/tests/:id/archive
 * Authorized: MAIN_ADMIN only
 */
export const archiveTest = async (req, res) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const query = isObjectId ? { _id: id } : { code: id.toUpperCase() };

    const test = await Test.findOne(query);
    if (!test) {
      return sendError(res, 'Assessment not found.', 404, 'NOT_FOUND');
    }

    test.status = TEST_STATUSES.ARCHIVED;
    test.updatedBy = req.user?._id;
    await test.save();

    await logAuditEvent({
      actorId: req.user?._id,
      actorName: req.user?.fullName || 'Hospital Admin',
      actorRole: req.user?.role || USER_ROLES.MAIN_ADMIN,
      action: AUDIT_ACTIONS.TEST_ARCHIVED,
      module: 'TEST_MANAGEMENT',
      recordRef: test.code,
      details: `Assessment "${test.name}" (${test.code}) archived by Main Admin`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      data: test,
      message: `Assessment "${test.name}" has been archived.`
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to archive assessment.', 500, 'SERVER_ERROR');
  }
};
