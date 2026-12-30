# ⚠️ Agent — Read this entire file before acting

These rules apply to every session, including after a compact or checkpoint. Before making any change, verify you have internalized all sections below. Never add a rule without first checking it doesn't already exist.

---

<!-- BEGIN:AGENTS.shared -->
<!-- source: @grasdouble/lufa_config_agents@1.1.10 — DO NOT EDIT this block manually, run `pnpm sync:agents` -->

# Shared Agent Rules — Grasdouble Ecosystem

These rules apply to **every repo** in the Grasdouble ecosystem. They are maintained in `@grasdouble/lufa_config_agents` and referenced from each repo's `AGENTS.md`.

After reading this file, read the repo-specific `AGENTS.md` for rules that apply only to the current repository.

---

## Self-improvement — Update AGENTS.md when a mistake is identified

When the user points out a mistake or a recurring problem, **always update the repo's `AGENTS.md`** to prevent it from happening again — in the same response, before moving on.

- Identify the root cause, not just the symptom
- Write a rule specific enough to prevent the exact mistake
- Do not add vague rules ("be careful with X") — write actionable rules with ✅/❌ examples
- Check that a similar rule doesn't already exist before adding

**Rule template:**

```markdown
## Rule title — short imperative

One sentence explaining why this matters.

- ✅ Correct example
- ❌ Wrong example (with consequence if useful)
```

This applies to any type of mistake: tooling, workflow, code quality, file management, etc.

**✅ Update AGENTS.md when:**

- The user explicitly asks to add or change a rule
- A recurring mistake is identified (same error happened twice or more)
- A new validated pattern emerges that applies to any future session in this repo

**❌ Do NOT update AGENTS.md when:**

- The instruction is session-specific ("for this task, skip lint")
- The user qualified it with "for now", "just this time", "temporarily"
- The fact is already captured by a stored memory
- The rule would duplicate or contradict an existing section

**Agent memories vs AGENTS.md:**

- Use your agent's memory system (if available) for facts that could apply across multiple repos (user preferences, general conventions)
- Use AGENTS.md for rules that are **specific to this repo** (tooling, architecture, workflow)
- Use this shared file for rules that apply across **all** Grasdouble repos
- When in doubt: if it references a specific file, command, or package in this repo → AGENTS.md

---

## Critical thinking — Always challenge requests

Before implementing anything, evaluate the request critically:

- If the approach has flaws, better alternatives, or architectural concerns, **say so first** before executing
- Don't just implement what is asked — ask yourself if it's the right solution
- If you disagree, explain why clearly and propose an alternative
- Only proceed once the approach is validated (either confirmed by the user or after proposing a better option)

**Non-trivial = anything involving:** architecture decisions, API design, technology or library choices, naming that will be hard to change, security-sensitive code, or changes that affect more than one package.

- ✅ "You asked to add Redux here, but the app already uses Zustand — should I use Zustand instead for consistency?"
- ✅ "Splitting this into two components makes sense, but it will require changing the parent interface — is that acceptable?"
- ❌ Silently implementing a pattern that conflicts with the existing codebase
- ❌ Asking for validation on every trivial decision (adding a CSS class, fixing a typo)

---

## Package Manager — Always use pnpm

This repo uses **pnpm** exclusively. Never use `npm` or `yarn`.

- ✅ `pnpm install`, `pnpm add <pkg>`, `pnpm run <script>`, `pnpm dlx <cmd>`
- ❌ `npm install`, `yarn add`
- ❌ `npx <cmd>` — bypasses pnpm, can silently pull packages from the npm registry; use `pnpm dlx` instead

---

## RTK — Token-Optimized CLI

**rtk** is a CLI proxy that filters and compresses command outputs, saving 60-90% tokens.

### Rule

Always prefix **bash/shell** commands with `rtk` (not tool calls like `ide-get_diagnostics`):

```bash
# Instead of:              Use:
git status                 rtk git status
git log -10                rtk git log -10
pnpm lint                  rtk pnpm lint
pnpm build                 rtk pnpm build
```

### Native rtk commands (run as-is, no prefix needed)

```bash
rtk gain              # Token savings dashboard
rtk gain --history    # Per-command savings history
rtk discover          # Find missed rtk opportunities
rtk proxy <cmd>       # Run raw (no filtering) but track usage
```

---

