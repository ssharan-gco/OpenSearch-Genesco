import { hasOpenSearchRole, isStoreAdminUser } from './storeAdmin';

describe('Store management identity check', () => {
  it('permits the signed-in admin username', () => {
    expect(isStoreAdminUser({ user_name: 'admin', roles: ['all_access'] })).toBe(true);
  });

  it('does not grant management based on roles alone', () => {
    expect(isStoreAdminUser({ user_name: 'jane', roles: ['admin', 'all_access'] })).toBe(false);
    expect(isStoreAdminUser({ user_name: 'jane', backend_roles: ['admin'] })).toBe(false);
  });

  it('fails closed when identity is unknown', () => {
    expect(isStoreAdminUser(null)).toBe(false);
    expect(isStoreAdminUser({})).toBe(false);
    expect(isStoreAdminUser({ user_name: 'Admin' })).toBe(false);
    expect(isStoreAdminUser({ user_name: ['admin'] })).toBe(false);
  });
});

describe('OpenSearch role check', () => {
  it('matches a role from the authinfo roles list', () => {
    expect(hasOpenSearchRole({ roles: ['Business_Users'] }, 'Business_Users')).toBe(true);
  });

  it('matches a role from the authinfo backend_roles list', () => {
    expect(hasOpenSearchRole({ backend_roles: ['Business_Users'] }, 'Business_Users')).toBe(true);
  });

  it('does not match absent, malformed, or differently-cased roles', () => {
    expect(hasOpenSearchRole({ roles: ['business_users'] }, 'Business_Users')).toBe(false);
    expect(hasOpenSearchRole({ roles: 'Business_Users' }, 'Business_Users')).toBe(false);
    expect(hasOpenSearchRole(null, 'Business_Users')).toBe(false);
  });
});
