import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LazyMotion, MotionConfig } from 'motion/react'
import { type ReactNode, useState } from 'react'

const STALE_MS = 30 * 60 * 1000

// Animations only follow user actions, so their code can load after the page is interactive.
const loadAnimations = () => import('motion/react').then(({ domAnimation }) => domAnimation)

/** Wraps every island: data fetching plus animations that respect the reduced motion setting. */
export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: STALE_MS, retry: 1, refetchOnWindowFocus: false } },
      }),
  )
  return (
    <QueryClientProvider client={client}>
      <LazyMotion features={loadAnimations} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
    </QueryClientProvider>
  )
}
