import { filterCatalogStores, pageCatalogStores } from './storeCatalogTable';
import type { CustomStore } from '../services/customStores';

const base = { siteId: '2101', name: 'Journeys Store', address: '123 Any St', city: 'Seattle', state: 'WA', zip: '98101', lat: 47.6, lon: -122.3 };
const stores: CustomStore[] = [
  { ...base, recordId: 'legacy' },
  { ...base, recordId: 'active', active: true },
  { ...base, recordId: 'inactive', active: false },
];
const filters = { search: '', brand: 'all' as const, state: 'all' };

describe('catalog activity filter', () => {
  it('includes legacy records as active and retains inactive records in All', () => {
    expect(filterCatalogStores(stores, { ...filters, activity: 'all' })).toHaveLength(3);
    expect(filterCatalogStores(stores, { ...filters, activity: 'active' }).map(s => s.recordId)).toEqual(['active', 'legacy']);
    expect(filterCatalogStores(stores, { ...filters, activity: 'inactive' }).map(s => s.recordId)).toEqual(['inactive']);
  });
  it('combines activity with the existing filters and clamps page after a toggle', () => {
    expect(filterCatalogStores(stores, { ...filters, state: 'OR', activity: 'inactive' })).toEqual([]);
    expect(filterCatalogStores(stores, { ...filters, search: 'Seattle', activity: 'inactive' })).toHaveLength(1);
    expect(pageCatalogStores(filterCatalogStores(stores, { ...filters, activity: 'inactive' }), 3).currentPage).toBe(1);
  });
});
