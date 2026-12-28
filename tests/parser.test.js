import test from "node:test";
import assert from "node:assert/strict";
import { parseInput, normalizeInput, detectIdentifierType } from "../js/parser.js";

test("normalize and trim", () => assert.equal(normalizeInput(" aaa-1234 "), "AAA-1234"));
test("blank lines, mixed newlines and physical line numbers", () => {
    const entries = parseInput(" AAA-1234\r\n\r\nabc-1234\rAAA-1234");
    assert.deepEqual(entries.map(x => x.lineNumber), [1, 3, 4]);
    assert.deepEqual(entries.map(x => x.isDuplicate), [false, false, true]);
});
test("empty input", () => assert.deepEqual(parseInput(" \n "), []));
test("non-string input", () => assert.throws(() => parseInput(null), /text/));
test("raw length limit", () => assert.throws(() => parseInput("x".repeat(200001)), /exceeds/));
test("row limit", () => assert.throws(() => parseInput("x\n".repeat(5001)), /Maximum/));
test("detect types including malformed candidates", () => {
    for (const [input, expected] of [["L17110MH1973PLC019786","CIN"],["L17110MH1973PLC01978","CIN"],["AAA1234","LLPIN"],["AAA_1234","LLPIN"],["ABC","UNKNOWN"]])
        assert.equal(detectIdentifierType(input), expected);
});
