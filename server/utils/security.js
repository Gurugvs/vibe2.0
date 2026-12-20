/**
 * Escapes special regular expression characters in user-supplied strings
 * to prevent ReDoS and RegExp SyntaxErrors.
 */
export function escapeRegex(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns a shallow object containing only whitelisted keys from source.
 * Prevents mass assignment of protected or unintended model fields.
 */
export function pickFields(source, allowedFields) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    return {};
  }
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
}

const ADMIN_ROLES = new Set(['admin', 'super_admin', 'content_manager', 'moderator']);

/**
 * Checks whether the authenticated user holds an administrative/editorial role.
 */
export function isAdminUser(user) {
  return Boolean(user && ADMIN_ROLES.has(user.role));
}

/**
 * Safely parses and clamps pagination parameters (page >= 1, 1 <= limit <= maxLimit).
 */
export function parsePagination(page, limit, defaultLimit = 12, maxLimit = 100) {
  const parsedPage = Number.parseInt(page, 10);
  const parsedLimit = Number.parseInt(limit, 10);
  const safePage = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;
  const safeLimit = Number.isFinite(parsedLimit) && parsedLimit >= 1
    ? Math.min(parsedLimit, maxLimit)
    : defaultLimit;
  const skip = (safePage - 1) * safeLimit;
  return { page: safePage, limit: safeLimit, skip };
}

/**
 * Wrapper around fetch() that enforces a request timeout via AbortSignal.timeout.
 */
export function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  return fetch(url, {
    ...options,
    signal: options.signal || AbortSignal.timeout(timeoutMs)
  });
}
