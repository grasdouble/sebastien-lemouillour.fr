import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { PortfolioFooter } from '../PortfolioFooter';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

it('offers the audience measurement window', () => {
  render(<PortfolioFooter />);

  const link = screen.getByRole('link', { name: 'footer.privacy' });

  expect(link.hasAttribute('data-patoune-privacy')).toBe(true);
});
