export interface OpenSearchAuthIdentity {
  roles?: unknown;
  backend_roles?: unknown;
}

export const hasOpenSearchRole = (authInfo: unknown, role: string): boolean => {
  if (typeof authInfo !== 'object' || authInfo === null) return false;
  const identity = authInfo as OpenSearchAuthIdentity;
  return [identity.roles, identity.backend_roles].some(
    (roles) => Array.isArray(roles) && roles.includes(role)
  );
};

export const isStoreAdminRole = (authInfo: unknown): boolean =>
  hasOpenSearchRole(authInfo, 'admin') || hasOpenSearchRole(authInfo, 'all_access');
