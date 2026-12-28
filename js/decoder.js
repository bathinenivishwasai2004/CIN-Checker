import { LISTING_STATUS, STATE_CODES, COMPANY_TYPES } from "./constants.js";
import { nic2008Page } from "./nic2008.js";
import { nic2008Industry } from "./industries.js";

// Call only after successful field validation.
export function decodeCIN(cin) {
    const listingCode = cin[0], stateCode = cin.slice(6, 8);
    const companyTypeCode = cin.slice(12, 15);
    const industryCode = cin.slice(1, 6);
    const industryName = nic2008Industry(industryCode);
    return {
        entityType: "Company",
        listingCode, listingStatus: LISTING_STATUS[listingCode] ?? null,
        industryCode, industryName,
        industryReference: industryName ? "NIC 2008" : null,
        nic2008ReferencePage: nic2008Page(industryCode),
        stateCode, state: STATE_CODES[stateCode] ?? null,
        incorporationYear: Number(cin.slice(8, 12)),
        companyTypeCode, companyType: COMPANY_TYPES[companyTypeCode] ?? null,
        registrationNumber: cin.slice(15)
    };
}

export function decodeLLPIN(llpin) {
    return {
        entityType: "LLP",
        nic2008ReferencePage: null,
        industryName: null, industryReference: null,
        listingCode: null, listingStatus: null, industryCode: null,
        stateCode: null, state: null, incorporationYear: null, companyTypeCode: null,
        companyType: "Limited Liability Partnership", registrationNumber: null,
        prefix: llpin.slice(0, 3), serialNumber: llpin.slice(4)
    };
}
