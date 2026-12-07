import { afterEach, expect, it, vi } from 'vitest';

function deferModule(code: string) {
  const template = document.createElement('template');
  template.setAttribute('data-startup-module', '');
  const script = document.createElement('script');
  script.type = 'module';
  script.src = `data:text/javascript,${encodeURIComponent(code)}`;
  template.content.append(script);
  document.body.append(template);
}

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('installs the import map before evaluating the deferred modules in order', async () => {
  vi.stubEnv('MODE', 'production');
  const imports = { react: 'https://cdn.example.com/react.mjs' };
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ imports })));
  document.body.innerHTML = '<output id="startup-result"></output>';
  deferModule(`
    const map = JSON.parse(document.querySelector('script[type="importmap"]').textContent);
    document.querySelector('#startup-result').value = map.imports.react;
  `);
  deferModule(`
    document.querySelector('#startup-result').value += ' → ready';
  `);

  await import('../startup');

  await vi.waitFor(() => {
    expect(document.querySelector<HTMLOutputElement>('#startup-result')?.value).toBe(`${imports.react} → ready`);
  });
});
