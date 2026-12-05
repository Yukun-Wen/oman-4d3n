/**
 * Minimal CDP screenshot + console-error harness (no puppeteer needed).
 * Usage:
 *   node shot.mjs --port 9222 --url file:///... --out shot.png
 *        [--width 1440] [--height 1000] [--full] [--wait 3500]
 *        [--selector "#map"] [--eval "js expr"] [--dark]
 */
import { writeFileSync, readFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf("--" + name);
  if (i < 0) return def;
  const v = args[i + 1];
  return v && !v.startsWith("--") ? v : true;
};
const flag = (name) => args.includes("--" + name);

const PORT = Number(opt("port", 9222));
const URL_ = opt("url");
const OUT = opt("out", "shot.png");
const W = Number(opt("width", 1440));
const H = Number(opt("height", 1000));
const WAIT = Number(opt("wait", 3500));
const SEL = opt("selector", null);
const EVAL_FILE = opt("evalFile", null);
const EVAL = opt("eval", null);
const FULL = flag("full");
const DARK = flag("dark");

let msgId = 0;
const pending = new Map();
const consoleErrors = [];

function send(ws, method, params = {}, sessionId) {
  const id = ++msgId;
  const payload = { id, method, params };
  if (sessionId) payload.sessionId = sessionId;
  ws.send(JSON.stringify(payload));
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error("timeout: " + method));
      }
    }, 60000);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const verRes = await fetch(`http://127.0.0.1:${PORT}/json/version`);
  const ver = await verRes.json();
  const ws = new WebSocket(ver.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res, { once: true });
    ws.addEventListener("error", rej, { once: true });
  });

  ws.addEventListener("message", (ev) => {
    let m;
    try { m = JSON.parse(ev.data); } catch { return; }
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      if (m.error) reject(new Error(JSON.stringify(m.error)));
      else resolve(m.result);
      return;
    }
    if (m.method === "Runtime.exceptionThrown") {
      const d = m.params.exceptionDetails;
      consoleErrors.push(`EXCEPTION: ${d.text} ${d.exception?.description || ""}`.slice(0, 500));
    }
    if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) {
      const txt = (m.params.args || []).map((a) => a.value ?? a.description ?? a.type).join(" ");
      consoleErrors.push(`CONSOLE ${m.params.type}: ${txt}`.slice(0, 500));
    }
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") {
      consoleErrors.push(`LOG: ${m.params.entry.text} ${m.params.entry.url || ""}`.slice(0, 500));
    }
  });

  const { targetId } = await send(ws, "Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send(ws, "Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p) => send(ws, m, p, sessionId);

  await S("Page.enable");
  await S("Runtime.enable");
  await S("Log.enable");
  await S("Network.enable");
  if (flag("noCache")) await S("Network.setCacheDisabled", { cacheDisabled: true });
  await S("Emulation.setDeviceMetricsOverride", {
    width: W, height: H, deviceScaleFactor: 1, mobile: false,
  });
  if (DARK) {
    await S("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-color-scheme", value: "dark" }],
    });
  }

  await S("Page.navigate", { url: URL_ });
  await sleep(WAIT);

  if (SEL) {
    await S("Runtime.evaluate", {
      expression: `(()=>{const e=document.querySelector(${JSON.stringify(SEL)});
        if(e){const y=e.getBoundingClientRect().top+window.scrollY-20;window.scrollTo(0,y);
        return y;} return -1;})()`,
      returnByValue: true,
    });
    await sleep(1800);
  }
  const expr = EVAL_FILE ? readFileSync(EVAL_FILE, "utf8").trim() : EVAL;
  if (expr && expr !== true) {
    const res = await S("Runtime.evaluate", {
      expression: expr, awaitPromise: true, returnByValue: true,
    });
    if (res.exceptionDetails) {
      consoleErrors.push("EVAL THREW: " + (res.exceptionDetails.exception?.description
        || res.exceptionDetails.text || "").slice(0, 400));
    }
    await sleep(1500);
  }

  const shot = await S("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: FULL,
    ...(FULL ? {} : {}),
  });

  if (FULL) {
    // second pass: measure content and re-capture the whole page
    const metrics = await S("Page.getLayoutMetrics");
    const cs = metrics.cssContentSize || metrics.contentSize;
    const full = await S("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: Math.min(cs.width, 4000), height: Math.min(cs.height, 20000), scale: 1 },
    });
    writeFileSync(OUT, Buffer.from(full.data, "base64"));
    console.log(JSON.stringify({ ok: true, out: OUT, size: `${cs.width}x${cs.height}`, errors: consoleErrors }, null, 2));
  } else {
    writeFileSync(OUT, Buffer.from(shot.data, "base64"));
    console.log(JSON.stringify({ ok: true, out: OUT, size: `${W}x${H}`, errors: consoleErrors }, null, 2));
  }

  // page-level sanity info
  const info = await S("Runtime.evaluate", {
    expression: `JSON.stringify({
      title: document.title,
      markers: document.querySelectorAll('.mk').length,
      poiItems: document.querySelectorAll('.poi-item').length,
      routePaths: document.querySelectorAll('path.route-line').length,
      tables: document.querySelectorAll('table').length,
      tiles: document.querySelectorAll('img.leaflet-tile').length,
      bodyH: document.body.scrollHeight,
      tally: document.querySelectorAll('.ck').length
    })`,
    returnByValue: true,
  });
  console.log("PAGE:", info.result.value);

  await send(ws, "Target.closeTarget", { targetId });
  ws.close();
  process.exit(0);
}

main().catch((e) => {
  console.error("SHOT FAILED:", e.message);
  process.exit(1);
});
