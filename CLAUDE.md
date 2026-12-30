# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a Next.js 16 portfolio website built with React 19, TypeScript, and modern web technologies. The site is multilingual (Japanese/English) using next-international, and features a headless CMS architecture for content management.

## Common Commands

### Development

```bash
npm run dev              # Start development server (default port 3000)
npm run build           # Build for production
npm run start           # Start production server
```

### Code Quality

```bash
npm run typecheck       # Run TypeScript type checking
npm run lint            # Run oxlint (Rust-based linter, --max-warnings=0)
npm run lint-fix        # Auto-fix lint issues with oxlint
npm run stylelint       # Check CSS/SCSS files
npm run stylelint-fix   # Auto-fix CSS/SCSS issues
npm run format          # Check code formatting with oxfmt
npm run format-fix      # Auto-format code with oxfmt
npm run pre-commit      # Run typecheck + lint-fix + stylelint-fix + format-fix
```

### Testing

```bash
npm run test            # Run Vitest tests (watch mode)
npm run test -- --run   # Run tests once without watch
npm run test -- src/tests/components/ui/buttons/BaseButton  # Run specific test file
npm run storybook       # Start Storybook on port 6006
npm run storybook-build # Build Storybook
```

### Dependencies

```bash
npm run upgrade-check   # Check for outdated packages
npm run upgrade         # Upgrade all packages (use with caution)
```

## Architecture

### Internationalization (i18n)

- Uses `next-international` for multilingual support (Japanese default, English available)
- Locale files: `src/locales/ja.ts` and `src/locales/en.ts`
- Middleware handles locale resolution at `src/middleware.ts` (exports `middleware` function and route `config`). NOTE: kept on the deprecated `middleware.ts` (Edge runtime) convention rather than Next.js 16's `proxy.ts` because the OpenNext Cloudflare adapter does not support Node.js middleware (Next 16 Proxy is Node-only).
- URL structure: `/` (Japanese), `/en` (English) with rewriteDefault strategy
- **Client components**: Use `useI18n`, `useScopedI18n` and `useCurrentLocale` from `src/locales/client.ts`, and `useChangeLocale` from `src/hooks/use-change-locale.ts` (next-international's own `useChangeLocale` is not used)
- **Provider**: `src/providers/LocaleProvider` passes the current locale's messages, loaded on the server, into next-international's `I18nClientContext`. Do not go back to next-international's `I18nProviderClient`: it wraps every page in `<Suspense>`, so a page that calls `notFound()` answers 200 instead of 404 (#284)
- **Server components**: Use functions from `src/locales/server.ts` (`getI18n`, `getScopedI18n`, `getCurrentLocale`, `getStaticParams`)

### State Management

- **Jotai** for global state (atomic state management)
- Key stores in `src/store/`:
  - `breakpoints/` - Responsive breakpoint detection
  - `header/` - Header state management

### Providers Architecture

The app uses a nested provider pattern in `src/providers/AppProvider/index.tsx`:

1. LocaleProvider (i18n context)
2. JotaiProvider (state management)
3. ZodProvider (validation i18n)
4. BreakpointsProvider (responsive utilities)

### Directory Structure

- `src/app/[locale]/` - Next.js App Router pages with dynamic locale routing
- `src/components/common/` - Shared layout components (Header, Footer, etc.)
- `src/components/ui/` - Reusable UI components organized by type (buttons, cards, etc.)
- `src/apis/fetch/` - API client functions for headless CMS. `api-client.ts` (`apiClient`) fetches and returns an `ApiResult` (`success: true` with `data`, or `success: false` with `status`, `code` and `message`) instead of throwing, as sugidama's `app/data/api-client.ts` does. Its types are in `src/types/apis/fetch/api-client.d.ts`. Every fetcher calls Kuroco through it, as `apiClient(endpoint, params)`, and its successful answers are cached for five minutes on the server; in the browser it goes through the `/api/cms` Route Handler, so those calls are cached too (see **Cloudflare Workers**). In the list and detail fetchers of blogs, works and hobby, a `code` of `not_found` (Kuroco's 404: a page past the last, an article that does not exist) becomes a 404 page, except on a list's first page, which shows an empty list; any other failure becomes a 500. The tag and about fetchers keep their own fallbacks (an empty list, `undefined`)
- `src/types/apis/fetch/` - TypeScript type definitions for API responses
- `src/layouts/` - Page layout templates
- `src/config/` - Configuration files (env, routes, SNS links)
- `src/consts/` - Constants shared across layers (e.g. `api.ts`: `HTTP_STATUS`, `API_ERROR_CODE`, `API_CACHE_MAX_AGE_SECONDS`; `locale.ts`: `LOCALES` and the `Locale` type derived from it, kept beside the constant it is derived from rather than in `src/types/`)
- `src/libs/` - Utility libraries (Google Analytics, validation)
- `src/hooks/` - Custom React hooks
- `src/utils/` - Utility functions

