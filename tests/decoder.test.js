import test from "node:test";
import assert from "node:assert/strict";
import { decodeCIN, decodeLLPIN } from "../js/decoder.js";
test("CIN decoding preserves leading zeros", () => {
    const d = decodeCIN("L17110MH1973PLC019786");
    assert.equal(d.listingStatus, "Listed");
    assert.equal(d.state, "Maharashtra");
    assert.equal(d.incorporationYear, 1973);
    assert.equal(d.companyType, "Public Limited Company");
    assert.equal(d.industryCode, "17110");
    assert.equal(d.registrationNumber, "019786");
});
test("LLPIN data not encoded stays null", () => {
    const d = decodeLLPIN("AAA-0001");
    for (const key of ["state", "incorporationYear", "listingStatus", "industryCode"]) assert.equal(d[key], null);
    assert.equal(d.serialNumber, "0001");
    assert.equal(d.entityType, "LLP");
});
test("unknown codes retain raw value", () => {
    const d = decodeCIN("L17110ZZ1973XYZ019786");
    assert.equal(d.stateCode, "ZZ");
    assert.equal(d.state, null);
    assert.equal(d.companyType, null);
});
