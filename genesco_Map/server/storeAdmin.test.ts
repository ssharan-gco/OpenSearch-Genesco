import { canCurrentUserManageStores, currentUserHasRole } from './storeAdmin';

const contextFor = (request: () => Promise<unknown>) => ({
  core: { opensearch: { client: { asCurrentUser: { transport: { request } } } } },
});

describe('Server-side admin guard for store writes', () => {
  test('admin can manage stores using current-user OpenSearch auth info', async () => {
    const request = jest.fn(async () => ({ body: { user_name: 'admin' } }));
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(true);
    expect(request).toHaveBeenCalledWith({
      method: 'GET', path: '/_plugins/_security/authinfo',
    });
  });

  describe('Current user role check', () => {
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

  test('a non-admin with an admin-like role is denied', async () => {
    const request = async () => ({ body: { user_name: 'operator', roles: ['admin'] } });
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(false);
  });

  test('failure to retrieve the identity denies access', async () => {
    const request = async (): Promise<unknown> => { throw new Error('Security unavailable'); };
    expect(await canCurrentUserManageStores(contextFor(request))).toBe(false);
  });
});