### Styling

- Uses CSS Modules with PostCSS
- PostCSS plugins: nested, mixins, custom-media, autoprefixer
- Stylelint with SCSS configuration
- Path alias: `~/` maps to `src/`

### Code Style

- Oxlint (Rust-based linter) enforces code quality rules for TypeScript, React, and Next.js
  - Configuration: `.oxlintrc.json`
- Oxfmt (Rust-based formatter) handles code formatting
  - Configuration: `.oxfmtrc.json`

### Content Management

- Headless CMS architecture with typed API responses
- Content types: blogs, works, hobby, about
- Each content type has dedicated fetch functions and TypeScript types
- API responses are strongly typed in `src/types/apis/fetch/`
- **Every fetcher takes the page's language (`lang`, a `Locale` from `src/consts/locale.ts`) and sends it as `_lang`, Japanese included.** Kuroco keeps each language as a version of the same record under the same field names, so the answer is already in the page's language and nothing picks between `x` and `x_en` (the `*_en` fields and the tags' `ext_col_02` are no longer read). Without `_lang`, Kuroco picks the language from `Accept-Language`, and the Workers cache would keep that answer for the other language too; with it, the two languages are two URLs and so two cache keys (`toCacheUrl()`). A record or tag without a version in the language asked for is left out of a list (a detail is Kuroco's 404); a content category without one comes back in Japanese. The browser proxy's `allowedParams` include `_lang`.
- **A tag is named by its title, `tag_nm`, kept readable in each language** because the admin screens list tags by it. A title cannot hold a space, so a name that needs one goes in `ext_col_01`, which is otherwise left empty; `toTagName()` (`src/utils/to-tag-name.ts`) shows `ext_col_01`, trimmed, and falls back to the title when it is empty or only spaces. Tags are matched to records by `tag_id`.
- The sitemap and the RSS feed list each language's detail pages from a list fetched in that language (`getAllArticles()`, `src/apis/fetch/all-articles.ts`), so an article without an English version is not listed under `/en`.
- **Meta tags** come from `AppHead` (`src/components/common/AppHead`). A page in both languages passes `languages: toLanguageUrls(route, id)` for its `hreflang` links (`ja`, `en`, and `x-default`, the Japanese one). A detail page asks Kuroco for the article in the other language too and leaves the links out when there is none. Its description, in the meta tags and the structured data alike, comes from `toArticleDescription()`. Fall back with `||`, not `??`: an unset CMS field is an empty string.
- **Structured data**: detail pages render `ArticleJsonLd` (`BlogPosting` for blogs, `Article` for works and hobby). The breadcrumb's `BreadcrumbList` is already microdata in `BaseBreadcrumb`, so do not add it as JSON-LD.
- **Keeping staging out of search engines**: `NEXT_PUBLIC_NO_INDEX=true` puts `noindex, nofollow` on every page and `Disallow: /` in `robots.txt`. `deploy.yml` sets it for every branch but `main`, and `npm run deploy:staging` sets it too; no GitHub variable is needed.
- Escape every CMS string that goes into the RSS feed with `escapeXml()` (`src/utils/escape-xml.ts`); Kuroco returns `&` and `<` as they are.

### Key Features

- **Google Analytics** and **Google AdSense** integration
  - `GoogleAnalytics` (`src/components/common/GoogleAnalytics`) sends one page view per URL, query included (`?page=2` is its own view): the inline `gtag-init` script sends the first, and the effect only the navigations after it. `pageview()` waits for `document.title`, which Next.js leaves empty for a moment when only the query changes. `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` has no default, so a build without it renders no tag
- **Framer Motion** for animations
- **React Hook Form + Zod** for form validation
- **keen-slider** for carousels/sliders
- RSS feed generation at `/rss.xml` (rewrites to `/api/rss`)
- Cache busting via `NEXT_PUBLIC_CACHE_BUSTER` env variable (auto-generated at build time)

### Component Organization

Components follow a barrel export pattern with index files. UI components are categorized:

- `ads/` - Advertisement components
- `articles/` - Article display components
- `breadcrumbs/` - Navigation breadcrumbs
- `buttons/` - Button components
- `cards/` - Card components
- `errors/` - Messages for pages that cannot be shown (404, errors)
- `icons/` - Icon components (uses SVGR)
- `layouts/` - Layout utilities
- `lists/` - List/collection components
- `paginations/` - Pagination components
- `sides/` - Sidebar components
- `sliders/` - Carousel/slider components
- `tags/` - Tag components
- `typographies/` - Text/typography components

