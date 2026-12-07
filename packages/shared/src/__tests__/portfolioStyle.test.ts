import { expect, it } from 'vitest';

import { isPortfolioPath } from '../portfolioStyle';

it.each(['/', '/experience/', '/skills', '/projects', '/contact'])('recognizes %s as a Portfolio URL', (path) =>
  expect(isPortfolioPath(path)).toBe(true)
);

it.each(['/studio/experience', '/studio/contact', '/editorial/', '/graphic', '/signal', '/signal/kitia/'])(
  'excludes unrecognized or retired URL %s',
  (path) => expect(isPortfolioPath(path)).toBe(false)
);
