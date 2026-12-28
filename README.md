# CIN Checker — Phases 1–3

A client-side Indian CIN and LLPIN format checker built with vanilla JavaScript ES modules. The HTML/CSS interface is planned for Phase 4; this package contains the research, architecture, validation and decoding engine, and initial tests.

## Setup

Extract the ZIP contents directly into `D:\Projects\CIN Checker`. Open the folder in VS Code and run:

```powershell
cd "D:\Projects\CIN Checker"
node --version
npm test
```

Node.js 18+ is needed for tests only; no package installation, backend or database is required.

## Try the core engine

```powershell
node --input-type=module -e "import {processBatch} from './js/engine.js'; console.log(JSON.stringify(processBatch('L17110MH1973PLC019786\nAAA-1234\nABC'), null, 2))"
```

## Project layout

- docs/research.md — Phase 1 rules, sources and limitations
- docs/architecture.md — Phase 2 architectural decisions and data contracts
- js/ — Phase 3 reference data, parser, validator, decoder, batch engine
- tests/ — initial automated tests
- css/, assets/ — reserved for Phase 4
- ai-chats/ — add original AI conversation exports yourself
- package.json — the test command, with zero external dependencies

## Scope and next steps
A format-valid result does not prove that an entity is registered. Unknown state and company type codes trigger warnings. Reference mappings are provisional. Test fixtures are examples, not registry-verified entities.

Phase 4: build index.html, CSS, app.js and ui.js. Phase 5: expand coverage and test the UI in browsers. Then deploy and record the demo. Retain the original unedited chat exports and share links for the assessment.
See [Phase 1 evidence](docs/research.md) for regional codes, ownership ambiguities, the historical year warning and the offline NIC 2008 page index.

## Industry names
The decoder returns an industry group for each of the 1,304 indexed NIC 2008 codes. For example, U62011MH2024PTC000001 yields Software development (NIC 2008). Display the reference alongside the name because the edition used to issue a CIN can differ. Unmatched codes retain their digits and return null for the name.