### Testing

- **Vitest** for unit/component tests
- **React Testing Library** for component testing
- **Storybook** for component development and documentation
- Test files in `src/tests/` mirror the component structure

### Cloudflare Workers

- Deployed with OpenNext to Cloudflare Workers. `wrangler.jsonc` has two environments: `development` (staging, `dev-after-works`) and `production` (`after-works`). Deploy with `npm run deploy:staging` / `npm run deploy:production` or CI, always with `--env`. The top level is named `after-works-local` so a deploy without `--env` (`npm run deploy`) creates a stray Worker instead of replacing production.
- `workers/app.ts` wraps the OpenNext handler in a Basic auth gate, enabled only where the `BASIC_AUTH_USER` / `BASIC_AUTH_PASS` secrets are set (staging).
- `assets.run_worker_first` is `true` on staging only, so the gate covers static assets there. Production serves matching static files from the edge without invoking the Worker. Setting the Basic auth secrets on production therefore protects its pages but not its assets: turn `run_worker_first` on there too. An environment's `assets` replaces the top level's whole, so staging repeats `binding` and `directory`.
- No Worker uses Smart Placement. Production ran on it from 2026-10-27 to lower Kuroco's usage: after the move from AWS Amplify (one region) on 2026-05-30, Kuroco's uncached API requests and billed processing time rose about fourfold and eightfold, and a Worker spread over every data center looked like the cause. It did not help: in the week after, Kuroco's requests did not fall, and the P90 from Tokyo, where most visitors are, went from 666 ms to 1,004 ms.
- Kuroco's answers are kept in the Workers cache (`caches.default`) for `API_CACHE_MAX_AGE_SECONDS` (300, `src/consts/api.ts`) by `apiClient()`, so a page viewed many times asks Kuroco once per five minutes in each data center. `toApiUrl(endpoint, params)` builds the URL the API is asked, and `toCacheUrl()` derives the key from that same URL: the API's path and query under the site's origin and `/__cache/${CACHE_BUSTER}`. No parameter can reach the API without reaching the key; the origin keeps staging and production apart, and `CACHE_BUSTER` makes every deploy start from an empty cache. The key is only a name in the cache: nothing requests it. Only a 200 whose body is JSON is stored (body, `Content-Type` and `Cache-Control: max-age=300`, none of Kuroco's headers); errors are never stored, and a cache that fails to read or write only costs that call a request. Outside Workers (Vitest, `next dev`) there is no `caches`, so every call asks the API; `npm run preview` runs workerd, which has one, so it caches like a deployed Worker and an edit in Kuroco can take five minutes to show up there too. An edit in Kuroco reaches the site within five minutes, or at the next deploy.
- **Calls made from the browser go through the site.** The client components that load more items or switch tabs (`MainColumn` of blogs, works and hobby, and about's `History`) call the fetchers in the browser. There `apiClient()` asks the site's Route Handler under `API_PROXY_PATH` (`/api/cms/<endpoint>`) instead of Kuroco, with the same query (`toProxyUrl()`); the handler calls `apiClient()` on the server with the same endpoint and params, so the browser shares the server's cache. Each endpoint has its own directory, `src/app/api/cms/<endpoint>/route.ts` (`blogs`, `works`, `hobby`, `about-history`), whose `GET` comes from `createProxyHandler({ endpoint, allowedParams })` in the private folder `src/app/api/cms/_utils/`; an endpoint with no directory is Next.js's 404, and a query with a name outside `allowedParams` is a 400 without asking Kuroco. Kuroco's 404 stays a 404 (`not_found` in the browser too), and any other failure is a 502. A new fetcher called from the browser needs its own directory, and a new parameter of one needs adding to its `allowedParams`; `src/tests/app/api/cms/allowed-params.test.ts` calls each such fetcher in the browser and fails if its handler rejects the query it sends. The browser is detected by `window`, so tests of server-side fetching run in Vitest's `node` environment (`// @vitest-environment node`).

## Environment Requirements

- **Node.js**: >= 26.0.0 (pinned to 26.13.0 in `.node-version`)
- **Package manager**: npm
- Browser support: Last 1 version of major browsers (Chrome, Edge, Firefox, Safari, iOS, Chrome Android)

## Important Notes

- TypeScript strict mode is enabled
- React StrictMode is enabled in production
- Image optimization is disabled (`unoptimized: true`)
- Static image imports have type definitions disabled
- The project uses ESM (`"type": "module"` in package.json)
- SVGR webpack loader is configured for SVG imports
