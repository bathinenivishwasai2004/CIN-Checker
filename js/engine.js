import { parseInput, detectIdentifierType } from "./parser.js";
import { validateCIN, validateLLPIN } from "./validator.js";
import { decodeCIN, decodeLLPIN } from "./decoder.js";

export function processIdentifier(entry) {
    const identifier = entry.normalizedInput;
    const identifierType = detectIdentifierType(identifier);
    let validation, decoded = null;
    switch (identifierType) {
        case "CIN":
            validation = validateCIN(identifier);
            if (validation.isValid) decoded = decodeCIN(identifier);
            break;
        case "LLPIN":
            validation = validateLLPIN(identifier);
            if (validation.isValid) decoded = decodeLLPIN(identifier);
            break;
        default:
            validation = { isValid: false, errors: [{
                code: "UNKNOWN_IDENTIFIER", field: "identifier",
                message: "Input is not a recognized CIN or LLPIN format."
            }], warnings: [] };
    }
    const warnings = [...validation.warnings];
    if (entry.isDuplicate) warnings.push({
        code: "DUPLICATE_IDENTIFIER", field: "identifier",
        message: "This identifier appears more than once."
    });
    return {
        ...entry, identifierType,
        entityType: identifierType === "CIN" ? "Company" : identifierType === "LLPIN" ? "LLP" : null,
        isValid: validation.isValid,
        status: !validation.isValid ? "INVALID" : warnings.length ? "VALID_WITH_WARNINGS" : "VALID",
        errors: validation.errors, warnings, decoded
    };
}

export function processBatch(text) {
    const results = parseInput(text).map(processIdentifier);
    const summary = { total: results.length, valid: 0, invalid: 0, companies: 0, llps: 0, duplicates: 0, withWarnings: 0 };
    for (const result of results) {
        if (result.isValid) {
            summary.valid++;
            if (result.identifierType === "CIN") summary.companies++;
            if (result.identifierType === "LLPIN") summary.llps++;
        } else summary.invalid++;
        if (result.isDuplicate) summary.duplicates++;
        if (result.warnings.length) summary.withWarnings++;
    }
    return { results, summary };
}
