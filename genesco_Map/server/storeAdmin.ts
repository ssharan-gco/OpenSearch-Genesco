import { hasOpenSearchRole, isStoreAdminUser } from '../common/storeAdmin';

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
    return isStoreAdminUser(result?.body ?? result);
  } catch {
    // Unavailable security information must never open up write access.
    return false;
  }
};

export const currentUserHasRole = async (context: any, role: string): Promise<boolean> => {
  try {
    const client = context.core.opensearch.client.asCurrentUser;
    const result = await client.transport.request({
      method: 'GET',
      path: '/_plugins/_security/authinfo',
    });
    return hasOpenSearchRole(result?.body ?? result, role);
  } catch {
    return false;
  }
};
