import { hasOpenSearchRole, isStoreAdminRole } from './storeAdmin';

describe('Store management role check', () => {
  it('permits admin and all_access roles without requiring a specific username', () => {
    expect(isStoreAdminRole({ user_name: 'operator', roles: ['admin'] })).toBe(true);
    expect(isStoreAdminRole({ user_name: 'operator', roles: ['all_access'] })).toBe(true);
  });

  it('does not permit other roles', () => {
    expect(isStoreAdminRole({ user_name: 'admin', roles: ['Business_Users'] })).toBe(false);
    expect(isStoreAdminRole({ backend_roles: ['Business_Users'] })).toBe(false);
  });

  it('fails closed when roles are unknown', () => {
    expect(isStoreAdminRole(null)).toBe(false);
    expect(isStoreAdminRole({})).toBe(false);
    expect(isStoreAdminRole({ roles: 'admin' })).toBe(false);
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
