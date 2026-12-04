import type { SiteLocation } from './types';

/** Notes are keyed by indexed location, not store number (store numbers can repeat). */
export const INACTIVE_NOTE_PREFIX = 'INACT_';
export const inactiveStoreNoteScope = (site: SiteLocation): string => {
  const value = site.recordId || [site.siteId, site.name, site.address, site.city, site.state].join('|');
  // Two independent 32-bit hashes to make collisions across the catalog unlikely.
  let h1 = 2166136261 >>> 0;
  let h2 = 0x9e3779b9 >>> 0;
  for (let i = 0; i < value.length; i++) {
    const c = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return INACTIVE_NOTE_PREFIX + h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
};