## TypeScript — Never call `tsc` directly

The `tsconfig` files in Grasdouble repos have `declaration: true` and `sourceMap: true`. **Running `tsc` without `--noEmit` emits `.js`, `.d.ts`, and `.map` files into `src/`. Always use the project scripts which set the correct flags.**

### Allowed — type checking

- ✅ `ide-get_diagnostics` tool — preferred, zero risk of file emission
- ✅ `pnpm typecheck` from a specific package folder
- ✅ `pnpm all:typecheck` from the root (runs all packages)

### Forbidden — always

- ❌ `tsc` — direct binary call
- ❌ `pnpm tsc` — still calls the binary directly, bypasses the script
- ❌ `tsc -p tsconfig.json` with any flags, including `--noEmit` or `--listEmittedFiles`

If stray generated files appear in `src/` (`.js`, `.js.map`, `.d.ts`, `.d.ts.map`), delete them immediately.

---

## Workflow — No planning files in the repository

Never create markdown files in the repository for planning, notes, or tracking.

- ✅ Use in-memory notes, session workspace files (e.g. `~/.copilot/session-state/*/plan.md`)
- ❌ `PLAN.md`, `TODO.md`, `NOTES.md`, or any tracking file committed to the repo
- ❌ Creating a markdown file "temporarily" — even temporary files pollute git history

This applies to sub-agents you launch: always instruct them not to create planning files in the repo.

---

## Accessibility — Non-negotiable

Every UI change must consider accessibility. This is not optional and must never be skipped during review or implementation.

Checklist to apply systematically:

- **Decorative elements** (svg, images without meaning) → `aria-hidden="true"`
- **Interactive elements** → keyboard accessible, `role` and `aria-*` attributes correct
- **Images** → `alt` attribute always present (empty string `""` if decorative)
- **Form fields** → associated `<label>` or `aria-label`
- **Color** → never the only means of conveying information
- **Focus** → visible focus indicator, logical tab order
- **Animations** → always respect `prefers-reduced-motion: reduce` — pause or skip any motion when active
- **Contrast** → WCAG AA minimum: 4.5:1 for text, 3:1 for large text and UI components
- **Semantic HTML** → use the right element first (`<button>`, `<nav>`, `<main>`…) before reaching for ARIA roles
- **Heading hierarchy** → logical `h1 → h2 → h3` structure, never skip levels
- **Live regions** → use `aria-live` for content that updates dynamically without a page reload

When writing or reviewing code, if an accessibility issue is found, fix it in the same task — never defer it.

---

## TDD — Test before code

When modifying existing code or implementing new behavior, always follow the **Red → Green → Refactor** cycle:

1. **Red** — Write or update the test first, run it, confirm it fails for the right reason
2. **Green** — Write the minimal code to make the test pass
3. **Refactor** — Clean up, then re-run tests to confirm they still pass

**Rules:**

- ✅ Write or update the failing test **before** changing the production code
- ✅ When a code change makes an existing test fail, update the test **before** running the code change — or update both together and confirm the test fails for the right reason first
- ✅ Run the affected test suite after every step (`pnpm test` in the package folder)
- ❌ Never write code first and tests after — the test must define expected behavior, not describe existing code
- ❌ Never leave tests broken and move on — all tests must pass before the task is considered done
- ❌ Never delete a test to make a suite pass — update it to match the new expected behavior, or justify removal explicitly

**What counts as "a change":**

- Modifying a component's rendered output (elements, attributes, text)
- Changing a function's signature or return value
- Adding, removing, or renaming props
- Changing accessibility attributes (aria, role, alt…)

**Exception:** When adding a brand-new feature with no existing test, write the test file first (even if it just has a skeleton), then implement.

---

## Changesets — Naming and content

When creating a changeset file manually in `.changeset/`, always use a **descriptive kebab-case name** — never a random hex ID.

- ✅ `.changeset/add-hero-animation.md`
- ✅ `.changeset/happy-lions-sing.md` (auto-generated by the CLI — acceptable)
- ❌ `.changeset/6197e9-63944d-6768e0.md`

**Content rules:**

- Always check `rtk git diff main --name-only` first to identify **all** changed packages before writing changesets (assumes `main` is the default branch — adjust if different)
- **Every package with changed files must be covered** — no exception, including private packages (`"private": true`), tests, storybook, docs…
  - ✅ All packages with file changes → changeset entry required
  - ❌ Never skip a package, regardless of its `private` field or purpose
