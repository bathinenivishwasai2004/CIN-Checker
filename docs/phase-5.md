# Phase 5 validation report

The core suite passed 41 of 41 tests. See [the Node report](test-results.txt). The separate browser suite passed on Windows in the following configurations.

| Browser | Version | Result |
| --- | --- | --- |
| Chromium | 151.0.7922.34 | Pass |
| Firefox | 153.0 | Pass |
| WebKit | 26.5 | Pass |
| Microsoft Edge | 159.0.4402.78 | Pass |

## Coverage

- At 1360, 940, 761, 390 and 320 CSS pixels, the expanded sample results fit the viewport without horizontal page overflow.
- Keyboard submission, expanding a row, closing help with Escape and returning focus worked across the four configurations.
- Tested empty input, a mixed batch, decoded industry names, duplicate filtering, invalid-first sorting, no matches, clearing results and rendering pasted markup as text.
- Checked rejection of malformed UTF-8 and text over 200,000 characters, the 5,001-entry limit message, scrolling to the last editor line and pagination with 5,000 entries.
- Downloaded CSVs contained the filtered row and the full 5,000-row batch in their respective tests. No external requests or page exceptions were observed.
- Automated axe-core scans reported zero violations in the initial editor, help dialog and expanded sample results after fixes.

## Fixes

Increased line-number contrast, gave the dialog an accessible name and restored focus explicitly after close. Cached the line count while scrolling. Search now uses the same ASCII normalization as validation.

## Reproduce

From the project root, run the following in PowerShell. Browser tooling is isolated under qa. A fresh installation downloads browser binaries.

```powershell
npm test
npm --prefix qa ci
Push-Location qa
npx playwright install chromium firefox webkit
npm test
node browsers.mjs edge
Pop-Location
```

The Edge command requires Microsoft Edge installed locally. The runner starts its own temporary loopback server. Tests use headless browsers and viewport resizing. Actual iOS Safari, Android devices, screen readers and manual accessibility conformance were outside this run.
