// The longer the title, the smaller its type: longest length, largest size in rem, share of the page width on a phone.
const SIZES = [
  { length: 16, max: 6.5, phone: 12.6 },
  { length: 45, max: 4, phone: 9.2 },
  { length: 90, max: 2.75, phone: 7.4 },
]
const SMALLEST = { max: 1.75, phone: 6 }

/** Custom properties for the title in the band. */
export function titleSizes(title: string): Record<string, string> {
  const { max, phone } = SIZES.find(({ length }) => title.length <= length) ?? SMALLEST
  // A size reaches its maximum when the page content is at its full width of 82rem.
  return {
    '--title-max': `${max}rem`,
    '--title-wide': `${((max / 82) * 100).toFixed(2)}cqw`,
    '--title-phone': `${phone}cqw`,
  }
}
