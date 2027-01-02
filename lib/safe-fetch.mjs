// SSRF-safe fetch for user-supplied prospect domains.
//
// A plain fetch(`https://${domain}`, { redirect: "follow" }) lets an
// attacker point a domain (or a redirect) at 127.0.0.1, 169.254.169.254
// or any private address and read the response through the audit. Here
// every hop is resolved first, ALL resolved addresses must be public,
// and the connection is pinned to a validated address (custom lookup),
// so DNS rebinding between check and connect cannot swap in a private IP.
// Redirects are followed manually (max 3, http/https, default ports only)
// and the body is capped while streaming.
import http from "node:http";
import https from "node:https";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { isPublicIp } from "./security.mjs";

const BLOCKED_TLDS = new Set(["local", "internal", "intranet", "corp", "home", "lan", "onion", "test", "invalid", "example", "localhost"]);

export function isBlockedHost(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (!h || h === "localhost" || h.endsWith(".localhost")) return true;
  if (h === "metadata.google.internal" || h === "metadata") return true;
  const tld = h.split(".").pop();
  return BLOCKED_TLDS.has(tld);
}

// Resolve a host; return one pinned public address, or null when the host
// does not resolve / resolves to anything non-public.
export async function resolvePublic(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (isBlockedHost(host)) return null;
  if (isIP(host)) return isPublicIp(host) ? { address: host, family: isIP(host) } : null;
  let records;
  try { records = await lookup(host, { all: true, verbatim: true }); }
  catch { return null; }
  if (!records?.length || !records.every(r => isPublicIp(r.address))) return null;
  return records[0];
}

// True only when the host positively resolves to a non-public address
// (NXDOMAIN is false: external brand lookup may still know the domain).
export async function resolvesToPrivate(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (isBlockedHost(host)) return true;
  if (isIP(host)) return !isPublicIp(host);
  try {
    const records = await lookup(host, { all: true, verbatim: true });
    return records.length > 0 && !records.every(r => isPublicIp(r.address));
  } catch { return false; }
}

function requestOnce(url, pinned, { method, headers, timeoutMs, maxBytes }) {
  return new Promise((resolvePromise, rejectPromise) => {
    // Hard deadline: the socket timeout alone does not bound a hanging
    // connect (firewalled prospect IP), which would pin the function.
    let settled = false;
    const resolve = v => { if (!settled) { settled = true; clearTimeout(deadline); resolvePromise(v); } };
    const reject = e => { if (!settled) { settled = true; clearTimeout(deadline); rejectPromise(e); } };
    const deadline = setTimeout(() => { req.destroy(new Error("timeout")); reject(new Error("timeout")); }, timeoutMs);
    const lib = url.protocol === "https:" ? https : http;
    const req = lib.request({
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || (url.protocol === "https:" ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers: { ...headers, host: url.host },
      servername: url.protocol === "https:" && !isIP(url.hostname) ? url.hostname : undefined,
      rejectUnauthorized: true,
      timeout: timeoutMs,
      // Pin the connection to the validated address.
      lookup: (hostname, options, cb) => {
        if (typeof options === "function") { cb = options; options = {}; }
        if (options?.all) cb(null, [{ address: pinned.address, family: pinned.family }]);
        else cb(null, pinned.address, pinned.family);
      },
    }, res => {
      const chunks = [];
      let size = 0;
      let truncated = false;
      res.on("data", chunk => {
        size += chunk.length;
        if (size > maxBytes) {
          truncated = true;
          const keep = chunk.length - (size - maxBytes);
          if (keep > 0) chunks.push(chunk.subarray(0, keep));
          res.destroy();
          resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks), bytes: maxBytes, truncated });
          return;
        }
        chunks.push(chunk);
      });
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks), bytes: size, truncated }));
      res.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("timeout")));
    req.on("error", reject);
    req.end();
  });
}

// GET/HEAD a public URL with per-hop SSRF validation. Returns
// { status, text, bytes, truncated } or null on any failure/block.
export async function safeFetch(rawUrl, { method = "GET", headers = {}, timeoutMs = 10000, maxBytes = 2000000, maxRedirects = 3 } = {}) {
  let url;
  try { url = new URL(rawUrl); } catch { return null; }
  const deadline = Date.now() + timeoutMs;
  for (let hop = 0; hop <= maxRedirects; hop++) {
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    if (url.port && url.port !== "80" && url.port !== "443") return null;
    const pinned = await resolvePublic(url.hostname);
    if (!pinned) return null;
    const remaining = deadline - Date.now();
    if (remaining <= 0) return null;
    let res;
    try {
      res = await requestOnce(url, pinned, { method, headers, timeoutMs: remaining, maxBytes: method === "HEAD" ? 0 : maxBytes });
    } catch { return null; }
    if ([301, 302, 303, 307, 308].includes(res.status) && res.headers.location) {
      if (hop === maxRedirects) return null;
      try { url = new URL(res.headers.location, url); } catch { return null; }
      continue;
    }
    return { status: res.status, text: res.body.toString("utf8"), bytes: res.bytes, truncated: res.truncated };
  }
  return null;
}
