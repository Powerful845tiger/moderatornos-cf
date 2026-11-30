import { createMiddleware, createStart } from '@tanstack/react-start'
import { nonceStore } from '#/lib/nonce.server'

// Server rendering needs a few inline scripts to hydrate. Each response gets its own nonce, and only
// scripts carrying it run. Nothing here allows 'unsafe-inline'.
// Everything else is locked to this site. Avatars are served by this site (/storage).
// Picture hosts besides this site, e.g. the API's address when it serves /storage itself.
// IMAGE_ORIGINS="https://api.example.com https://cdn.example.com" (space separated, https only).
const imageOrigins = (process.env.IMAGE_ORIGINS ?? '')
  .split(/\s+/)
  .filter((origin) => /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(origin))

const RADIX_STYLE_HASHES = [
  "'sha256-MtxTLcyxVEJFNLEIqbVTaqR4WWr0+lYSZ78AzGmNsuA='",
  "'sha256-PhrR5O1xWiklTp5YfH8xWeig83Y/rhbrdb5whLn1pSg='",
].join(' ')

const buildCsp = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' https://static.cloudflareinsights.com`,
    `style-src 'self' 'nonce-${nonce}'`,
    // Radix writes two fixed style attributes on tabs and toggle groups (outline:none, animation-duration:0s).
    // They are allowed by hash, so nothing else may carry an inline style.
    `style-src-attr 'unsafe-hashes' ${RADIX_STYLE_HASHES}`,
    ["img-src 'self' data:", ...imageOrigins].join(' '),
    "font-src 'self' data:",
    "connect-src 'self' https://cloudflareinsights.com",
    'frame-src https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')

const securityHeaders = createMiddleware({ type: 'request' }).server(async ({ next }) => {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
  const result = await nonceStore.run(nonce, () => next())
  const headers = result.response.headers
  headers.set('Content-Security-Policy', buildCsp(nonce))
  headers.set('X-Frame-Options', 'DENY')
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  return result
})

export const startInstance = createStart(() => ({ requestMiddleware: [securityHeaders] }))
