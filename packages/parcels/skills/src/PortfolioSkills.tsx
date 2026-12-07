import React from 'react';
import { useTranslation } from 'react-i18next';

import { Card, Cluster, Container, Stack, Text } from '@grasdouble/lufa_design-system';

import './Skills.css';

import agentAuthoring from './assets/skills/agent-authoring.svg?raw';
import angular from './assets/skills/angular.svg?raw';
import claude from './assets/skills/claude.svg?raw';
import cssModules from './assets/skills/cssmodules.svg?raw';
import cypress from './assets/skills/cypress.svg?raw';
import designSystems from './assets/skills/design-systems.svg?raw';
import docker from './assets/skills/docker.svg?raw';
import eslint from './assets/skills/eslint.svg?raw';
import copilot from './assets/skills/github-copilot.svg?raw';
import githubActions from './assets/skills/githubactions.svg?raw';
import internationalization from './assets/skills/internationalization.svg?raw';
import ionic from './assets/skills/ionic.svg?raw';
import microfrontends from './assets/skills/microfrontends.svg?raw';
import monorepos from './assets/skills/monorepos.svg?raw';
import node from './assets/skills/nodejs.svg?raw';
import npm from './assets/skills/npm.svg?raw';
import ohMyPi from './assets/skills/oh-my-pi.svg?raw';
import openCode from './assets/skills/opencode.svg?raw';
import oxfmt from './assets/skills/oxfmt.svg?raw';
import oxlint from './assets/skills/oxlint.svg?raw';
import playwright from './assets/skills/playwright.svg?raw';
import pnpm from './assets/skills/pnpm.svg?raw';
import prettier from './assets/skills/prettier.svg?raw';
import reactRouter from './assets/skills/react-router.svg?raw';
import react from './assets/skills/react.svg?raw';
import redux from './assets/skills/redux.svg?raw';
import skillAuthoring from './assets/skills/skill-authoring.svg?raw';
import spa from './assets/skills/spa.svg?raw';
import storybook from './assets/skills/storybook.svg?raw';
import tanstackRouter from './assets/skills/tanstack-router.svg?raw';
import terminalInterfaces from './assets/skills/terminal-interfaces.svg?raw';
import typescript from './assets/skills/typescript.svg?raw';
import vite from './assets/skills/vitejs.svg?raw';
import vitest from './assets/skills/vitest.svg?raw';

const skillGroups = [
  {
    id: 'frontend',
    skills: [
      ['React', react],
      ['TypeScript', typescript],
      ['React Router', reactRouter],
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
      ['SPA', spa],
      ['microfrontends', microfrontends, true],
      ['monorepos', monorepos, true],
    ],
  },
  {
    id: 'quality',
    skills: [
      ['Vitest', vitest],
      ['Playwright', playwright],
      ['Cypress', cypress],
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
      ['npm', npm],
      ['pnpm', pnpm],
      ['Docker', docker],
      ['GitHub Actions', githubActions],
      ['CLI/TUI', terminalInterfaces],
    ],
  },
  {
    id: 'ai',
    skills: [
      ['Claude', claude],
      ['GitHub Copilot', copilot],
      ['OpenCode', openCode],
      ['Oh My Pi', ohMyPi],
      ['agentAuthoring', agentAuthoring, true],
      ['skillAuthoring', skillAuthoring, true],
    ],
  },
] as const;

export function PortfolioSkills({ headingId }: { headingId: string }) {
  const { t } = useTranslation('portfolio');

  const content = (
    <Stack direction="vertical" spacing="compact">
      <p>{t('skills.intro')}</p>
      <div className="portfolio-skill-groups">
        {skillGroups.map(({ id, skills }) => {
          const groupHeadingId = `portfolio-skills-${id}`;
          return (
            <Card key={id} padding="sm" radius="md" shadow="none">
              <Stack direction="vertical" spacing="default">
                <Cluster spacing="tight" align="center" justify="space-between">
                  <Text as="h2" id={groupHeadingId} variant="h5" weight="semibold">
                    {t(`skills.groups.${id}`)}
                  </Text>
                  <span className="portfolio-skill-count">{t('skills.count', { count: skills.length })}</span>
                </Cluster>
                <Cluster
                  as="ul"
                  spacing="default"
                  align="stretch"
                  className="portfolio-skill-tiles"
                  aria-labelledby={groupHeadingId}
                  role="list"
                >
                  {skills.map(([label, icon, translate]) => (
                    <li key={label}>
                      <Stack direction="vertical" align="center" spacing="compact" className="portfolio-skill-tile">
                        {/* Only bundled SVGs are inlined so CSS can animate their vector shapes. */}
                        <span
                          className="portfolio-skill-icon"
                          data-skill-icon={label}
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: icon }}
                        />
                        <Text as="span" variant="body" weight="semibold" align="center">
                          {translate ? t(`skills.practices.${label}`) : label}
                        </Text>
                      </Stack>
                    </li>
                  ))}
                </Cluster>
              </Stack>
            </Card>
          );
        })}
      </div>
    </Stack>
  );

  return (
    <Container id="skills" as="section" size="lg" aria-labelledby={headingId} tabIndex={-1}>
      {content}
    </Container>
  );
}