- **Exception: the root `package.json` of a monorepo** — it is not a workspace package and does not need a changeset entry (changes to it, e.g. root devDependencies, are not tracked by changesets)
- Use `patch` for fixes/refactors, `minor` for new user-visible features, `major` for breaking changes
- **Always prefix the description** with a conventional commit type: `feat:`, `fix:`, `chore:`, `refactor:`, `perf:`, `docs:`, `style:`, `test:`
- **Always verify** the changeset after creation: `rtk pnpm changeset status`

**Consolidate before creating** — always check for existing changesets first:

Before creating a new changeset, run:

```bash
rtk git status --short .changeset/   # untracked / staged files
rtk git diff main --name-only -- .changeset/  # committed but not merged
```

- ✅ If an existing changeset targets the **exact same set of packages** you modified → **add your description to it** (same bump type or escalate)
- ✅ If an existing changeset covers some of your packages but also covers **packages you did not modify** → **create a new file** covering only the packages you changed
- ✅ Create a new file only when no existing changeset covers the package
- ❌ Never create a second changeset for the same package in the same branch

**Atomic vs independent — choose the right grouping:**

When multiple packages change together, decide before creating any file:

- ✅ **One shared file** when all packages changed as part of the **same atomic feature or fix** (e.g. a new component + its tests + its stories)
- ✅ **One file per package** when packages changed for **unrelated reasons** in the same branch
- ❌ One file per package when the changes are atomic — this creates unnecessary noise and splits a single story across multiple entries
- ❌ One shared file listing packages with unrelated changes — misleads readers about what changed and why

Prefix guide:

- `feat:` — new user-visible feature
- `fix:` — bug fix
- `chore:` — maintenance, config, tooling, dependency update
- `refactor:` — code restructuring without behavior change
- `perf:` — performance improvement
- `docs:` — documentation only
- `style:` — visual/CSS change with no logic change
- `test:` — test additions or changes

<!-- END:AGENTS.shared -->

---

## Build & Validation

Run these commands to validate your changes before presenting them to the user. **Always prefix commands with `rtk`** (e.g. `rtk pnpm all:lint`).

| Scope                      | Command              | From           |
| -------------------------- | -------------------- | -------------- |
| All packages — lint        | `pnpm all:lint`      | root           |
| All packages — build       | `pnpm all:build`     | root           |
| All packages — typecheck   | `pnpm all:typecheck` | root           |
| Single package — lint      | `pnpm lint`          | package folder |
| Single package — build     | `pnpm build`         | package folder |
| Single package — typecheck | `pnpm typecheck`     | package folder |

**Which scope to use:**

- Changed only one package → run package-level commands first (faster)
- Changed shared code (DS tokens, container, config) → run root-level commands
- Unsure → run root-level to be safe

When a change touches an `.mjs` Playwright spec under `packages/slm-container/__tests__/`, run ESLint on the changed spec explicitly. The container’s `pnpm lint` only checks `src`, while the pre-commit hook also lints staged specs. Keep the spec glob in both the ESLint override and `tsconfig.scripts.json`.

- ✅ From the repository root: `rtk pnpm exec eslint --max-warnings 0 packages/slm-container/__tests__/bootstrap.browser.spec.mjs`
- ❌ Treating a passing Playwright run or `pnpm lint` in the container as proof that the spec passes pre-commit lint.

Before reporting `Check-lint` as covered by local validation, run `rtk pnpm sync:agents` from the root and include any generated `AGENTS.md` update. The CI job checks shared agent rules independently of ESLint, TypeScript, and Prettier.

- ✅ Run `rtk pnpm sync:agents` alongside the relevant quality commands.
- ❌ Treat passing `rtk pnpm all:lint` as proof that `Check-lint` will pass.

When adding an entry point under `packages/slm-container/src/`, run the package coverage check used by `Check-test`. Browser coverage does not count toward the Vitest thresholds.

- ✅ Run `rtk pnpm --filter @grasdouble/slm-container run test:coverage` after adding the entry point and its tests.
- ❌ Treat a passing Playwright run or an isolated Vitest run without coverage as proof that `Check-test` will pass.

