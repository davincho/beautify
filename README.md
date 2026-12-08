# BeautifyMe

A browser-based text and code formatter built with React, TypeScript, TanStack Router, and Prettier. Paste text, use automatic format detection or select a format, and copy the formatted output. Formatting runs locally in the browser.

## Run locally

Requires Node.js 22 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3001.

## Behavior

- Auto-detects JavaScript/JSX, TypeScript, Flow, JSON/JSONC/JSON5, HTML, Vue components, CSS/SCSS/Less, GraphQL, YAML, and common Markdown/MDX syntax.
- Offers manual parser selection for ambiguous snippets, including Angular templates, LWC, Glimmer, and alternate JavaScript parsers. Detection is heuristic; short snippets can be valid in multiple languages.
- Preserves plain text and empty input. Invalid code stays visible with a parse error so it can be corrected or copied.
- Loads Prettier parser plugins on demand, including plugins for embedded code in HTML and Markdown.
- Keeps the selected mode in the URL query and compressed input in the fragment. Shared links restore both; editing replaces the current history entry. Missing or unsupported format parameters fall back to auto-detection.
- URL fragments are not sent in HTTP requests, but compressed input is readable by anyone with the full link and can be retained in browser history. Compression is not encryption.

## Checks

```sh
pnpm test          # regression tests, then exit
pnpm test:watch    # interactive test runner
pnpm typecheck
pnpm lint
pnpm build        # typecheck and production bundle
pnpm serve        # preview the production bundle
```

Tests cover detection edge cases, every selectable parser, embedded formatting, format selection, asynchronous result ordering, clipboard errors, and URL restoration/navigation. Tests use a separate Vitest config so they do not regenerate application routes.

## Deploying to Vercel

Deploy the Vite build output (`dist`). The root `vercel.json` rewrites application routes to `index.html`, so direct visits and refreshes on `/format` and `/about` load the client router. Keep this configuration in the deployment root.
