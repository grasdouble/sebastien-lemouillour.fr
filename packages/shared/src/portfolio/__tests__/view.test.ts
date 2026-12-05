import React from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { createPortfolioParcel, formatPortfolioMonth, usePortfolioFragment } from '../view';

afterEach(() => {
  cleanup();
  document.getElementById('lufa-container')?.remove();
  window.history.replaceState(null, '', '/');
});

it('mounts and unmounts the active view, and reports a missing host', async () => {
  const parcel = createPortfolioParcel(() => React.createElement('h1', null, 'Signal'));
  await expect(parcel.mount()).rejects.toThrow('Portfolio container not found');
  const host = document.createElement('div');
  host.id = 'lufa-container';
  document.body.append(host);

  await parcel.bootstrap();
  await act(async () => {
    await parcel.mount();
    expect(host.querySelector('h1')?.textContent).toBe('Signal');
  });
  await act(parcel.unmount);
  expect(host.querySelector('h1')).toBeNull();
});

it('restores a fragment once the requested section is mounted', () => {
  const host = document.createElement('section');
  host.id = 'lufa-container';
  const scrollIntoView = vi.fn();
  host.scrollIntoView = scrollIntoView;
  document.body.append(host);

  const noFragment = renderHook(usePortfolioFragment);
  expect(scrollIntoView).not.toHaveBeenCalled();
  noFragment.unmount();

  window.history.replaceState(null, '', '/#lufa-container');
  renderHook(usePortfolioFragment);
  expect(scrollIntoView).toHaveBeenCalledOnce();
});

it('formats a career month in the active language without shifting its date', () => {
  expect(formatPortfolioMonth('2023-09', 'fr-FR')).toBe('sept. 2023');
  expect(formatPortfolioMonth('2023-09', 'en')).toBe('Sep 2023');
});
