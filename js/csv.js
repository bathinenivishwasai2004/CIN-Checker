function quote(value) {
    let text = String(value ?? "");
    // Protect spreadsheet users from formulas in untrusted input.
    if (/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
}

export function toCSV(rows) {
    const fields = ["listingStatus", "stateCode", "state", "incorporationYear", "companyTypeCode",
        "companyType", "industryCode", "industryName", "industryReference", "registrationNumber",
        "prefix", "serialNumber"];
    const lines = [["line", "input", "identifier", "type", "status", "duplicate", ...fields, "errors", "warnings"]];
    const messages = issues => issues.map(issue => issue.message).join(" | ");
    for (const row of rows) lines.push([row.lineNumber, row.input, row.normalizedInput, row.identifierType,
        row.status, row.isDuplicate, ...fields.map(key => row.decoded?.[key]),
        messages(row.errors), messages(row.warnings)]);
    return lines.map(line => line.map(quote).join(",")).join("\r\n");
}
