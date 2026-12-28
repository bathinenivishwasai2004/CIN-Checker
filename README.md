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

Publish the contents of `dist/` for this version. The existing Pages site and the documentation below refer to the earlier implementation.

---
# CIN Checker

[Open the live checker](https://bathinenivishwasai2004.github.io/CIN-Checker/) · [Source repository](https://github.com/bathinenivishwasai2004/CIN-Checker)

Check the format of Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs). Paste one entry per line or import a UTF-8 text file. All parsing and CSV generation runs in the browser.

**Scope** · Format checks cannot confirm registration, ownership or current status. Consult the [research notes](docs/research.md) for source references and unresolved mappings.

![CIN Checker input editor and format guide](docs/media/checker.png)

[Watch or download the 21-second silent walkthrough](docs/media/demo.webm) · [See example results](docs/media/results.png)

## Run locally

Open a terminal in the extracted project directory with Node.js 18 or later installed. No package installation is required for the app or core tests.

```sh
npm test
npm start
```

Open [the local preview](http://127.0.0.1:4173/). Keep the terminal running and press Ctrl+C to stop. Serve the files over HTTP because opening index.html directly can block JavaScript modules.

## Check a batch

1. Select **Try sample** or upload a .txt file. Both replace the current input. The limits are 5,000 nonblank lines and 200,000 characters.
2. Select **Check identifiers** or press Ctrl+Enter (Command+Enter on Mac). Expand a row for decoded fields and validation messages.
3. Search, filter or sort the results. **Export CSV** includes every matching page. Import serial numbers as text in a spreadsheet to retain leading zeros.

Valid counts include rows with warnings. Invalid rows can also have warnings. Company and LLP totals count only valid formats. Subsequent occurrences of a normalized identifier are marked as duplicates.

## Test fixtures

Both files contain synthetic examples. Each should produce 2,500 valid and 2,500 invalid rows with no duplicates.

| File | Valid companies | Valid LLPs | Warnings |
| --- | ---: | ---: | ---: |
| [Mixed batch](CIN-LLPIN-5000.txt) | 1,250 | 1,250 | 0 |
| [All 12 company codes](CIN-LLPIN-5000-All-Types.txt) | 1,800 | 700 | 300 |

The second file includes 150 valid and 150 invalid examples for each supported company code. All FLC entries flag conflicting ownership definitions. Industry labels use NIC 2008 groups for exact code matches. Older codes may carry different meanings.

## Project guide

- [Architecture](docs/architecture.md) describes the browser modules and result fields.
- [Browser report](docs/phase-5.md) covers automated checks and optional QA dependencies.
- [Core test report](docs/test-results.txt) records the Node test suite.
- For static hosting, publish only index.html and the css, assets and js folders. No database, server-side application or API key is required.
## Publish an update

GitHub Pages serves the root of the gh-pages branch. Updates to main do not automatically change the live site. After testing and committing changes on main, use these PowerShell commands from the repository root. Inspect the file list before publishing. The push keeps the previous deployment in the branch history and rejects a concurrent update.

```powershell
git fetch origin gh-pages
$tree = git ls-tree HEAD -- assets css js index.html | git mktree
git ls-tree -r --name-only $tree
$publish = git commit-tree $tree -p origin/gh-pages -m "Update static checker"
git push origin "${publish}:refs/heads/gh-pages"
```

