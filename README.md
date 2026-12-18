# su-syt.dev

Source for [su-syt.dev](https://su-syt.dev).

A small static site built with [Astro](https://astro.build), TypeScript and Tailwind CSS, and
hosted on GitHub Pages.

## Run locally

```sh
npm ci
npm run dev       # http://localhost:4321
```

`npm run verify` runs the same checks as CI: formatting, linting, type checking, the build, and
end-to-end and accessibility tests. Run `npx playwright install chromium` once beforehand.

## Structure

- `src/data/` — site content (experience, education, publications, skills)
- `src/pages/` — Home, Research and CV
- `src/components/`, `src/layouts/`, `src/styles/` — presentation