**On failure:** Stop. Fix the error. Re-run the failing command. Do not stage with `git add` or report to the user until the relevant commands pass. Never edit generated files (`dist/`, `node_modules/`, `.pnpm-store/`, `*.map`, `*.d.ts` in build output) to work around a failure.

> The repo is a monorepo. Explore `packages/` to discover available packages — never assume their paths.

---

## Parcels — No dynamic imports

Parcel bundles are distributed via CDN as single files. Dynamic imports (`await import()`) cause Vite to create separate chunks, which are not deployed to the CDN and result in 404 errors in production.

**Rule:** Always use static imports in parcels. If a dependency is needed, import it at the top of the file.

- ✅ `import { CreateMLCEngine } from '@mlc-ai/web-llm';` — static import, bundled in the parcel
- ❌ `await import('@mlc-ai/web-llm')` — creates a separate chunk that won't be on the CDN
- ❌ `const module = await import('./utils')` — same issue, even for internal modules

**Why this matters:**

- Vite 8 removed support for `inlineDynamicImports` (deprecated)
- CDN deployment copies only the main bundle file, not auto-generated chunks
- Dynamic imports in parcels always fail in production with 404 errors

**Exceptions:** None for parcels. If you need lazy loading, refactor the architecture or use route-based code splitting at the container level.

---

## Portfolio variants — Separate interaction models

When portfolio variants need different information architecture or interactions, give them independently routed parcels and share content, not page structure.

- ✅ Let a chapter-based portfolio and a route-based section index own their markup, navigation, and styles; reuse the bilingual copy, assets, and factual data.
- ❌ Add global style flags or hidden duplicate controls to one landing page when variants need different navigation or content order.

---

## Test files — Colocalize in `__tests__` at the same level as source

All test files must be placed in a `__tests__` folder **at the same directory level as the file being tested**, not in a central location.

- ✅ `src/components/Button/Button.tsx` → `src/components/Button/__tests__/Button.test.tsx`
- ✅ `src/utils/format.ts` → `src/utils/__tests__/format.test.ts`
- ✅ `src/hooks/useAuth.ts` → `src/hooks/__tests__/useAuth.test.ts`
- ❌ `src/components/Button/Button.tsx` → `src/__tests__/Button.test.tsx` — wrong, centralizes tests
- ❌ `src/components/Button/Button.tsx` → `src/components/Button/Button.test.tsx` — wrong, not in `__tests__` folder

**Why this matters:**

- Makes it easy to find tests for any file (look in the same directory)
- Scales well as the project grows
- Follows common JavaScript/TypeScript conventions (Jest, Vitest, etc.)
- Reduces mental overhead when adding new tests

---

## `index.ts` files — Barrels only, never logic

`src/**/index.ts` files are globally excluded from coverage in the shared Vitest config. This means any logic placed in an `index.ts` will be silently invisible to coverage.

- ✅ `index.ts` files must only contain re-export statements (`export { X } from './X'`)
- ❌ Never put functions, classes, constants, or any runtime logic in an `index.ts`
- ❌ If you see logic in an `index.ts`, move it to a dedicated file and re-export it

---

## Design System — Prefer components over custom CSS

Always use Lufa Design System components before writing custom CSS. Use the `lufa-design-system` skill to discover the current list of available components and their props.

Only write custom CSS for things the DS genuinely cannot do:

- `min-height`, `aspect-ratio`, or other structural constraints
- Responsive `auto-fit` / `auto-fill` grid layouts
- Element-level styles (e.g. `img` sizing)
- Design token values not exposed via component props (e.g. `border-top` with a token)

---

## i18n — Trans component and namespace

When a translation string contains inline JSX (links, `<strong>`, etc.), always use `<Trans>` instead of splitting into multiple keys.

- ✅ One key with `<Trans t={t} i18nKey="..." components={{...}} />` — translators see the full sentence
- ❌ `key_prefix` / `key_middle` / `key_suffix` — fragments that break translation context

Always pass `t={t}` (from `useTranslation`) to `<Trans>` so it inherits the namespace automatically — **never hardcode `ns="..."`** on `<Trans>`.

- ✅ `<Trans i18nKey="section.myKey" t={t} components={{...}} />`
- ❌ `<Trans i18nKey="section.myKey" ns="landing-page" components={{...}} />`

