/**
 * Role-Based Access Control (RBAC) Utilities
 * Centralized authorization logic for consistent security
 */

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  INSTRUCTOR: "INSTRUCTOR",
  STUDENT: "STUDENT",
};

export const ROLE_HIERARCHY = {
  [ROLES.SUPER_ADMIN]: 4,
  [ROLES.ADMIN]: 3,
  [ROLES.INSTRUCTOR]: 2,
  [ROLES.STUDENT]: 1,
};

/**
 * Check if user has required role or higher
 */
export function hasRole(userRole, requiredRole) {
  if (!userRole || !requiredRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * Check if user has exact role
 */
export function isRole(userRole, role) {
  return userRole === role;
}

/**
 * Check if user has any of the allowed roles
 */
export function hasAnyRole(userRole, allowedRoles = []) {
  if (!userRole || !Array.isArray(allowedRoles)) return false;
  return allowedRoles.includes(userRole);
}

/**
 * Get allowed roles for a resource
 */
export const RESOURCE_PERMISSIONS = {
  // Course management
  CREATE_COURSE: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INSTRUCTOR],
  EDIT_COURSE: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INSTRUCTOR],
  DELETE_COURSE: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INSTRUCTOR],
  PUBLISH_COURSE: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INSTRUCTOR],
  
  // User management
  VIEW_USERS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  EDIT_USERS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  DELETE_USERS: [ROLES.SUPER_ADMIN],
  CHANGE_ROLES: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  
  // Instructor applications
  VIEW_APPLICATIONS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  APPROVE_APPLICATIONS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  REJECT_APPLICATIONS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  
  // Analytics
  VIEW_ANALYTICS: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INSTRUCTOR],
  VIEW_PLATFORM_ANALYTICS: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
};

/**
 * Check if user can perform action on resource
 */
export function canPerform(userRole, action) {
  const allowedRoles = RESOURCE_PERMISSIONS[action];
  if (!allowedRoles) return false;
  return hasAnyRole(userRole, allowedRoles);
}

/**
 * Verify ownership or admin access
 */
export function canModifyResource(userRole, userId, resourceUserId) {
  // Super admin can modify anything
  if (userRole === ROLES.SUPER_ADMIN) return true;
  
  // Admin can modify non-admin resources
  if (userRole === ROLES.ADMIN) {
    return userId === resourceUserId;
  }
  
  // Users can only modify their own resources
  return userId === resourceUserId;
}

