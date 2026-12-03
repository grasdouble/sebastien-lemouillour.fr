import { expect, it } from 'vitest';

import { getPortfolioStyle } from '../portfolioStyle';

it('maps direct routes and Signal destinations to the correct parcel', () => {
  expect(getPortfolioStyle('/')).toBe('studio');
  expect(getPortfolioStyle('/editorial/')).toBeUndefined();
  expect(getPortfolioStyle('/graphic')).toBeUndefined();
  expect(getPortfolioStyle('/signal')).toBe('signal');
  expect(getPortfolioStyle('/signal/kitia/')).toBe('signal');
  expect(getPortfolioStyle('/signal/unknown')).toBeUndefined();
  expect(getPortfolioStyle('/experience')).toBeUndefined();
});
