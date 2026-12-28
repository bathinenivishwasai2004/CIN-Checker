import {
    CIN_LENGTH, LLPIN_LENGTH, LISTING_STATUS, STATE_CODES, COMPANY_TYPES, EARLIEST_OBSERVED_YEAR
} from "./constants.js";

const issue = (code, field, message) => ({ code, field, message });

export function validateCIN(cin) {
    const errors = [], warnings = [];
    const error = (...args) => errors.push(issue(...args));
    const warn = (...args) => warnings.push(issue(...args));
    if (cin.length !== CIN_LENGTH) {
        error("INVALID_CIN_LENGTH", "length", "CIN must contain exactly 21 characters.");
        return { isValid: false, errors, warnings };
    }
    const listing = cin[0], industry = cin.slice(1, 6), state = cin.slice(6, 8);
    const year = cin.slice(8, 12), type = cin.slice(12, 15), registration = cin.slice(15);

    if (!Object.hasOwn(LISTING_STATUS, listing))
        error("INVALID_LISTING_STATUS", "listingStatus", "Listing status must be L or U.");
    if (!/^[0-9]{5}$/.test(industry))
        error("INVALID_INDUSTRY_CODE", "industryCode", "Industry code must contain exactly 5 digits.");
    if (!/^[A-Z]{2}$/.test(state))
        error("INVALID_STATE_FORMAT", "stateCode", "State code must contain exactly 2 letters.");
    else if (!Object.hasOwn(STATE_CODES, state))
        warn("UNKNOWN_STATE_CODE", "stateCode", `State code ${state} is not in our reference dataset.`);
    if (!/^[0-9]{4}$/.test(year))
        error("INVALID_YEAR_FORMAT", "incorporationYear", "Incorporation year must contain 4 digits.");
    else if (Number(year) > new Date().getFullYear())
        error("FUTURE_YEAR", "incorporationYear", "Incorporation year cannot be in the future.");
    else if (Number(year) === 0)
        error("INVALID_YEAR", "incorporationYear", "Incorporation year cannot be zero.");
    else if (Number(year) < EARLIEST_OBSERVED_YEAR)
        warn("EARLY_YEAR", "incorporationYear", `Year predates the earliest MCA record reviewed (${EARLIEST_OBSERVED_YEAR}). Verify manually.`);
    if (!/^[A-Z]{3}$/.test(type))
        error("INVALID_COMPANY_TYPE_FORMAT", "companyTypeCode", "Company type must contain exactly 3 letters.");
    else if (!Object.hasOwn(COMPANY_TYPES, type))
        warn("UNKNOWN_COMPANY_TYPE", "companyTypeCode", `Company type ${type} is not in our reference dataset.`);
    else if (type === "FLC")
        warn("AMBIGUOUS_COMPANY_TYPE", "companyTypeCode", "Official sources disagree on FLC. Verify the company type with MCA.");
    if (!/^[0-9]{6}$/.test(registration))
        error("INVALID_REGISTRATION_NUMBER", "registrationNumber", "Registration number must contain exactly 6 digits.");

    return { isValid: errors.length === 0, errors, warnings };
}

export function validateLLPIN(llpin) {
    const errors = [], warnings = [];
    const error = (...args) => errors.push(issue(...args));
    if (llpin.length !== LLPIN_LENGTH) {
        error("INVALID_LLPIN_LENGTH", "length", "LLPIN must contain exactly 8 characters.");
        return { isValid: false, errors, warnings };
    }
    if (!/^[A-Z]{3}$/.test(llpin.slice(0, 3)))
        error("INVALID_LLPIN_PREFIX", "prefix", "The first 3 characters must be letters.");
    if (llpin[3] !== "-")
        error("INVALID_LLPIN_SEPARATOR", "separator", "The fourth character must be a hyphen.");
    if (!/^[0-9]{4}$/.test(llpin.slice(4)))
        error("INVALID_LLPIN_NUMBER", "number", "The last 4 characters must be digits.");
    return { isValid: errors.length === 0, errors, warnings };
}
