// Shared request-security helpers: public-IP classification (SSRF),
// safe external URLs (XSS via href), trusted client IP + rate limiting,
// and same-origin checks for browser POSTs.
import { isIP } from "node:net";

function ipv4Parts(ip) {
  const p = ip.split(".").map(Number);
  return p.length === 4 && p.every(n => Number.isInteger(n) && n >= 0 && n <= 255) ? p : null;
}
function isPublicIpv4(ip) {
  const p = ipv4Parts(ip);
  if (!p) return false;
  const [a, b, c] = p;
  if (a === 0 || a === 10 || a === 127) return false;               // this-host, private, loopback
  if (a === 100 && b >= 64 && b <= 127) return false;               // CGNAT 100.64/10
  if (a === 169 && b === 254) return false;                         // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return false;                // private
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;   // IETF special + TEST-NET-1
  if (a === 192 && b === 88 && c === 99) return false;              // 6to4 relay (deprecated)
  if (a === 192 && b === 168) return false;                         // private
  if (a === 198 && (b === 18 || b === 19)) return false;            // benchmarking
  if (a === 198 && b === 51 && c === 100) return false;             // TEST-NET-2
  if (a === 203 && b === 0 && c === 113) return false;              // TEST-NET-3
  if (a >= 224) return false;                                       // multicast + reserved + broadcast
  return true;
}
function ipv6Groups(ip) {
  let s = ip.toLowerCase().split("%")[0];                           // drop zone id
  const v4 = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) {
    const p = ipv4Parts(v4[1]);
    if (!p) return null;
    s = s.slice(0, -v4[1].length) + ((p[0] << 8) | p[1]).toString(16) + ":" + ((p[2] << 8) | p[3]).toString(16);
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (halves.length === 1 && head.length !== 8) return null;
  if (head.length + tail.length > 8) return null;
  const groups = [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail]
    .map(g => parseInt(g || "0", 16));
  return groups.length === 8 && groups.every(n => Number.isInteger(n) && n >= 0 && n <= 0xffff) ? groups : null;
}
export function isPublicIp(ip) {
  if (typeof ip !== "string") return false;
  const kind = isIP(ip);
  if (kind === 4) return isPublicIpv4(ip);
  if (kind !== 6) return false;
  const g = ipv6Groups(ip);
  if (!g) return false;
  // IPv4-mapped / NAT64 / 6to4 embed an IPv4 address: judge the embedded one.
  const embedded = () => [g[6] >> 8, g[6] & 255, g[7] >> 8, g[7] & 255].join(".");
  if (g.slice(0, 5).every(n => n === 0) && g[5] === 0xffff) return isPublicIpv4(embedded());
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every(n => n === 0)) return isPublicIpv4(embedded());
  if (g[0] === 0x2002) return isPublicIpv4([g[1] >> 8, g[1] & 255, g[2] >> 8, g[2] & 255].join("."));
  if ((g[0] & 0xe000) !== 0x2000) return false;                     // only global unicast 2000::/3
  if (g[0] === 0x2001 && g[1] === 0x0db8) return false;             // documentation
  if (g[0] === 0x2001 && (g[1] & 0xfff0) === 0x0010) return false;  // ORCHID
  if (g[0] === 0x2001 && g[1] === 0x0002) return false;             // benchmarking
  if (g[0] === 0x3fff) return false;                                // documentation
  if (g[0] === 0x5f00) return false;                                // SRv6 SIDs
  return true;
}

// Only http(s) URLs may reach an href/img src. Blocks javascript:, data:,
// vbscript: and whitespace/control-char smuggling from upstream APIs or a
// hand-crafted proposal link.
export function safeHttpUrl(value) {
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!s || s.length > 2048 || /[\u0000-\u0020\u007f]/.test(s)) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch { return null; }
}

// Trusted client IP behind Vercel. x-vercel-forwarded-for / x-real-ip are
// set by the platform; a client-supplied x-forwarded-for prefix is not, so
// only its last entry (appended by the platform) is ever used.
export function clientIp(req) {
  const first = v => (v || "").split(",")[0].trim();
  const vercel = first(req.headers.get("x-vercel-forwarded-for"));
  if (isIP(vercel)) return vercel;
  const real = first(req.headers.get("x-real-ip"));
  if (isIP(real)) return real;
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map(s => s.trim()).filter(Boolean);
  const last = xff[xff.length - 1] || "";
  return isIP(last) ? last : "local";
}

// In-memory fixed-window limiter (per serverless instance; a global cap
// bounds total provider spend even when instances multiply).
export function createRateLimiter({ windowMs = 60000, perIp = 10, global = 60 } = {}) {
  const hits = new Map();
  let globalHits = [];
  return function allow(ip, now = Date.now()) {
    globalHits = globalHits.filter(t => now - t < windowMs);
    if (globalHits.length >= global) return false;
    if (hits.size > 5000) for (const [k, arr] of hits) if (!arr.some(t => now - t < windowMs)) hits.delete(k);
    const arr = (hits.get(ip) || []).filter(t => now - t < windowMs);
    if (arr.length >= perIp) { hits.set(ip, arr); return false; }
    arr.push(now); hits.set(ip, arr); globalHits.push(now);
    return true;
  };
}

// Browser CSRF / cross-site abuse guard. Non-browser clients can spoof
// these headers, so this complements (never replaces) rate limiting.
export function sameOriginOk(req) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const url = new URL(req.url);
    const host = req.headers.get("host") || url.host;
    return origin === `${url.protocol}//${host}`;
  } catch { return false; }
}
