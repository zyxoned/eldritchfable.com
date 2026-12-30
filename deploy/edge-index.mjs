// Verify the known Cloudflare JSD insertion separately from the owned shell bytes.
import { createHash } from 'node:crypto';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const injectedTemplate = 'b7ced468ddb95969b37afbe0d13af3fa7854e000d8536ddd993ccbe534e399dc';

export function verifyEdgeIndex(bytes, response, expectedSha256) {
  const url = new URL(response.url);
  const headers = response.headers;
  if (url.origin !== 'https://eldritchfable.com' || !['/', '/play', '/stash', '/resend-verification'].includes(url.pathname) ||
      response.status !== 200 || headers.get('server')?.toLowerCase() !== 'cloudflare' ||
      !/^text\/html(?:;|$)/i.test(headers.get('content-type') ?? '')) return false;
  const ray = /^([a-f0-9]{16})-[A-Z]{3}$/.exec(headers.get('cf-ray') ?? '')?.[1];
  const date = Date.parse(headers.get('date') ?? '');
  if (!ray || !Number.isFinite(date)) return false;
  const original = Buffer.from(bytes);
  const html = original.toString('latin1');
  const end = html.indexOf('</body>');
  if (end === -1 || html.indexOf('</body>', end + 7) !== -1) return false;
  const start = html.lastIndexOf('<script>', end);
  if (start === -1 || end - start !== 1114) return false;
  const script = html.slice(start, end);
  const params = /window\.__CF\$cv\$params=\{r:'([a-f0-9]{16})',t:'([A-Za-z0-9+/]{14}==)'\}/.exec(script);
  if (!params || params[1] !== ray ||
      !script.includes("'/cdn-cgi/challenge-platform/scripts/jsd/main.js?ray=" + ray + "'")) return false;
  const time = Buffer.from(params[2], 'base64');
  const epoch = time.toString('latin1');
  if (time.toString('base64') !== params[2] || !/^\d{10}$/.test(epoch) || Math.abs(date - Number(epoch)*1000) > 120000) return false;
  const canonical = script.replaceAll(ray, '{RAY}').replace(params[2], '{TIME}');
  if (digest(Buffer.from(canonical, 'latin1')) !== injectedTemplate) return false;
  return digest(Buffer.concat([original.subarray(0,start),original.subarray(end)])) === expectedSha256;
}
