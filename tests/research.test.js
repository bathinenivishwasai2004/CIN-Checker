import test from "node:test";
import assert from "node:assert/strict";
import { processBatch } from "../js/engine.js";
import { nic2008Page } from "../js/nic2008.js";

const check = input => processBatch(input).results[0];

test("regional CIN codes and OPC", () => {
    for (const [code, name] of [["LH", "Ladakh"], ["PN", "Maharashtra"], ["TZ", "Tamil Nadu"]]) {
        const row = check(`U62011${code}2024OPC000001`);
        assert.equal(row.status, "VALID");
        assert.equal(row.decoded.state, name);
        assert.equal(row.decoded.companyType, "One Person Company");
        assert.equal(row.decoded.nic2008ReferencePage, 106);
    }
});

test("historical records and ambiguous ownership", () => {
    assert.equal(check("U74999RJ1857PLC000649").status, "VALID");
    const early = check("U74999RJ1856FLC000649");
    assert.equal(early.status, "VALID_WITH_WARNINGS");
    assert.deepEqual(early.warnings.map(w => w.code), ["EARLY_YEAR", "AMBIGUOUS_COMPANY_TYPE"]);
    assert.equal(check("U91910DL1909NIL007936").decoded.companyType, null);
});

test("NIC 2008 index covers the published totals and corrections", () => {
    const codes = Array.from({length: 100000}, (_, i) => String(i).padStart(5, "0")).filter(nic2008Page);
    assert.equal(codes.length, 1304);
    assert.equal(new Set(codes.map(c => c.slice(0, 2))).size, 88);
    for (const [code, page] of [["01111",26], ["01309",28], ["20303",54], ["60200",105],
        ["65200",109], ["84230",119], ["85494",121], ["96098",126], ["99000",127]])
        assert.equal(nic2008Page(code), page, code);
    assert.equal(check("L17110MH1973PLC019786").decoded.nic2008ReferencePage, null);
    assert.equal(check("AAA-0001").decoded.nic2008ReferencePage, null);
});

test("ASCII normalization and malformed LLPIN routing", () => {
    const { results } = processBatch("A\u00df-1234\nass-1234\nA1234567");
    assert.deepEqual(results.map(row => row.status), ["INVALID", "VALID", "INVALID"]);
    assert.equal(results[2].errors[0].code, "INVALID_LLPIN_PREFIX");
});

test("every indexed subclass has an edition-labelled industry", () => {
    const labels = new Set();
    for (let n = 0; n < 100000; n++) {
        const code = String(n).padStart(5, "0");
        if (!nic2008Page(code)) continue;
        const d = check(`U${code}MH2024PTC000001`).decoded;
        assert.ok(d.industryName?.trim(), code);
        assert.equal(d.industryReference, "NIC 2008");
        assert.equal(d.industryCode, code);
        labels.add(d.industryName);
    }
    assert.equal(labels.size, 419);
    assert.equal(check("U62011MH2024PTC000001").decoded.industryName, "Software development");
    assert.equal(check("U01111MH2024PTC000001").decoded.industryName, "Grains, pulses and oilseeds");
});

test("no inference from a partial match, a legacy code or an LLPIN", () => {
    for (const input of ["U62019MH2024PTC000001", "L17110MH1973PLC019786", "AAA-0001"]) {
        const d = check(input).decoded;
        assert.equal(d.industryName, null);
        assert.equal(d.industryReference, null);
    }
});

test("geography and unresolved ownership retain the raw codes", () => {
    assert.equal(check("U63040AN2012PTC000168").decoded.state, "Andaman and Nicobar Islands");
    assert.equal(check("U74999SK2016PTC013232").decoded.state, "Sikkim");
    const row = check("U91910DL1909NIL007936");
    assert.equal(row.decoded.companyTypeCode, "NIL");
    assert.equal(row.warnings[0].code, "UNKNOWN_COMPANY_TYPE");
});

test("current year, next year and exact raw input limit", () => {
    const year = new Date().getFullYear();
    assert.equal(check(`U62011MH${year}PTC000001`).isValid, true);
    assert.equal(check(`U62011MH${year+1}PTC000001`).errors[0].code, "FUTURE_YEAR");
    assert.equal(check("AAA-0001".padEnd(200000)).isValid, true);
});
