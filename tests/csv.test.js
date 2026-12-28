import test from "node:test";
import assert from "node:assert/strict";
import { processBatch } from "../js/engine.js";
import { toCSV } from "../js/csv.js";

test("CSV retains serial digits, input order and validation messages", () => {
    const lines = toCSV(processBatch("AAA-0001\nAAA-0001\nABC").results).split("\r\n");
    assert.equal(lines.length, 4);
    assert.ok(lines[1].includes('"0001"'));
    assert.match(lines[2], /appears more than once/);
    assert.match(lines[3], /UNKNOWN/);
});

test("CSV quotes delimiters and neutralizes spreadsheet formulas", () => {
    const csv = toCSV(processBatch('  =SUM(1,2)\n@foo\na"b').results);
    assert.ok(csv.includes("\u0027  =SUM(1,2)"));
    assert.ok(csv.includes("\u0027@foo"));
    assert.ok(csv.includes('"a""b"'));
});
