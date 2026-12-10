import {
  canCurrentUserManageStores,
  currentUserHasRole,
  getCurrentUserRoleInfo,
} from './storeAdmin';

const contextFor = (request: () => Promise<unknown>) => ({
  core: { opensearch: { client: { asCurrentUser: { transport: { request } } } } },
});

describe('Server-side role guard for store writes', () => {
  test('a user with the admin role can manage stores using current-user OpenSearch auth info', async () => {
    const request = jest.fn(async () => ({ body: { user_name: 'operator', roles: ['admin'] } }));
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(true);
    expect(request).toHaveBeenCalledWith({
      method: 'GET', path: '/_plugins/_security/authinfo',
    });
  });

  describe('Current user role check', () => {
    test('returns roles and backend roles for the current user', async () => {
      const request = async () => ({
        body: { roles: ['all_access'], backend_roles: ['Business_Users'] },
      });
      expect(await getCurrentUserRoleInfo(contextFor(request))).toEqual({
        roles: ['all_access'],
        backend_roles: ['Business_Users'],
      });
    });

    test('matches roles from the current user auth info', async () => {
      const request = async () => ({ body: { backend_roles: ['Business_Users'] } });
      expect(await currentUserHasRole(contextFor(request), 'Business_Users')).toBe(true);
    });

    test('denies access when auth info cannot be retrieved', async () => {
      const request = async (): Promise<unknown> => {
        throw new Error('Security unavailable');
      };
      expect(await currentUserHasRole(contextFor(request), 'Business_Users')).toBe(false);
    });
  });

  test('a user with the all_access role can manage stores', async () => {
    const request = async () => ({ body: { user_name: 'operator', roles: ['all_access'] } });
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(true);
  });

  test('a user without an admin role is denied', async () => {
    const request = async () => ({ body: { user_name: 'admin', roles: ['Business_Users'] } });
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(false);
  });

  test('failure to retrieve the identity denies access', async () => {
    const request = async (): Promise<unknown> => { throw new Error('Security unavailable'); };
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(false);
  });
});
