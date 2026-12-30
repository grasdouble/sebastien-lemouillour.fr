import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ExperienceSection } from '../ExperienceSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'fr' } }),
}));

vi.mock('@grasdouble/lufa_design-system', () => ({
  Container: ({
    children,
    as: As = 'div',
    id,
    'aria-labelledby': labelledBy,
  }: React.PropsWithChildren<{ as?: React.ElementType; id?: string; 'aria-labelledby'?: string }>) => (
    <As id={id} aria-labelledby={labelledBy}>
      {children}
    </As>
  ),
  Stack: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  Text: ({ children, as: As = 'span', id }: React.PropsWithChildren<{ as?: React.ElementType; id?: string }>) => (
    <As id={id}>{children}</As>
  ),
}));

afterEach(cleanup);

function renderExperienceSection() {
  render(
    <>
      <h1 id="experience-title">experience.title</h1>
      <ExperienceSection headingId="experience-title" />
    </>
  );
}

describe('ExperienceSection', () => {
  it('shows the dated career progression through the current Qlik role and Infotel frontend transition', () => {
    renderExperienceSection();

    const timeline = screen.getByRole('list', { name: 'experience.title' });
    expect(screen.getByRole('region', { name: 'experience.title' })).toBeTruthy();
    expect(within(timeline).getByRole('heading', { name: 'Talend → Qlik' })).toBeTruthy();
    expect(within(timeline).getByRole('heading', { name: 'experience.entries.talendPrincipal.role' })).toBeTruthy();
    expect(within(timeline).getByRole('heading', { name: /Infotel/ })).toBeTruthy();
    const dates = Array.from(timeline.querySelectorAll('time'), (date) => date.dateTime);
    expect(dates).toEqual(['2023-09', '2021-03', '2017-10', '2015-11', '2017-09']);
    expect(timeline.querySelector('time')?.textContent).toBe('sept. 2023');
  });

  it('lists earlier missions in descending date order', () => {
    renderExperienceSection();

    const disclosure = screen.getByText('experience.earlier').closest('details')!;
    const dates = Array.from(disclosure.querySelectorAll('li'), (item) => item.querySelector('time')?.dateTime);
    expect(dates).toEqual(['2013-05', '2013-02', '2009-11', '2007-06']);
  });
});
