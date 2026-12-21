/** True when the words differ by at most `max` inserted, removed, changed or swapped letters. */
function withinEdits(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false
  let beforePrevious: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      )
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        current[j] = Math.min(current[j], beforePrevious[j - 2] + 1)
      }
    }
    beforePrevious = previous
    previous = current
  }
  return previous[b.length] <= max
}

function allowedTypos(word: string): number {
  // Numbers (IDs, phone numbers) and short words must match exactly
  if (/\d/.test(word) || word.length < 5) return 0
  return word.length < 9 ? 1 : 2
}

/**
 * Every word of the query must appear somewhere in the fields, in any order.
 * Longer words also match with a small spelling mistake.
 */
export function matchesSearch(fields: string[], query: string): boolean {
  const words = query.toLowerCase().split(/[\s,]+/).filter(Boolean)
  if (words.length === 0) return true
  const text = fields.join(' ').toLowerCase()
  const textWords = text.split(/[^\p{L}\p{N}]+/u).filter(Boolean)

  return words.every((word) => {
    if (text.includes(word)) return true
    const typos = allowedTypos(word)
    return (
      typos > 0 && textWords.some((item) => withinEdits(word, item, typos))
    )
  })
}
