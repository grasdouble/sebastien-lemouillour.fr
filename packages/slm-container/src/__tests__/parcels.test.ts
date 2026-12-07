import { describe, expect, it } from 'vitest';

import { PARCELS } from '../parcels';

describe('PARCELS', () => {
  it('contains at least one always-active parcel', () => {
    expect(PARCELS.some((parcel) => 'alwaysActive' in parcel && parcel.alwaysActive)).toBe(true);
  });

  it('keeps the language-switcher parcel always active', () => {
    expect(PARCELS).toContainEqual({ name: 'language-switcher', alwaysActive: true });
  });

  it('assigns each Portfolio URL to one page parcel', () => {
    const paths = PARCELS.flatMap((parcel) => ('path' in parcel ? [parcel.path] : []));
    expect(paths.toSorted()).toEqual(['/', '/contact', '/experience', '/projects', '/skills']);
  });

  it('ensures parcel names are unique', () => {
    const names = PARCELS.map((parcel) => parcel.name);

    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps global parcels separate from route-based parcels', () => {
    for (const parcel of PARCELS) {
      expect('alwaysActive' in parcel && 'path' in parcel).toBe(false);
    }
  });
});
