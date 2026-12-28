import { CIN_LENGTH, LLPIN_LENGTH, MAX_IDENTIFIERS, MAX_INPUT_LENGTH } from "./constants.js";

export function normalizeInput(input) {
    return input.trim().replace(/[a-z]/g, letter => letter.toUpperCase());
}

export function parseInput(text) {
    if (typeof text !== "string") throw new TypeError("Input must be text.");
    if (text.length > MAX_INPUT_LENGTH) {
        throw new Error(`Input exceeds ${MAX_INPUT_LENGTH} characters.`);
    }

    const entries = text.split(/\r\n|\n|\r/)
        .map((input, index) => ({
            input, normalizedInput: normalizeInput(input), lineNumber: index + 1
        }))
        .filter(entry => entry.normalizedInput !== "");

    if (entries.length > MAX_IDENTIFIERS) {
        throw new Error(`Maximum ${MAX_IDENTIFIERS} identifiers allowed.`);
    }
    const seen = new Set();
    return entries.map(entry => {
        const isDuplicate = seen.has(entry.normalizedInput);
        seen.add(entry.normalizedInput);
        return { ...entry, isDuplicate };
    });
}

// Routing is a heuristic, not proof of identifier type.
export function detectIdentifierType(input) {
    if (input.length === CIN_LENGTH) return "CIN";
    if (input.length === LLPIN_LENGTH) return "LLPIN";
    if (/^[A-Z][0-9]{3,}/.test(input)) return "CIN";
    if (input.includes("-") || /^[A-Z]{3}[0-9]/.test(input)) {
        return "LLPIN";
    }
    return "UNKNOWN";
}
