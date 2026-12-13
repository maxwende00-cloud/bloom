import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, Share2, TriangleAlert, Upload } from 'lucide-react'
import { useToast } from './Toast'
import { db } from '../db/db'
import { createBackup, importBackup, lastBackupAt, markBackupDone, type ImportMode } from '../db/backup'
import { BackupError, countPhotos, parseBackup, type BackupData, type BackupSettings } from '../lib/backup'
import type { ThemePref } from '../lib/theme'
import { getName, getPets, setName, setPets } from '../lib/settings'

const dateFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const STALE_DAYS = 30

const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

function lastBackupText(at: Date | undefined): string {
  if (!at) return 'Noch kein Backup gespeichert.'
  const days = Math.floor((Date.now() - at.getTime()) / 86_400_000)
  const ago = days <= 0 ? 'heute' : days === 1 ? 'gestern' : `vor ${days} Tagen`
  return `Letztes Backup: ${ago} (${dateFmt.format(at)}).`
}

type Pending = { data: BackupData; settings: BackupSettings; exportedAt: string }

/** Export all data as one JSON file (with photos) and load it back. */
export default function BackupCard({ theme, onTheme }: { theme: ThemePref; onTheme: (t: ThemePref) => void }) {
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState<Pending>()
  const [lastAt, setLastAt] = useState(lastBackupAt)

  const counts = useLiveQuery(async () => {
    const [plants, diary] = await Promise.all([db.plants.toArray(), db.diary.toArray()])
    return { plants: plants.length, diary: diary.length, photos: countPhotos({ rooms: [], plants, diary, wishlist: [] }) }
  }, [])

  const canShare = typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File(['{}'], 'x.json', { type: 'application/json' })] })

  async function exportFile(how: 'download' | 'share') {
    setBusy(true)
    setError(undefined)
    try {
      const file = await createBackup({ theme, pets: getPets(), name: getName() || undefined })
      if (how === 'share') {
        await navigator.share({ files: [file], title: 'Bloom-Backup' })
      } else {
        const url = URL.createObjectURL(file)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 10_000)
      }
      markBackupDone()
      setLastAt(lastBackupAt())
      toast(how === 'share' ? 'Backup geteilt' : `Backup gespeichert: ${file.name}`)
    } catch (e) {
      // Closing the share sheet is not an error.
      if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Das Backup konnte nicht erstellt werden.')
    } finally {
      setBusy(false)
    }
  }

  async function pickFile(file: File | undefined) {
    if (!file) return
    setError(undefined)
    setPending(undefined)
    try {
      setPending(parseBackup(await file.text()))
    } catch (e) {
      setError(e instanceof BackupError ? e.message : 'Die Datei konnte nicht gelesen werden.')
    }
  }

  async function restore(mode: ImportMode) {
    if (!pending) return
    setBusy(true)
    try {
      await importBackup(pending.data, mode)
      if (mode === 'replace' && pending.settings.theme) onTheme(pending.settings.theme)
      if (mode === 'replace' && pending.settings.pets) setPets(pending.settings.pets)
      if (pending.settings.name && (mode === 'replace' || !getName())) setName(pending.settings.name)
      toast(`Backup geladen: ${n(pending.data.plants.length, 'Pflanze', 'Pflanzen')}`)
      setPending(undefined)
    } catch {
      setError('Das Backup konnte nicht geladen werden. Deine Daten sind unverändert.')
    } finally {
      setBusy(false)
    }
  }

  const stale = !lastAt || Date.now() - lastAt.getTime() > STALE_DAYS * 86_400_000
  const hasData = (counts?.plants ?? 0) > 0

  return (
    <section className="card">
      <div className="card__kicker">Backup</div>
      <p className="card__text small">
        Alle Daten liegen nur auf diesem Gerät. Ein Backup ist eine Datei mit allen Pflanzen, Räumen,
        Tagebucheinträgen, Wünschen und Fotos{counts ? ` (gerade ${n(counts.plants, 'Pflanze', 'Pflanzen')}, ${n(counts.diary, 'Eintrag', 'Einträge')}, ${n(counts.photos, 'Foto', 'Fotos')})` : ''}.
      </p>
      <p className={`small ${stale && hasData ? 'backup-stale' : 'muted'}`}>
        {stale && hasData && <TriangleAlert size={14} aria-hidden="true" />} {lastBackupText(lastAt)}
      </p>

      <div className="backup-buttons">
        <button type="button" className="button button--primary" disabled={busy || !hasData} onClick={() => exportFile('download')}>
          <Download size={16} aria-hidden="true" /> Backup speichern
        </button>
        {canShare && (
          <button type="button" className="button button--outline" disabled={busy || !hasData} onClick={() => exportFile('share')}>
            <Share2 size={16} aria-hidden="true" /> Teilen
          </button>
        )}
      </div>
      <button type="button" className="button button--ghost" disabled={busy} onClick={() => fileInput.current?.click()}>
        <Upload size={16} aria-hidden="true" /> Backup laden
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          pickFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {error && (
        <p className="hint hint--danger" role="alert"><TriangleAlert size={14} aria-hidden="true" />{error}</p>
      )}

      {pending && (
        <div className="restore-panel" role="region" aria-label="Backup laden">
          <div className="restore-panel__title">
            Backup{pending.exportedAt ? ` vom ${timeFmt.format(new Date(pending.exportedAt))}` : ''}
          </div>
          <div className="small">
            {n(pending.data.plants.length, 'Pflanze', 'Pflanzen')}, {n(pending.data.rooms.length, 'Raum', 'Räume')},{' '}
            {n(pending.data.diary.length, 'Eintrag', 'Einträge')}, {n(pending.data.wishlist.length, 'Wunsch', 'Wünsche')}, {n(countPhotos(pending.data), 'Foto', 'Fotos')}
          </div>
          {hasData ? (
            <>
              <p className="small muted">
                <strong>Ersetzen</strong> löscht {(counts?.plants ?? 0) === 1 ? 'die Pflanze' : `alle ${counts?.plants} Pflanzen`} auf diesem Gerät und lädt das Backup.{' '}
                <strong>Zusammenführen</strong> behält {(counts?.plants ?? 0) === 1 ? 'sie' : 'sie alle'} und fügt die Pflanzen aus dem Backup hinzu.
              </p>
              <div className="backup-buttons">
                <button type="button" className="button button--danger" disabled={busy} onClick={() => restore('replace')}>Ersetzen</button>
                <button type="button" className="button button--outline" disabled={busy} onClick={() => restore('merge')}>Zusammenführen</button>
              </div>
            </>
          ) : (
            <button type="button" className="button button--primary" disabled={busy} onClick={() => restore('replace')}>Wiederherstellen</button>
          )}
          <button type="button" className="button button--ghost" disabled={busy} onClick={() => setPending(undefined)}>Abbrechen</button>
        </div>
      )}
    </section>
  )
}
