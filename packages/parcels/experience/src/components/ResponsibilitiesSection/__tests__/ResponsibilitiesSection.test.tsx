import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ResponsibilitiesSection } from '../ResponsibilitiesSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
}));

vi.mock('@grasdouble/lufa_design-system', () => ({
  Card: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Container: ({
    children,
    as: As = 'div',
    ...props
  }: React.PropsWithChildren<{ as?: React.ElementType } & React.HTMLAttributes<HTMLElement>>) => (
    <As {...props}>{children}</As>
  ),
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span', id }: React.PropsWithChildren<{ as?: React.ElementType; id?: string }>) => (
    <As id={id}>{children}</As>
  ),
}));

describe('ResponsibilitiesSection', () => {
  afterEach(cleanup);

  it('leads with the AI point of contact and retains the other areas of responsibility', () => {
    render(<ResponsibilitiesSection />);

    expect(screen.getByRole('region', { name: 'responsibilities.title' })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'responsibilities.ai.title',
      'responsibilities.architecture.title',
      'responsibilities.quality.title',
      'responsibilities.teams.title',
    ]);
  });
});
