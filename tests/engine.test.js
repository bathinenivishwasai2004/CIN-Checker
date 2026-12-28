import test from "node:test";
import assert from "node:assert/strict";
import { processBatch } from "../js/engine.js";
test("mixed batch summary and duplicate handling", () => {
    const { results, summary } = processBatch("L17110MH1973PLC019786\n aaa-1234 \nABC\nAAA-1234");
    assert.deepEqual(summary, { total: 4, valid: 3, invalid: 1, companies: 1, llps: 2, duplicates: 1, withWarnings: 1 });
    assert.equal(results[2].decoded, null);
    assert.equal(results[3].status, "VALID_WITH_WARNINGS");
});
test("unknown reference data leaves a warning", () => {
    const { results } = processBatch("L17110ZZ1973XYZ019786");
    assert.equal(results[0].status, "VALID_WITH_WARNINGS");
    assert.equal(results[0].decoded.state, null);
});
test("empty input yields empty batch", () => assert.equal(processBatch("").summary.total, 0));
test("maximum supported rows", () => {
    const batch = processBatch("AAA-1234\n".repeat(5000));
    assert.equal(batch.summary.total, 5000);
    assert.equal(batch.summary.duplicates, 4999);
});
