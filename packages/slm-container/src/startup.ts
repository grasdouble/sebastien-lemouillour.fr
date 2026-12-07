import { bootstrap } from './bootstrap';

void bootstrap(import.meta.env.MODE, async () => {
  for (const template of document.querySelectorAll<HTMLTemplateElement>('template[data-startup-module]')) {
    // Vite supplies the module URLs; static imports would run before the map is registered.
    const source = template.content.querySelector('script')!.getAttribute('src')!;
    await import(/* @vite-ignore */ new URL(source, document.baseURI).href);
  }
});
