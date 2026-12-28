const icons = {
    lock: "M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
    help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.1",
    spark: "M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4M18 2v6m-3-3h6",
    check: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M7 12l3 3 7-7",
    upload: "M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5",
    download: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
    list: "M4 5h16v14H4zM8 9h8m-8 4h5",
    info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5m0-9v.2"
};
for (const el of document.querySelectorAll("[data-icon]")) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", icons[el.dataset.icon]);
    for (const [key, value] of Object.entries({viewBox:"0 0 24 24", width:18, height:18,
        fill:"none", stroke:"currentColor", "stroke-width":1.8, "stroke-linecap":"round",
        "stroke-linejoin":"round", "aria-hidden":"true"})) svg.setAttribute(key, value);
    svg.append(path);
    el.append(svg);
}

function element(tag, label, style) {
    const node = document.createElement(tag);
    if (label != null) node.textContent = label;
    if (style) node.className = style;
    return node;
}

export function resultRow(row) {
    const details = element("details");
    const title = element("summary");
    const status = {VALID:"Valid", INVALID:"Invalid", VALID_WITH_WARNINGS:"Valid · warning"};
    title.append(element("span", "#" + row.lineNumber), element("b", row.normalizedInput),
        element("span", row.identifierType), element("mark", status[row.status], row.status));
    details.append(title);
    if (row.input !== row.normalizedInput || !row.isValid)
        details.append(element("p", "Original input · " + row.input));
    for (const issue of row.errors) details.append(element("p", issue.message, "error"));
    for (const issue of row.warnings) details.append(element("p", issue.message, "warning"));
    const d = row.decoded;
    if (d) {
        const fields = d.entityType === "LLP" ? {
            Entity: d.companyType, Prefix: d.prefix, "Serial number": d.serialNumber
        } : {
            Listing: d.listingStatus, "State or territory": d.state ?? d.stateCode,
            "Incorporation year": d.incorporationYear, "Company type": d.companyType ?? d.companyTypeCode,
            Industry: d.industryName ? d.industryCode + " · " + d.industryName + " (NIC 2008)" : d.industryCode,
            "Registration number": d.registrationNumber
        };
        const list = element("dl");
        for (const [label,value] of Object.entries(fields)) {
            const pair = element("div");
            pair.append(element("dt", label), element("dd", value));
            list.append(pair);
        }
        details.append(list);
    }
    return details;
}
