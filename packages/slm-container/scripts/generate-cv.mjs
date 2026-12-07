import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { env } from 'node:process';
import { URL } from 'node:url';
import { chromium } from '@playwright/test';

import { PORTFOLIO_CONTACT } from '../../shared/src/portfolio/contactContent.ts';
import { EARLIER_ROLES, INFOTEL, RECENT_MILESTONES } from '../../shared/src/portfolio/experienceContent.ts';
import en from '../../shared/src/portfolio/locales/en.json' with { type: 'json' };
import fr from '../../shared/src/portfolio/locales/fr.json' with { type: 'json' };
import { formatPortfolioMonth, PORTFOLIO_NAME } from '../../shared/src/portfolio/view.ts';

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapeHtml = (text) => text.replace(/[&<>"]/g, (character) => htmlEntities[character]);

function renderCv(language, { cv, experience, skills }, styles) {
  const { entries } = experience;
  const month = (value) => formatPortfolioMonth(value, language);
  const range = (start, end) => `${month(start)} – ${month(end)}`;
  const recent = RECENT_MILESTONES.map(({ id, date }, index) => {
    const period =
      index === 0 ? `${month(date)} – ${experience.present}` : range(date, RECENT_MILESTONES[index - 1].date);
    const role = id === 'qlik' ? entries.talendPrincipal.role : entries[id].role;
    const employer = id === 'qlik' ? 'Qlik' : 'Talend';
    const highlights = cv.highlights[id].map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join('');
    return `<li>
      <h4>${escapeHtml(`${employer} · ${role}`)}</h4>
      <p class="period">${escapeHtml(period)}</p>
      <ul class="highlights">${highlights}</ul>
    </li>`;
  }).join('');
  const earlier = EARLIER_ROLES.map(({ id, company, start, end }) => {
    return `<li>${escapeHtml(`${company} · ${entries[id].role}`)} <span class="period">${escapeHtml(range(start, end))}</span></li>`;
  }).join('');

  const contacts = Object.values(PORTFOLIO_CONTACT).map((url) => {
    return `<a href="${escapeHtml(url)}">${escapeHtml(url.replace(/^https:\/\/(?:www\.)?|\/$/g, ''))}</a>`;
  });

  return `<!doctype html>
<html lang="${language}">
<meta charset="utf-8">
<title>${escapeHtml(`${PORTFOLIO_NAME} — ${cv.title}`)}</title>
<style>${styles}</style>
<main>
  <header class="masthead">
    <h1>${escapeHtml(PORTFOLIO_NAME)}</h1>
    <p class="headline" lang="en">Principal Frontend Engineer</p>
    <p class="contact">${contacts.join('')}</p>
  </header>
  <section>
    <h2>${escapeHtml(experience.title)}</h2>
    <h3>Talend → Qlik</h3>
    <ol class="timeline" role="list">${recent}</ol>
    <div class="compact">
      <p><strong>Infotel</strong> · ${escapeHtml(entries.infotel.role)} <span class="period">${escapeHtml(range(INFOTEL.start, INFOTEL.end))}</span></p>
    </div>
    <div class="compact">
      <h3>${escapeHtml(cv.earlierRoles)}</h3>
      <ul class="compact-list" role="list">${earlier}</ul>
    </div>
  </section>
  <section>
    <h2>${escapeHtml(skills.title)}</h2>
    <ul class="compact-list" role="list">
      <li><strong>${escapeHtml(skills.groups.frontend)}</strong> · React, TypeScript, React Router, Redux, CSS Modules, i18n</li>
      <li><strong>${escapeHtml(skills.groups.architecture)}</strong> · ${escapeHtml([skills.practices.designSystems, skills.practices.microfrontends, skills.practices.monorepos].join(', '))}</li>
      <li><strong>${escapeHtml(skills.groups.quality)}</strong> · Vitest, Playwright, Cypress, Storybook</li>
      <li><strong>${escapeHtml(cv.buildAndCi)}</strong> · Vite, pnpm, GitHub Actions</li>
    </ul>
  </section>
</main>
</html>`;
}

export function validatePdf(pdf, language) {
  const options = { input: pdf, encoding: 'utf8', env: { ...env, LC_ALL: 'C' } };
  const info = execFileSync('pdfinfo', ['-'], options);
  const pages = Number(/^Pages:\s+(\d+)$/m.exec(info)?.[1]);
  if (!(pages >= 1 && pages <= 2)) {
    throw new Error(`${language}.pdf must have one or two pages; got ${pages || 'an unknown page count'}.`);
  }
  const text = execFileSync('pdftotext', ['-', '-'], options);
  if (!/[\p{L}\p{N}]/u.test(text)) throw new Error(`${language}.pdf has no extractable text.`);
  return pages;
}

if (import.meta.main) {
  const output = resolve(import.meta.dirname, '../dist/cv');
  const styles = (
    await Promise.all([
      readFile(new URL('../src/portfolio/brand.css', import.meta.url), 'utf8'),
      readFile(new URL('./application-cv.css', import.meta.url), 'utf8'),
    ])
  ).join('\n');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const documents = [];
    for (const [language, content] of Object.entries({ fr, en })) {
      await page.setContent(renderCv(language, content, styles));
      const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
      documents.push({ language, pdf, pages: validatePdf(pdf, language) });
    }

    await mkdir(output, { recursive: true });
    for (const { language, pdf, pages } of documents) {
      await writeFile(join(output, `${language}.pdf`), pdf);
      console.log(`Generated cv/${language}.pdf (${pages} page${pages === 1 ? '' : 's'})`);
    }
  } finally {
    await browser.close();
  }
}
