// Reference mappings are provisional; consult docs/research.md.
export const CIN_LENGTH = 21;
export const EARLIEST_OBSERVED_YEAR = 1857;
export const LLPIN_LENGTH = 8;
export const MAX_IDENTIFIERS = 5000;
export const MAX_INPUT_LENGTH = 200000;

export const LISTING_STATUS = Object.freeze({ L: "Listed", U: "Unlisted" });

export const STATE_CODES = Object.freeze({
    LH: "Ladakh", PN: "Maharashtra", TZ: "Tamil Nadu",
    AN: "Andaman and Nicobar Islands", AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh", AS: "Assam", BR: "Bihar",
    CH: "Chandigarh", CT: "Chhattisgarh",
    DN: "Dadra and Nagar Haveli", DD: "Daman and Diu",
    DL: "Delhi", GA: "Goa", GJ: "Gujarat", HR: "Haryana",
    HP: "Himachal Pradesh", JK: "Jammu and Kashmir", JH: "Jharkhand",
    KA: "Karnataka", KL: "Kerala", LD: "Lakshadweep", MP: "Madhya Pradesh",
    MH: "Maharashtra", MN: "Manipur", ML: "Meghalaya", MZ: "Mizoram",
    NL: "Nagaland", OR: "Odisha", PY: "Puducherry", PB: "Punjab",
    RJ: "Rajasthan", SK: "Sikkim", TN: "Tamil Nadu", TG: "Telangana",
    TR: "Tripura", UP: "Uttar Pradesh", UR: "Uttarakhand", WB: "West Bengal"
});

export const COMPANY_TYPES = Object.freeze({
    PLC: "Public Limited Company", PTC: "Private Limited Company",
    OPC: "One Person Company", GOI: "Central Government Company",
    SGC: "State Government Company", NPL: "Not-for-Profit Company",
    FLC: "Public Limited Company (FLC)", FTC: "Foreign Subsidiary (Private Limited)",
    GAP: "Public Association", GAT: "Private Association",
    ULL: "Public Unlimited Liability Company", ULT: "Private Unlimited Liability Company"
});
