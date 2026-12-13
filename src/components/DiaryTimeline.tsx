import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PartyPopper, Pencil, Trash2 } from 'lucide-react'
import type { DiaryEntry } from '../db/db'
import { deleteEntry } from '../db/diary'
import { diaryMeta, type Milestone } from '../lib/diary'
import { parseIso, todayIso } from '../lib/dates'
import { usePhotoUrl } from '../lib/usePhotoUrl'

const shortFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short' })
const longFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', year: 'numeric' })

function dayLabel(day: string): string {
  const thisYear = todayIso().slice(0, 4)
  return (day.startsWith(thisYear) ? shortFmt : longFmt).format(parseIso(day))
}

function EntryPhoto({ photo, alt }: { photo: Blob; alt: string }) {
  const url = usePhotoUrl(photo)
  const [big, setBig] = useState(false)
  if (!url) return null
  return (
    <button type="button" className={`timeline__photo${big ? ' timeline__photo--big' : ''}`} onClick={() => setBig(!big)} aria-label={big ? 'Foto verkleinern' : 'Foto vergrößern'}>
      <img src={url} alt={alt} />
    </button>
  )
}

function EntryRow({ entry, deletable }: { entry: DiaryEntry; deletable: boolean }) {
  const [confirm, setConfirm] = useState(false)
  const meta = diaryMeta[entry.type]
  const Icon = meta.icon
  return (
    <li className={`timeline__item timeline__item--${entry.type}`}>
      <span className="timeline__dot" aria-hidden="true" />
      <div className="timeline__body">
        <div className="timeline__head">
          <div className="timeline__meta">
            <Icon size={12} strokeWidth={2} aria-hidden="true" /> {dayLabel(entry.day)} · {meta.label}
          </div>
          {deletable && !confirm && (
            <span className="timeline__tools">
            <Link to={`/pflanze/${entry.plantId}/eintrag?bearbeiten=${entry.id}`} className="timeline__delete" aria-label={`${meta.label} vom ${dayLabel(entry.day)} ändern`}>
              <Pencil size={14} aria-hidden="true" />
            </Link>
            <button type="button" className="timeline__delete" onClick={() => setConfirm(true)} aria-label={`${meta.label} vom ${dayLabel(entry.day)} löschen`}>
              <Trash2 size={14} aria-hidden="true" />
            </button>
            </span>
          )}
        </div>
        {entry.text && <div className="timeline__text">{entry.text}</div>}
        {entry.photo && <EntryPhoto photo={entry.photo} alt={`${meta.label} vom ${dayLabel(entry.day)}`} />}
        {confirm && (
          <div className="timeline__confirm">
            <span>Eintrag löschen?</span>
            <button type="button" className="button button--ghost button--xs" onClick={() => setConfirm(false)}>Abbrechen</button>
            <button type="button" className="button button--danger button--xs" onClick={() => deleteEntry(entry)}>Löschen</button>
          </div>
        )}
      </div>
    </li>
  )
}

type Props = { entries: DiaryEntry[]; milestones?: Milestone[]; deletable?: boolean; limit?: number }

/** Newest first. Milestones are shown on their day, above that day's entries. */
export default function DiaryTimeline({ entries, milestones = [], deletable = false, limit }: Props) {
  type Row = { day: string; order: number; node: DiaryEntry | Milestone }
  const rows: Row[] = [
    ...entries.map((e) => ({ day: e.day, order: e.at, node: e as DiaryEntry | Milestone })),
    ...milestones.map((m) => ({ day: m.day, order: m.at !== undefined ? m.at + 0.5 : Number.MAX_SAFE_INTEGER, node: m as DiaryEntry | Milestone })),
  ].sort((a, b) => (a.day === b.day ? b.order - a.order : a.day < b.day ? 1 : -1))
  const shown = limit ? rows.slice(0, limit) : rows

  return (
    <ol className="timeline">
      {shown.map(({ node }) =>
        'kind' in node ? (
          <li key={node.id} className="timeline__item timeline__item--milestone">
            <span className="timeline__dot" aria-hidden="true" />
            <div className="timeline__body">
              <div className="timeline__meta"><PartyPopper size={12} strokeWidth={2} aria-hidden="true" /> {dayLabel(node.day)} · Meilenstein</div>
              <div className="timeline__text timeline__text--milestone">{node.text}</div>
            </div>
          </li>
        ) : (
          <EntryRow key={node.id} entry={node} deletable={deletable} />
        ),
      )}
    </ol>
  )
}
