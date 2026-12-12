/**
 * A botanical name typeset by convention: genus and species italic; cultivar names
 * ('Thai Constellation'), rank words (var., subsp., f.) and the hybrid sign × upright.
 * Use inside an element that is already italic (.latin-name) or not; both work.
 */
const UPRIGHT_WORDS = new Set(['×', 'x', 'var.', 'subsp.', 'f.', 'cv.'])

export function latinParts(name: string): { text: string; italic: boolean }[] {
  const parts: { text: string; italic: boolean }[] = []
  const cultivarAt = name.indexOf(" '")
  const botanical = cultivarAt >= 0 ? name.slice(0, cultivarAt) : name
  const cultivar = cultivarAt >= 0 ? name.slice(cultivarAt) : ''
  botanical.split(' ').forEach((w, i) => {
    const italic = !UPRIGHT_WORDS.has(w)
    const text = (i > 0 ? ' ' : '') + w
    const last = parts[parts.length - 1]
    if (last && last.italic === italic) last.text += text
    else parts.push({ text, italic })
  })
  if (cultivar) parts.push({ text: cultivar, italic: false })
  return parts
}

export default function Latin({ name }: { name: string }) {
  return (
    <>
      {latinParts(name).map((p, i) => (
        <span key={i} className={p.italic ? 'latin-i' : 'latin-up'}>{p.text}</span>
      ))}
    </>
  )
}
