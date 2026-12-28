# Phase 2 — System architecture

## Stack
HTML5, CSS3, vanilla JavaScript ES modules. Node's built-in test runner is development-only. Static hosting can use GitHub Pages or Vercel. No backend, database, frontend framework or external API.

## Workflow
```mermaid
flowchart TD
    A[HTML input and controls] --> B[app.js: controller]
    B --> C[engine.js: batch processing]
    C --> D[parser.js: normalize and detect]
    D --> E[validator.js: field checks]
    F[constants.js: reference data] --> E
    E -->|No errors| G[decoder.js]
    F --> G
    E -->|Errors| H[Result objects]
    G --> H
    H --> I[ui.js: render results and summary]
```

## Module contracts
- parser.js: normalizeInput, parseInput, detectIdentifierType. Detection is heuristic.
- validator.js: validateCIN and validateLLPIN return isValid, errors, warnings. Inputs are normalized by parser.
- decoder.js: decodeCIN and decodeLLPIN return decoded fields after validation.
- engine.js: processIdentifier(entry), processBatch(text). Returns results and summary.
- app.js and ui.js handle DOM events and rendering.
- constants.js: shared immutable references and limits.
- tests: pure module and integration tests, using no runtime dependencies.

## Result model
Each result contains input, normalizedInput, lineNumber, isDuplicate, identifierType, entityType, isValid, status, errors, warnings and decoded. The status is INVALID, VALID or VALID_WITH_WARNINGS; validity refers to structural checks only. Decoded is null for invalid inputs. For LLPIN, fields that are not encoded are null. Errors/warnings contain code, field and message.

Batch summary contains total, valid, invalid, companies, llps, duplicates, withWarnings. Companies and LLPs count structurally valid results, including duplicates. withWarnings includes any row that has a warning, even if invalid.

## Non-functional design
- Privacy: processing stays in the browser.
- Security: render input with textContent, not innerHTML.
- Accessibility: semantic controls, labels, focus states and status announcements.
- Maintainability: pure core modules independent of the DOM.
- Performance: O(m + n) average time/space, for input length m and row count n.
- Limits: 5,000 nonblank rows and 200,000 raw characters; test before increasing.
- UI: responsive layout, visible scope disclaimer, per-row reasons and aggregate results.

## Decision log
Client-side architecture chosen because identifier decoding is deterministic and requires no persistence. Engine module separated from browser controller in Phase 3 for unit testing. Unknown reference codes treated as warnings because code coverage is incomplete. No official registration claim.
The decoder uses js/nic2008.js for nic2008ReferencePage, a printed page number or null. EARLY_YEAR and AMBIGUOUS_COMPANY_TYPE are advisory warnings. See research.md for evidence.

### Industry fields
An exact five-digit NIC 2008 lookup gates the industryName and industryReference fields. The decoder uses js/industries.js to group matched subclasses into broader industries. Both fields and nic2008ReferencePage are null for LLPINs and unmatched codes. A consumer should display the reference beside the name. The original industryCode remains available for all valid CINs. Labels are independent of validation and require no network calls.

### Browser interface
app.js owns the current batch. Edits invalidate old results. Search, filters and sorting operate on a copy of the result list. ui.js renders up to 50 rows at once using text nodes and native details elements. csv.js quotes fields, guards against formula prefixes and exports every matching row in display order. preview.js serves static files on loopback for development. It receives no form submissions.
