import { isDeepStrictEqual } from 'node:util';

// React Router's existing routes are case-insensitive. Catalog slugs are one
// segment; their existence is decided by the client after loading the catalog.
export const SPA_PATH_PATTERN = '(?i)^(?:/+|/(?:shop|bag|wishlist|login|register|account|checkout(?:/return)?|play|stash|forgot-password|reset-password|verify-email|resend-verification|admin|newsletter/(?:confirm|unsubscribe)|(?:products|collections)/[^/]+)/*)$';

const legacyRewrite = {
  match: [{ file: { try_files: ['{http.request.uri.path}', '/index.html'] } }],
  handle: [{ handler: 'rewrite', uri: '{http.matchers.file.relative}' }]
};
const restrictedRewrite = {
  match: [{ path_regexp: { name: 'ef_spa', pattern: SPA_PATH_PATTERN },
    not: [{ file: { try_files: ['{http.request.uri.path}'] } }] }],
  handle: [{ handler: 'rewrite', uri: '/index.html' }]
};

// Change only the verified static fallback, preserving its root, hidden files,
// outer route ordering, API/Print Studio proxies and response headers. Refuse
// unfamiliar layouts instead of silently leaving another broad fallback active.
export function restrictSpaFallback(server, expectedRoot) {
  const candidates = [], rewrites = [], fileServers = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (value.handler === 'subroute' && value.routes?.[0]?.handle?.[0]?.root === expectedRoot) candidates.push(value);
    if (value.handler === 'rewrite') rewrites.push(value);
    if (value.handler === 'file_server') fileServers.push(value);
    for (const child of Object.values(value)) visit(child);
  }
  visit(server.routes);
  const reject = () => { throw Object.assign(Error('UNRECOGNIZED_SPA_FALLBACK'), { safeCode: 'UNRECOGNIZED_SPA_FALLBACK' }); };
  if (candidates.length !== 1 || rewrites.length !== 1 || fileServers.length !== 1 || server.errors?.routes?.length) reject();
  const candidate = candidates[0], routes = candidate.routes;
  const fileServer = fileServers[0];
  if (!isDeepStrictEqual(Object.keys(candidate).sort(), ['handler', 'routes']) || routes.length !== 3 ||
      !isDeepStrictEqual(routes[0], { handle: [{ handler: 'vars', root: expectedRoot }] }) ||
      !isDeepStrictEqual(routes[2], { handle: [fileServer] }) ||
      !Object.keys(fileServer).every(key => ['handler', 'hide'].includes(key)) ||
      (fileServer.hide !== undefined && (!Array.isArray(fileServer.hide) || !fileServer.hide.every(path => typeof path === 'string'))) ||
      (!isDeepStrictEqual(routes[1], legacyRewrite) && !isDeepStrictEqual(routes[1], restrictedRewrite))) reject();
  // Existing files bypass this rewrite. Missing assets/unknown paths reach the
  // unchanged file_server and return 404; only known SPA paths use index.html.
  routes[1] = structuredClone(restrictedRewrite);
}