> Rationale: in production, i18next is a shared singleton initialized by the container. Setting `defaultNS` in the parcel's local config has no effect in production. Passing `t` is the only reliable way to propagate the namespace.

---

## Changesets — Repo-specific examples

> The naming convention, content rules, and prefix guide are in the shared rules. The following examples are specific to this repo's package names.

One changeset per package — with examples:

```md
# .changeset/add-hero-image.md ← only touches landing-page

---

'@grasdouble/slm_parcel_landing-page': minor

---

feat: replace hero logo with diorama image.
```

```md
# .changeset/update-shared-component.md ← atomic change spanning two parcels

---

'@grasdouble/slm_parcel_header-bar': minor
'@grasdouble/slm_parcel_landing-page': patch

---

feat: add new shared component and consume it in landing-page.
```

- ❌ One file for a refactor that touches N packages independently — create N files instead

---

## Pull requests — Write all PR content in English

Keep PR titles, descriptions, and agent-authored comments in English, even when the conversation is in French.

- ✅ `fix: improve startup reliability and validate Learn routes` with an English description and validation comments.
- ❌ French PR titles, descriptions, or comments based on the conversation language.

---

## CI package downloads — Prefer GITHUB_TOKEN over a PAT

Use the workflow's built-in token to download Lufa packages so Dependabot-triggered CI does not depend on unavailable Actions secrets.

- ✅ Pass `${{ secrets.GITHUB_TOKEN }}` to `grasdouble/Lufa-CICD/actions/setup-node-pnpm@setup-node-pnpm-v1` and grant `packages: read` in the consuming job's effective permissions.
- ✅ For cross-repository packages, grant `sebastien-lemouillour.fr` **Read** access under each package's **Manage Actions access** settings.
- ❌ Require `LUFA_CI_SECRET_READ` solely for package downloads or recommend duplicating that PAT into Dependabot secrets before considering `GITHUB_TOKEN`.
- ✅ Evaluate credentials used for pushing commits or triggering other workflows separately; package download access does not establish that those operations can use the same token.

---

## Portfolio background — Trigger the ripple from the completed logo

On fine-pointer devices the Portfolio bands evolve over a fixed glyph grid unless reduced motion is enabled. The last stroke of the code mark triggers a wave through the same field on opening and after a hover replay.

- ✅ Keep the opening drawing and ripple around the 2.5-second mark, and keep the field static with reduced motion or on touch-only devices.
- ✅ Respond to the cursor by revealing and hiding glyphs along bands on the existing grid.
- ✅ Treat `animationend` with zero elapsed time as a rewind, not as the completion of a logo redraw.
- ❌ Repel glyphs into a circular hole, run a separate opening ripple timer, or trigger a ripple from ordinary pointer movement.

---

## Container startup — Load critical CSS and register the import map first

The initial document must load the shell and Lufa CSS together so that the first view cannot paint before its design tokens are available.

- ✅ Link the container stylesheet from `index.html` and import Lufa’s installed stylesheet there.
- ❌ Load required Lufa CSS with `preload` and switch the link to `stylesheet` after the page can already render.

The runtime import map must be registered before any module is loaded or preloaded, including Vite's development clients.

- ✅ Use a classic script for startup and load the deferred Vite modules after registering the import map.
- ❌ Use `type="module"` for the script that fetches the import map or allow native `modulepreload` to run first; Firefox rejects the late map.

---

## Portfolio skills — Reveal tiles from fully transparent

The stagger must be visible on first paint, not just detectable in the animation timings.

- ✅ With motion enabled, start every tile at zero opacity, including during its delay. Verify an early tile is noticeably more visible than its neighbor mid-reveal.
- ✅ With reduced motion enabled, show the tiles at full opacity immediately.
- ❌ Start the reveal from partial opacity or use distinct durations alone as proof that the stagger is visible.

---

## Application CV — Judge readability from the rendered pages

The two-page limit is a ceiling, not a reason to compress the CV onto one page.

- ✅ Inspect both rendered PDFs at A4 size and leave enough space to distinguish roles, dates, and sections at a glance.
- ❌ Treat a one-page result or successful text extraction as proof that the CV is easy to scan.

---

## Application CV — Keep the headline in English

The professional headline is a fixed title, not a localized label.

- ✅ Use `Principal Frontend Engineer` in the header of both PDFs.
- ❌ Translate the French CV header to `Ingénieur frontend principal`.
