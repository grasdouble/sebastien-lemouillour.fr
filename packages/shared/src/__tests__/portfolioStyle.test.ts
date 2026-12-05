import { expect, it } from 'vitest';

import { isStudioPath } from '../portfolioStyle';

it.each(['/', '/studio/experience/', '/studio/skills', '/studio/projects', '/studio/contact'])(
  'recognizes %s as a Studio URL',
  (path) => expect(isStudioPath(path)).toBe(true)
);

it.each(['/studio/unknown', '/editorial/', '/graphic', '/signal', '/signal/kitia/', '/experience'])(
  'excludes unrecognized or retired URL %s',
  (path) => expect(isStudioPath(path)).toBe(false)
);
