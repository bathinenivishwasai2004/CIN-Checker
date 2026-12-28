import { normalizeInput } from "./parser.js";
import { processBatch } from "./engine.js";
import { MAX_INPUT_LENGTH, MAX_IDENTIFIERS } from "./constants.js";
import { resultRow } from "./ui.js";
import { toCSV } from "./csv.js";

const $ = id => document.getElementById(id);
const input = $("input");
const pageSize = 50;
let lineCount = 1;
let rows = [], filtered = [], page = 0, revision = 0;

function edit() {
    revision++;
    const lines = input.value.split("\n");
    lineCount = lines.length;
    const count = lines.reduce((n, line) => n + Number(!!line.trim()), 0);
    $("count").textContent = count.toLocaleString("en-US") + " / 5,000 identifiers";
    $("clear").disabled = !input.value;
    $("error").textContent = input.value.length > MAX_INPUT_LENGTH ? "Limit input to 200,000 characters."
        : count > MAX_IDENTIFIERS ? "Limit input to 5,000 identifiers." : "";
    syncGutter();
    rows = filtered = [];
    $("rows").replaceChildren();
    $("total").textContent = "0";
    $("report").hidden = true;
    $("empty").hidden = false;
    $("export").disabled = true;
    $("announce").textContent = "";
}

// Render only the line numbers currently in view.
function syncGutter() {
    const height = parseFloat(getComputedStyle(input).lineHeight);
    const start = Math.floor(input.scrollTop / height);
    const stop = Math.min(lineCount, start + Math.ceil(input.clientHeight / height) + 1);
    const gutter = $("lines");
    gutter.textContent = Array.from({length: stop - start}, (_, i) => start + i + 1).join("\n");
    gutter.scrollTop = input.scrollTop % height;
}
function replace(value) {
    input.value = value;
    input.scrollTop = input.scrollLeft = 0;
    edit();
    input.focus();
}
input.oninput = edit;
input.onscroll = syncGutter;
new ResizeObserver(syncGutter).observe(input);
$("clear").onclick = () => replace("");
$("sample").onclick = () => replace("L17110MH1973PLC019786\nAAA-1234\nU62011KA2024PTC000001\nABC-12XY\nAAA-1234");
const guide = document.querySelector("dialog");
$("help").onclick = () => guide.showModal();
guide.onclose = () => $("help").focus();
$("upload").onclick = () => $("file").click();
$("file").onchange = async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    const version = ++revision;
    try {
        if (!/\.txt$/i.test(file.name)) throw Error("Choose a .txt file.");
        if (file.size > MAX_INPUT_LENGTH * 4) throw Error("File too large. Use at most 200,000 characters.");
        const text = new TextDecoder("utf-8", {fatal:true}).decode(await file.arrayBuffer());
        if (version !== revision) return;
        if (text.length > MAX_INPUT_LENGTH) throw Error("File exceeds 200,000 characters.");
        if (!text.trim()) throw Error("This file has no identifiers.");
        replace(text);
    } catch (error) {
        if (version === revision) $("error").textContent = error instanceof TypeError ? "Choose a UTF-8 text file." : error.message;
    }
};
function render() {
    const start = page * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    $("rows").replaceChildren(...visible.map(resultRow));
    $("range").textContent = visible.length ? (start + 1) + "–" + (start + visible.length) + " of " + filtered.length : "No matches";
    $("prev").disabled = !page;
    $("next").disabled = start + pageSize >= filtered.length;
    $("export").disabled = !filtered.length;
}
function filter() {
    const query = normalizeInput($("search").value);
    const category = $("filter").value;
    filtered = rows.filter(r => r.normalizedInput.includes(query) && (
        category === "all" || r.identifierType === category ||
        category === "valid" && r.isValid || category === "invalid" && !r.isValid ||
        category === "warning" && r.warnings.length || category === "duplicate" && r.isDuplicate
    ));
    if ($("sort").value === "id") filtered.sort((a,b) => a.normalizedInput.localeCompare(b.normalizedInput));
    if ($("sort").value === "errors") filtered.sort((a,b) => Number(a.isValid) - Number(b.isValid));
    page = 0;
    render();
}
$("search").oninput = $("filter").onchange = $("sort").onchange = filter;
function changePage(delta) {
    page += delta;
    render();
    $("results").focus();
    $("results").scrollIntoView();
}
$("prev").onclick = () => changePage(-1);
$("next").onclick = () => changePage(1);
input.onkeydown = event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        $("form").requestSubmit();
    }
};
$("form").onsubmit = event => {
    event.preventDefault();
    let batch;
    try {
        batch = processBatch(input.value);
        if (!batch.results.length) throw Error("Enter at least one CIN or LLPIN.");
    } catch (error) {
        $("error").textContent = error.message;
        input.focus();
        return;
    }
    $("error").textContent = "";
    rows = batch.results;
    const s = batch.summary;
    $("total").textContent = s.total;
    $("summary").textContent = [s.valid + " valid", s.invalid + " invalid", s.withWarnings + " with warnings",
        s.duplicates + (s.duplicates === 1 ? " duplicate" : " duplicates"),
        s.companies + (s.companies === 1 ? " company" : " companies"),
        s.llps + (s.llps === 1 ? " LLP" : " LLPs")].join(" · ");
    $("announce").textContent = $("summary").textContent;
    $("empty").hidden = true;
    $("report").hidden = false;
    $("filter").value = "all";
    $("sort").value = "line";
    $("search").value = "";
    filter();
    if (rows.length === 1) $("rows").firstChild.open = true;
    $("results").focus({preventScroll:true});
    $("results").scrollIntoView({block:"nearest"});
};
$("export").onclick = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\uFEFF", toCSV(filtered)], {type:"text/csv;charset=utf-8"}));
    link.download = "cin-results.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
};
edit();
