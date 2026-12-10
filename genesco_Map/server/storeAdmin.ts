import {
  hasOpenSearchRole,
  isStoreAdminRole,
  OpenSearchAuthIdentity,
} from '../common/storeAdmin';

/** Verify the *current request's* OpenSearch identity on the server.
 * Never authorize catalog writes using a username or role supplied by the browser.
 */
export const canCurrentUserManageStores = async (context: any): Promise<boolean> => {
  try {
    const client = context.core.opensearch.client.asCurrentUser;
    const result = await client.transport.request({
      method: 'GET',
      path: '/_plugins/_security/authinfo',
    });
    return isStoreAdminRole(result?.body ?? result);
  } catch {
    // Unavailable security information must never open up write access.
    return false;
  }
};

export interface CurrentUserRoleInfo {
  roles: string[];
  backend_roles: string[];
}

const toStringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((role): role is string => typeof role === 'string') : [];

export const getCurrentUserRoleInfo = async (context: any): Promise<CurrentUserRoleInfo> => {
  const client = context.core.opensearch.client.asCurrentUser;
  const result = await client.transport.request({
    method: 'GET',
    path: '/_plugins/_security/authinfo',
  });
  const authInfo = result?.body ?? result;
  if (typeof authInfo !== 'object' || authInfo === null) {
    throw new Error('Invalid response from OpenSearch authinfo');
  }
  const identity = authInfo as OpenSearchAuthIdentity;
  return {
    roles: toStringList(identity.roles),
    backend_roles: toStringList(identity.backend_roles),
  };
};

export const currentUserHasRole = async (context: any, role: string): Promise<boolean> => {
  try {
    return hasOpenSearchRole(await getCurrentUserRoleInfo(context), role);
  } catch {
    return false;
  }
};
