/** Admin-only store management is tied to the signed-in username, not a UI role label.
 * Fail closed when the authenticated username is absent or cannot be verified.
 */
export interface OpenSearchAuthIdentity {
  user_name?: unknown;
  roles?: unknown;
  backend_roles?: unknown;
}

export const isStoreAdminUser = (authInfo: unknown): boolean =>
  typeof authInfo === 'object' &&
  authInfo !== null &&
  (authInfo as OpenSearchAuthIdentity).user_name === 'admin';

export const hasOpenSearchRole = (authInfo: unknown, role: string): boolean => {
  if (typeof authInfo !== 'object' || authInfo === null) return false;
  const identity = authInfo as OpenSearchAuthIdentity;
  return [identity.roles, identity.backend_roles].some(
    (roles) => Array.isArray(roles) && roles.includes(role)
  );
};
