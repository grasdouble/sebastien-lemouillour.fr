import React from 'react';
import { useTranslation } from 'react-i18next';

import { Card, Cluster, Stack, Text } from '@grasdouble/lufa_design-system';

import agentAuthoring from './assets/skills/agent-authoring.svg?inline';
import angular from './assets/skills/angular.svg?inline';
import claude from './assets/skills/claude.svg?inline';
import cssModules from './assets/skills/cssmodules.svg?inline';
import designSystems from './assets/skills/design-systems.svg?inline';
import docker from './assets/skills/docker.svg?inline';
import eslint from './assets/skills/eslint.svg?inline';
import copilot from './assets/skills/github-copilot.svg?inline';
import githubActions from './assets/skills/githubactions.svg?inline';
import internationalization from './assets/skills/internationalization.svg?inline';
import ionic from './assets/skills/ionic.svg?inline';
import microfrontends from './assets/skills/microfrontends.svg?inline';
import monorepos from './assets/skills/monorepos.svg?inline';
import node from './assets/skills/nodejs.svg?inline';
import ohMyPi from './assets/skills/oh-my-pi.svg?inline';
import oxfmt from './assets/skills/oxfmt.svg?inline';
import oxlint from './assets/skills/oxlint.svg?inline';
import playwright from './assets/skills/playwright.svg?inline';
import pnpm from './assets/skills/pnpm.svg?inline';
import prettier from './assets/skills/prettier.svg?inline';
import react from './assets/skills/react.svg?inline';
import redux from './assets/skills/redux.svg?inline';
import skillAuthoring from './assets/skills/skill-authoring.svg?inline';
import storybook from './assets/skills/storybook.svg?inline';
import tanstackRouter from './assets/skills/tanstack-router.svg?inline';
import terminalInterfaces from './assets/skills/terminal-interfaces.svg?inline';
import typescript from './assets/skills/typescript.svg?inline';
import vite from './assets/skills/vitejs.svg?inline';
import vitest from './assets/skills/vitest.svg?inline';

const skillGroups = [
  {
    id: 'frontend',
    skills: [
      ['React', react],
      ['TypeScript', typescript],
      ['TanStack Router', tanstackRouter],
      ['Redux', redux],
      ['CSS Modules', cssModules],
      ['Angular', angular],
      ['Ionic', ionic],
      ['i18n', internationalization],
    ],
  },
  {
    id: 'architecture',
    skills: [
      ['designSystems', designSystems, true],
      ['microfrontends', microfrontends, true],
      ['monorepos', monorepos, true],
    ],
  },
  {
    id: 'quality',
    skills: [
      ['Vitest', vitest],
      ['Playwright', playwright],
      ['Storybook', storybook],
      ['ESLint', eslint],
      ['Prettier', prettier],
      ['Oxlint', oxlint],
      ['Oxfmt', oxfmt],
    ],
  },
  {
    id: 'tooling',
    skills: [
      ['Node.js', node],
      ['Vite', vite],
      ['pnpm', pnpm],
      ['Docker', docker],
      ['GitHub Actions', githubActions],
      ['terminalInterfaces', terminalInterfaces, true],
    ],
  },
  {
    id: 'ai',
    skills: [
      ['Claude', claude],
      ['GitHub Copilot', copilot],
      ['Oh My Pi', ohMyPi],
      ['agentAuthoring', agentAuthoring, true],
      ['skillAuthoring', skillAuthoring, true],
    ],
  },
] as const;

export function PortfolioSkills() {
  const { t } = useTranslation('landing-page');

  return (
    <section id="skills" aria-labelledby="portfolio-skills-title" tabIndex={-1}>
      <Stack direction="vertical" spacing="compact">
        <Text as="h2" id="portfolio-skills-title" variant="h4">
          {t('skills.title')}
        </Text>
        <p>{t('skills.intro')}</p>
        <div className="portfolio-skill-groups">
          {skillGroups.map(({ id, skills }) => {
            const headingId = `portfolio-skills-${id}`;
            return (
              <Card key={id} padding="sm" radius="md" shadow="none">
                <Stack direction="vertical" spacing="compact">
                  <Cluster spacing="tight" align="center" justify="space-between">
                    <Text as="h3" id={headingId} variant="h5" weight="semibold">
                      {t(`skills.groups.${id}`)}
                    </Text>
                    <span className="portfolio-skill-count">{t('skills.count', { count: skills.length })}</span>
                  </Cluster>
                  <ul className="portfolio-skill-tiles" aria-labelledby={headingId} role="list">
                    {skills.map(([label, icon, translate]) => (
                      <li key={label}>
                        <img className="portfolio-skill-icon" src={icon} width={32} height={32} alt="" />
                        <Text as="span" variant="body-small" weight="semibold">
                          {translate ? t(`skills.practices.${label}`) : label}
                        </Text>
                      </li>
                    ))}
                  </ul>
                </Stack>
              </Card>
            );
          })}
        </div>
      </Stack>
    </section>
  );
}
