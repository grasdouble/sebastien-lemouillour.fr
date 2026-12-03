import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { ThemeSelector } from '../ThemeSelector';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

it('identifies the active version even from an inner view and links to the other versions', () => {
  window.history.replaceState(null, '', '/signal/kitia');
  const { container } = render(<ThemeSelector />);
  container.querySelector('details')!.open = true;
  const options = within(screen.getByRole('navigation', { name: 'style.label' }));

  expect(options.getByRole('link', { name: 'style.signal' }).getAttribute('aria-current')).toBe('true');
  expect(options.getAllByRole('link')).toHaveLength(2);
  expect(options.getByRole('link', { name: 'style.studio' }).getAttribute('href')).toBe('/');
});
