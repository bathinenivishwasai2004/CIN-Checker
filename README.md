# FileCheck · CIN and LLPIN checker

[Open the live checker](https://bathinenivishwasai2004.github.io/CIN-Checker/)

## Local setup

Use Node.js 24 and run the following commands from the repository root.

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

## Repository layout

- `index.html` contains the page markup.
- `src/` contains the interface, styles, validation and import logic.
- `tests/` contains the unit tests, Playwright browser tests and fixtures.
- `examples/` contains sample CSV and JSON files, including a 150-entry pagination test.
- `ai-chats/` is reserved for original conversation exports.

## Deployment

GitHub Pages serves the root of the gh-pages branch. After testing, publish only the contents of the generated `dist/` folder to that branch. Pushing to main alone does not deploy the site.
