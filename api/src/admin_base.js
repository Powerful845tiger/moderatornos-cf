import { PAGE, APP_JS } from './adminui.js';
import { imageOrigin, siteUrl } from './config.js';

// Pages carry one style block and the editor adds one style tag. Both get this request's nonce,
// so no inline style is allowed otherwise.
export const uiCsp = (nonce) =>
  "default-src 'none'; script-src 'self' https://challenges.cloudflare.com; worker-src 'none'; frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com; style-src " +
  (nonce ? `'nonce-${nonce}'` : "'none'") +
  "; connect-src 'self'; img-src 'self' blob: " +
  imageOrigin() +
  "; font-src 'self' " +
  siteUrl() +
  "; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
export const SEC = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'cache-control': 'no-store',
  'x-frame-options': 'DENY',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};
// The sign-in page, with the Turnstile site key and the absolute share-image address filled in.
export const page = (siteKey, secret) => {
  const html = PAGE.replaceAll('{{SITE_URL}}', siteUrl());
  return secret && siteKey
    ? html.replace('name="ts-sitekey" content=""', `name="ts-sitekey" content="${siteKey}"`)
    : html;
};
export const siteHost = () => new URL(siteUrl()).hostname;
export const onSite = (c) => {
  const h = new URL(c.req.url).hostname;
  return h === siteHost() || h.endsWith('.' + siteHost());
};
export const UI = (body, type) => {
  let nonce;
  if (type.startsWith('text/html')) {
    nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
    body = body
      .replace('<style>', `<style nonce="${nonce}">`)
      .replace('</head>', `<meta name="csp-nonce" content="${nonce}"></head>`);
  }
  return new Response(body, { headers: { 'content-type': type, 'content-security-policy': uiCsp(nonce), ...SEC } });
};
export const J = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...SEC, ...headers } });
export const now = () => Math.floor(Date.now() / 1000);
export const USERNAME = /^[A-Za-z0-9][A-Za-z0-9._-]{2,49}$/;
export const USERNAME_MSG =
  'Use 3 to 50 letters, numbers, dots, dashes or underscores, starting with a letter or number.';
export const PW_MIN = 12;
export const ISSUER = 'Moderatornos';
export const cookie = (v, age) => `mn_admin=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
export const ipFails = new Map(); // extra best-effort throttle; the real lockout lives in the database
