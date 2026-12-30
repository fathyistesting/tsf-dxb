// Minimal Chrome DevTools Protocol helper (Node 22+, no dependencies).
// Used by the optional QA scripts in this folder; not part of the shipped site.
import { writeFileSync } from "node:fs";

export const CDP_PORT = Number(process.env.CDP_PORT || 9333);
export const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");

export async function newPage(port = CDP_PORT, url = "about:blank") {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  const target = await res.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  let seq = 0;
  const pending = new Map();
  const listeners = new Map();
  const logs = [];
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id) {
      const p = pending.get(msg.id);
      if (!p) return;
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
      return;
    }
    if (msg.method === "Runtime.consoleAPICalled") {
      logs.push(`[console.${msg.params.type}] ` + msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
    } else if (msg.method === "Runtime.exceptionThrown") {
      logs.push("[exception] " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
    } else if (msg.method === "Log.entryAdded") {
      logs.push(`[log.${msg.params.entry.level}] ${msg.params.entry.text} ${msg.params.entry.url || ""}`);
    }
    (listeners.get(msg.method) || []).forEach((fn) => fn(msg.params));
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const on = (method, fn) => {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  };
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });

  const page = {
    targetId: target.id,
    logs,
    send,
    on,
    async viewport(width, height, mobile = false, dpr = 1) {
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile });
    },
    async goto(url, settleMs = 2200) {
      await send("Page.navigate", { url });
      await new Promise((r) => setTimeout(r, settleMs));
    },
    async eval(expression) {
      const res = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (res.exceptionDetails) throw new Error("eval failed: " + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
      return res.result.value;
    },
    async shot(path, opts = {}) {
      const params = { format: "png", captureBeyondViewport: false, ...opts };
      const { data } = await send("Page.captureScreenshot", params);
      writeFileSync(path, Buffer.from(data, "base64"));
    },
    async close() {
      ws.close();
      try {
        await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`);
      } catch {}
    }
  };
  return page;
}
