import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('loader', () => {
  beforeEach(() => {
    vi.resetModules();
  });
  it('shows and hides the loader and mounts the preview', async () => {
    document.body.innerHTML =
      '<div id="lufa-loader"><div role="progressbar" aria-label="Loading"></div></div><div id="lufa-container"></div>';
    const { showLoader, hideLoader, loaderPreview } = await import('../loader');
    showLoader();
    expect(document.getElementById('lufa-loader')?.classList.contains('visible')).toBe(true);
    hideLoader();
    expect(document.getElementById('lufa-loader')?.classList.contains('visible')).toBe(false);
    await loaderPreview.bootstrap();
    await loaderPreview.mount();
    const preview = document.querySelector('#lufa-container [role="progressbar"]');
    expect(preview?.getAttribute('aria-label')).toBe('Loading');
    expect(document.querySelector('#lufa-loader [role="progressbar"]')).not.toBe(preview);
    await loaderPreview.unmount();
    expect(document.getElementById('lufa-container')?.innerHTML).toBe('');
  });
  it('tolerates missing elements', async () => {
    document.body.innerHTML = '';
    const { showLoader, hideLoader, loaderPreview } = await import('../loader');
    expect(showLoader).not.toThrow();
    expect(hideLoader).not.toThrow();
    await loaderPreview.mount();
    await loaderPreview.unmount();
  });
});
