const loaderEl = document.getElementById('lufa-loader');

export const showLoader = () => loaderEl?.classList.add('visible');
export const hideLoader = () => loaderEl?.classList.remove('visible');

export const loaderPreview = {
  bootstrap: () => Promise.resolve(),
  mount: () => {
    const el = document.getElementById('lufa-container');
    const indicator = loaderEl?.firstElementChild;
    if (!el || !indicator) return Promise.resolve();
    const preview = document.createElement('div');
    preview.className = 'lufa-loader-preview';
    preview.append(indicator.cloneNode(true));
    el.replaceChildren(preview);
    return Promise.resolve();
  },
  unmount: () => {
    const el = document.getElementById('lufa-container');
    if (el) el.innerHTML = '';
    return Promise.resolve();
  },
};
