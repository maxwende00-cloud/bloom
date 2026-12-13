import { TriangleAlert } from 'lucide-react'
import { potMaterialLabel, type Pot, type PotMaterial } from '../db/db'

const POT_SIZES = [9, 12, 14, 17, 21, 24, 28]
const MATERIALS: PotMaterial[] = ['terracotta', 'plastic', 'glazed', 'glass']

/** Pot diameter, material and drainage. Used when adding a plant and when logging a repot. */
export default function PotFields({ value, onChange }: { value: Pot; onChange: (p: Pot) => void }) {
  const set = (patch: Partial<Pot>) => onChange({ ...value, ...patch })
  return (
    <>
      <fieldset className="field">
        <legend className="field__label">Topfdurchmesser</legend>
        <div className="chip-row">
          {POT_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip chip--toggle${s === value.sizeCm ? ' chip--on' : ''}`}
              aria-pressed={s === value.sizeCm}
              onClick={() => set({ sizeCm: s })}
            >
              {s} cm
            </button>
          ))}
        </div>
        <label className="inline-number">
          <input
            className="input"
            type="number"
            inputMode="numeric"
            min={3}
            max={100}
            value={value.sizeCm || ''}
            onChange={(e) => set({ sizeCm: Math.max(0, Math.min(100, Number(e.target.value))) })}
            aria-label="Topfdurchmesser in cm"
          />
          <span>cm</span>
        </label>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Material</legend>
        <div className="chip-row">
          {MATERIALS.map((m) => (
            <button
              key={m}
              type="button"
              className={`chip chip--toggle${m === value.material ? ' chip--on' : ''}`}
              aria-pressed={m === value.material}
              onClick={() => set({ material: m })}
            >
              {potMaterialLabel[m]}
            </button>
          ))}
        </div>
        <span className="field__hint">
          {value.material === 'terracotta'
            ? 'Ton atmet: Die Erde trocknet schneller, Bloom erinnert etwas früher.'
            : value.material === 'glass'
              ? 'Glas lässt kein Wasser durch, wie Plastik. Gläser haben oft kein Abzugsloch.'
              : 'Hält das Wasser länger als Ton.'}
        </span>
      </fieldset>

      <fieldset className="field">
        <legend className="field__label">Abzugsloch im Topf</legend>
        <div className="segmented">
          <button type="button" className={`segmented__item${value.drainage ? ' segmented__item--on' : ''}`} aria-pressed={value.drainage} onClick={() => set({ drainage: true })}>Ja</button>
          <button type="button" className={`segmented__item${!value.drainage ? ' segmented__item--on' : ''}`} aria-pressed={!value.drainage} onClick={() => set({ drainage: false })}>Nein</button>
        </div>
        {!value.drainage && (
          <p className="hint hint--danger">
            <TriangleAlert size={14} aria-hidden="true" />
            Ohne Abzugsloch bleibt überschüssiges Wasser im Topf stehen, und dauerhaft nasse Erde führt zu Wurzelfäule. Besser in einen Topf mit Loch setzen.
          </p>
        )}
      </fieldset>
    </>
  )
}
