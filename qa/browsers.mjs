import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { chromium, firefox, webkit } from "playwright";

const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const engines = { chromium, firefox, webkit, edge: chromium };
const selected = process.argv.length > 2 ? process.argv.slice(2) : ["chromium", "firefox", "webkit"];

async function verify(name, url) {
    const browser = await engines[name].launch(name === "edge" ? { channel: "msedge" } : {});
    try {
        const page = await browser.newPage({ viewport: { width: 1360, height: 850 } });
        const failures = [];
        page.setDefaultTimeout(8000);
        page.on("pageerror", e => failures.push(e.message));
        page.on("request", r => {
            if (new URL(r.url()).origin !== url || r.method() !== "GET") failures.push(r.url());
        });
        await page.goto(url);
        await page.addScriptTag({ path: axe });
        async function audit(state) {
            const issues = await page.evaluate(async () => (await window.axe.run()).violations
                .map(v => [v.id, ...v.nodes.map(n => n.target.join(" "))]));
            assert.deepEqual(issues, [], state + " " + JSON.stringify(issues));
        }
        await audit("editor");
        await page.click("#help");
        await page.waitForSelector("dialog[open]");
        await audit("help");
        await page.keyboard.press("Escape");
        await page.waitForSelector("#help:focus");
        await page.click(".primary");
        assert.match(await page.innerText("#error"), /at least/);
        await page.click("#sample");
        await page.press("#input", "Control+Enter");
        await page.waitForSelector("details");
        assert.equal(await page.locator("details").count(), 5);
        await page.selectOption("#sort", "errors");
        await page.locator("summary").first().press("Enter");
        assert.match(await page.innerText("details[open]"), /digits/);
        await audit("results");
        for (const width of [1360, 940, 761, 390, 320]) {
            await page.setViewportSize({width, height: 760});
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, name + " overflow");
        }
        await page.selectOption("#filter", "duplicate");
        assert.equal(await page.locator("details").count(), 1);
        await page.fill("#search", "not found");
        assert.ok(await page.isDisabled("#export"));
        await page.fill("#search", "aaa");
        const [download] = await Promise.all([page.waitForEvent("download"), page.click("#export")]);
        const csv = await readFile(await download.path(), "utf8");
        assert.equal(csv.split("\r\n").length, 2);
        assert.match(csv, /AAA-1234/);
        assert.doesNotMatch(csv, /ABC-12XY/);
        await page.click("#clear");
        assert.ok(await page.isHidden("#report"));
        await page.fill("#input", "U62011KA2024PTC000001");
        await page.click(".primary");
        assert.match(await page.innerText("details[open]"), /Software development/);
        await page.fill("#input", "<img src=x onerror=alert(1)>");
        await page.click(".primary");
        assert.equal(await page.locator("#rows img").count(), 0);
        assert.match(await page.innerText("details[open]"), /<img/);
        const upload = buffer => page.setInputFiles("#file", {name:"data.txt", mimeType:"text/plain", buffer});
        await upload(Buffer.alloc(200001, 65));
        await page.waitForFunction(() => document.querySelector("#error").textContent.includes("200,000"));
        await upload(Buffer.from([255]));
        await page.waitForFunction(() => document.querySelector("#error").textContent.includes("UTF-8"));
        await upload(Buffer.from("AAA-0001\r\n".repeat(5001)));
        await page.waitForFunction(() => document.querySelector("#error").textContent.includes("5,000"));
        await upload(Buffer.from("AAA-0001\r\n".repeat(5000)));
        await page.waitForFunction(() => document.querySelector("#count").textContent.startsWith("5,000"));
        await page.click(".primary");
        assert.equal(await page.locator("details").count(), 50);
        await page.locator("#input").evaluate(el => { el.scrollTop = el.scrollHeight; });
        await page.waitForFunction(() => document.querySelector("#lines").textContent.includes("5001"));
        await page.click("#next");
        assert.match(await page.innerText("#range"), /51–100 of 5000/);
        await page.fill("#search", "0001");
        const [all] = await Promise.all([page.waitForEvent("download"), page.click("#export")]);
        assert.equal((await readFile(await all.path(), "utf8")).split("\r\n").length, 5001);
        assert.deepEqual(failures, []);
        console.log(name, browser.version(), "PASS");
    } finally {
        await browser.close();
    }
}

const server = spawn(process.execPath, [fileURLToPath(new URL("../preview.js", import.meta.url))],
    {env: {...process.env, PORT: "0"}, stdio: ["ignore","pipe","inherit"]});
try {
    const [address] = await once(server.stdout, "data");
    for (const name of selected) {
        try { await verify(name, address.toString().trim()); }
        catch (error) { console.error(name, error); process.exitCode = 1; }
    }
} finally {
    server.kill();
}
