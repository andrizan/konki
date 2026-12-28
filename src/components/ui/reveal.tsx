import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import type { ReactNode } from 'react'

type RevealProps = {
  /** Content fades in whenever this changes. The first render never animates, so server HTML shows at once. */
  id: string
  children: ReactNode
}

export const Reveal = ({ id, children }: RevealProps) => (
  <AnimatePresence initial={false}>
    <m.div key={id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      {children}
    </m.div>
  </AnimatePresence>
)
