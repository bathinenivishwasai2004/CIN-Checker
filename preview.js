import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const types = {html:"text/html", css:"text/css", js:"text/javascript", svg:"image/svg+xml"};
const port = Number(process.env.PORT || 4173);
const server = createServer(async (req, res) => {
    const path = req.url.split("?")[0];
    const name = path === "/" ? "/index.html" : path;
    if (/^\/(index\.html|js\/[\w-]+\.js|css\/style\.css|assets\/registry\.svg)$/.test(name)) {
        try {
            const data = await readFile(new URL("." + name, import.meta.url));
            res.setHeader("Content-Type", types[name.split(".").pop()] + "; charset=utf-8");
            return res.end(data);
        } catch {
            // Missing static asset.
        }
    }
    res.writeHead(404).end();
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + server.address().port));
