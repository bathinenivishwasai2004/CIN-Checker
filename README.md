# FileCheck · CIN and LLPIN checker

This branch contains the responsive Vite implementation. Use Node.js 24 and run the following commands from the repository root.

```sh
npm ci
npm run dev
```

Paste identifiers or import a CSV or JSON file from [examples](examples). Each successful import replaces the previous list. Expand a row for details, filter repeated entries or export the full batch. Checks run in the browser and do not confirm MCA registration.

## Tests and build

```sh
npm test
npx playwright install chromium
npm run e2e
npm run build
```

## Deployment

[Open the live checker](https://bathinenivishwasai2004.github.io/CIN-Checker/)

GitHub Pages serves the root of the gh-pages branch. After testing, publish only the contents of the generated `dist/` folder to that branch. Pushing to main alone does not deploy the site.

Earlier implementation files in js, css, tests, qa and docs are retained for reference. The current application uses index.html, main.js, style.css and the root-level validation modules.
