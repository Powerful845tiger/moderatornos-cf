import { createRouter } from '@tanstack/react-router'
import { createServerOnlyFn } from '@tanstack/react-start'
import { nonceStore } from './lib/nonce.server'
import { ErrorState, NotFoundState } from './components/Status'
import { routeTree } from './routeTree.gen'

const requestNonce = createServerOnlyFn(() => nonceStore.getStore())

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    ssr: { nonce: typeof window === 'undefined' ? requestNonce() : undefined },
    defaultPreload: 'intent',
    defaultErrorComponent: ErrorState,
    defaultNotFoundComponent: NotFoundState,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
