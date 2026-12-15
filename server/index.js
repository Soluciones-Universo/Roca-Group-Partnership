import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
process.umask(0o077);
const dev = process.argv.includes("--dev");
const db = new DatabaseSync(process.env.DB || ".meetings.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS meetings(slot TEXT UNIQUE, preferred TEXT, name TEXT,email TEXT,question TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP);CREATE TABLE IF NOT EXISTS events(event TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)",
);
const log = (event) =>
  db.prepare("INSERT INTO events(event) VALUES (?)").run(event);
const slots = [
  ...new Set((process.env.SLOTS || "").split(",").filter(Boolean)),
].sort();
const time = (s) => Date.parse(s + ":00-04:00");
if (
  slots.some(
    (s, i) =>
      !Number.isFinite(time(s)) ||
      (i && time(s) - time(slots[i - 1]) < 1800000),
  )
)
  throw Error("Invalid or overlapping SLOTS");
const available = () =>
  slots.filter(
    (s) =>
      time(s) > Date.now() &&
      !db.prepare("SELECT 1 FROM meetings WHERE slot=?").get(s),
  );
const vite = dev && (await import("vite")).createServer;
const middleware =
  dev &&
  (
    await vite({
      server: {
        middlewareMode: true,
        fs: {
          deny: [
            ".env",
            ".env.*",
            "**/*.sqlite*",
            "**/.meetings*",
            "**/.git/**",
          ],
        },
      },
    })
  ).middlewares;
createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  const send = (status, data = {}) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    if (!path.startsWith("/api/")) {
      if (dev) return middleware(req, res);
      const file = path === "/" ? "/index.html" : path;
      if (!/^\/(assets\/)?[\w.-]+$/.test(file)) return send(404);
      const body = await readFile("dist" + file);
      res.setHeader(
        "Content-Type",
        {
          ".html": "text/html; charset=utf-8",
          ".js": "text/javascript",
          ".css": "text/css",
          ".webp": "image/webp",
          ".woff2": "font/woff2",
          ".svg": "image/svg+xml",
        }[extname(file)] || "application/octet-stream",
      );
      return res.end(body);
    }
    if (path === "/api/slots") return send(200, available());
    if (
      req.method !== "POST" ||
      req.headers["content-type"] !== "application/json"
    )
      return send(400);
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4096) return send(413);
    }
    const { event, slot, preferred, name, email, question } = JSON.parse(body);
    if (
      path === "/api/event" &&
      ["page_view", "booking_click", "demo_start", "demo_complete"].includes(
        event,
      )
    ) {
      log(event);
      return send(200);
    }
    if (
      path !== "/api/book" ||
      ![name, email, question, slot].every((x) => typeof x === "string") ||
      !name.trim() ||
      name.length > 90 ||
      question.length > 400 ||
      email.length > 180 ||
      !/^\S+@\S+\.\S+$/.test(email)
    )
      return send(400);
    if (slot === "other") {
      if (
        typeof preferred !== "string" ||
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(preferred) ||
        !(time(preferred) > Date.now())
      )
        return send(400);
    } else if (!available().includes(slot)) return send(409);
    db.exec("BEGIN");
    try {
      db.prepare(
        "INSERT INTO meetings(slot,preferred,name,email,question) VALUES(?,?,?,?,?)",
      ).run(
        slot === "other" ? null : slot,
        slot === "other" ? preferred : null,
        name,
        email,
        question,
      );
      log(slot === "other" ? "meeting_request" : "meeting_confirmed");
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
    send(200, { confirmed: slot !== "other" });
  } catch (e) {
    send(e.code === "ENOENT" ? 404 : 500);
  }
}).listen(
  Number(process.env.PORT || 5173),
  process.env.HOST || "127.0.0.1",
  () => console.log("http://127.0.0.1:" + (process.env.PORT || 5173)),
);
