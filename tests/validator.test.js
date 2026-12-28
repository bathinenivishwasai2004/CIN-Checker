import test from "node:test";
import assert from "node:assert/strict";
import { validateCIN, validateLLPIN } from "../js/validator.js";
const cases = [
    ["L17110MH1973PLC019786", true, null],
    ["X17110MH1973PLC019786", false, "INVALID_LISTING_STATUS"],
    ["L17110MH9999PLC019786", false, "FUTURE_YEAR"],
    ["L17110MH0000PLC019786", false, "INVALID_YEAR"],
    ["L17110MH1973PLC01978", false, "INVALID_CIN_LENGTH"],
    ["L171A0MH1973PLC019786", false, "INVALID_INDUSTRY_CODE"],
    ["L17110M11973PLC019786", false, "INVALID_STATE_FORMAT"],
    ["L17110MH19A3PLC019786", false, "INVALID_YEAR_FORMAT"],
    ["L17110MH1973P1C019786", false, "INVALID_COMPANY_TYPE_FORMAT"],
    ["L17110MH1973PLC01978X", false, "INVALID_REGISTRATION_NUMBER"],
];
for (const [input, valid, code] of cases) test("CIN " + input, () => {
    const result = validateCIN(input);
    assert.equal(result.isValid, valid);
    if (code) assert.ok(result.errors.some(x => x.code === code));
});
test("unknown state and company type are warnings", () => {
    const result = validateCIN("L17110ZZ1973XYZ019786");
    assert.equal(result.isValid, true);
    assert.deepEqual(result.warnings.map(x => x.code), ["UNKNOWN_STATE_CODE", "UNKNOWN_COMPANY_TYPE"]);
});
for (const [input, code] of [["AAA-1234", null],["AAA1234","INVALID_LLPIN_LENGTH"],["AAA_1234","INVALID_LLPIN_SEPARATOR"],["A1A-1234","INVALID_LLPIN_PREFIX"],["AAA-12AB","INVALID_LLPIN_NUMBER"]]) {
    test("LLPIN " + input, () => {
        const result = validateLLPIN(input);
        assert.equal(result.isValid, code === null);
        if (code) assert.ok(result.errors.some(x => x.code === code));
    });
}
test("multiple field errors", () => assert.equal(validateCIN("X171A0MH1973PLC01978X").errors.length, 3));
