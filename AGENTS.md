# AGENTS.md

This file provides guidance to Coding Agents when working with code in this repository.

## Project Overview

Personal website for [flori.dev](https://flori.dev) — an Astro static site with Vue interactive components, deployed on Vercel.

## Commands

- **Generate photo metadata:** `bun run grid:prepare` (requires `OPENAI_API_KEY`; also downscales new photos to 3600px)

Use **Bun** as the package manager (not npm/yarn/pnpm). Install dependencies with `bun install`.

### Background dev server (agent-friendly)

Astro 7 detects when it runs inside an AI coding agent and automatically starts
`bun run dev` as a detached background process with JSON logging, so the dev
server never blocks the agent's terminal. A lock file (`.astro/dev.json`,
gitignored) tracks the running server's URL and PID to prevent duplicates.

Set `ASTRO_DEV_BACKGROUND=0` to opt out of auto-backgrounding for a single run.

## Architecture

### Markdown Pipeline

Astro 7 defaults to the Rust-based **Sätteri** Markdown processor, but this site
explicitly opts back into the `unified()` pipeline in `astro.config.mjs`
(`markdown.processor: unified({ ... })` from `@astrojs/markdown-remark`). This is
required so the `remarkExternalLinks` remark plugin and the rehype-based
Expressive Code integration keep working — don't remove it without porting those
plugins to Sätteri MDAST/HAST equivalents.

### Article Covers

An article's cover lives in its frontmatter (`image.src`, `image.alt` and the
optional `image.caption`). The article page renders it next to the title, so
don't repeat it as the first `<Image>` in the MDX body.

New covers are layered paper illustrations, drawn in code and saved as JPEG. Use
the `paper-thumbs` skill (`.claude/skills/paper-thumbs/SKILL.md`) to draw or
change one; the drawing for each cover is kept in its `scenes/` folder.

### SEO Metadata

Every page hands an `SEOData` object to its layout; `src/components/SEO.astro`
turns it into meta tags and JSON-LD. The objects about me live in
`src/utils/structuredData.ts`. Write a description for search results: one real
sentence, at most about 160 characters.

Set `updatedDate` in an article's frontmatter after a real change to its content
(not for typos). It shows on the page and feeds the JSON-LD and the sitemap's
`lastmod`.

### Share Images

Every page has its own share image (`og:image`), drawn at build time by
`src/og/render.ts` and served from `/og/<path>.jpg`. Articles and photos get
theirs from their title and picture. A new static page needs a card in
`src/og/cards.ts`; without one the build fails and names the page. Look at the
result in the dev server, for example at `/og/about.jpg`. Pictures are cropped
to a square around their centre; if that cuts off the subject, add the file to
`focus` in the same place.

### Whitespace in `.astro` Files

Astro 7 collapses whitespace like JSX: a line break before or after an inline
element is dropped. Write `{' '}` where a space has to survive.

## Editing Guidelines

For TypeScript changes, run `bun run astro check` to verify type correctness. For Vue.js components run `bunx vue-tsc --noEmit` to check for type errors.

Run `bun run lint --type-aware` to catch linting issues.

Run `bun run fallow:audit --base <base>` before committing, with the branch your
PR targets as `<base>` (for example `origin/main`). It checks the changed files
for dead code, duplicates and complexity, and fails on new dead code. Remove what
it reports, or add an exception with a reason to `.fallowrc.jsonc`. `bun run
fallow` checks the whole project. Before deleting an export it calls unused, run
`bunx fallow dead-code --trace <file>:<export>`.

After applying all changes, run `bunx prettier --write` on changed files to ensure consistent formatting.
