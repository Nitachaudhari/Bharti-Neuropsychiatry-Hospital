import { User, USER_ROLES, ACCOUNT_STATUSES } from './User.js';

export const ADMIN_ROLES = Object.freeze({
  SUPER_ADMIN: 'MAIN_ADMIN',
  HOSPITAL_ADMIN: 'MAIN_ADMIN',
  MAIN_ADMIN: 'MAIN_ADMIN',
  STAFF: 'STAFF'
});

/**
 * Backward compatibility alias: Admin delegates to the unified User model
 */
export const Admin = User;
export { USER_ROLES, ACCOUNT_STATUSES };
