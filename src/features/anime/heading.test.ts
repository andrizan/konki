import { expect, test } from 'vitest'

import { titleSizes } from './heading'

const max = (length: number) => titleSizes('x'.repeat(length))['--title-max']

test('long titles get smaller type', () => {
  expect([1, 16, 17, 45, 46, 90, 91, 300].map(max)).toEqual([
    '6.5rem',
    '6.5rem',
    '4rem',
    '4rem',
    '2.75rem',
    '2.75rem',
    '1.75rem',
    '1.75rem',
  ])
})
