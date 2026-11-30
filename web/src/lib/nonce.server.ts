import { AsyncLocalStorage } from 'node:async_hooks'

// Holds the CSP nonce of the request being rendered, so the router can stamp it on inline scripts.
export const nonceStore = new AsyncLocalStorage<string>()
