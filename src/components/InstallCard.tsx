import { useEffect, useState } from 'react'
import { Check, Download, Share, SquarePlus } from 'lucide-react'
import { useToast } from './Toast'
import { requestPersistence, storageStatus, useInstall } from '../lib/install'

/** "App installieren" in Profil: install button where the browser offers it, steps for iPhone, storage protection. */
export default function InstallCard() {
  const toast = useToast()
  const install = useInstall()
  const [storage, setStorage] = useState<{ persisted: boolean; usedMb?: number }>()

  useEffect(() => {
    void storageStatus().then(setStorage)
  }, [install.installed])

  async function onInstall() {
    const ok = await install.prompt()
    if (ok) {
      await requestPersistence()
      toast('Blattwerk ist jetzt auf deinem Startbildschirm.')
    }
  }

  async function onPersist() {
    const ok = await requestPersistence()
    setStorage(await storageStatus())
    toast(ok ? 'Deine Daten sind jetzt dauerhaft gespeichert.' : 'Der Browser hat abgelehnt. Installiere die App, dann klappt es meist.')
  }

  return (
    <section className="card">
      <div className="card__kicker">App</div>

      {install.installed ? (
        <p className="install-state"><Check size={18} aria-hidden="true" /> Blattwerk ist als App installiert.</p>
      ) : !install.secure ? (
        <p className="card__text small">
          Zum Installieren muss Blattwerk über eine sichere Adresse (https://) geöffnet sein. Über eine lokale Netzwerkadresse geht das nicht.
        </p>
      ) : install.canPrompt ? (
        <>
          <p className="card__text small">Installiere Blattwerk auf deinem Startbildschirm. Es startet dann wie eine App und funktioniert auch ohne Internet.</p>
          <button type="button" className="button button--primary" onClick={onInstall}>
            <Download size={16} aria-hidden="true" /> App installieren
          </button>
        </>
      ) : install.ios ? (
        <>
          <p className="card__text small">So kommt Blattwerk auf deinen Home-Bildschirm (in Safari):</p>
          <ol className="install-steps">
            <li>Unten auf <span className="install-steps__icon"><Share size={15} aria-label="Teilen" /></span> <strong>Teilen</strong> tippen</li>
            <li><span className="install-steps__icon"><SquarePlus size={15} aria-hidden="true" /></span> <strong>Zum Home-Bildschirm</strong> wählen</li>
            <li>Oben rechts auf <strong>Hinzufügen</strong> tippen</li>
          </ol>
        </>
      ) : (
        <p className="card__text small">
          Öffne das Browsermenü und wähle <strong>App installieren</strong> oder <strong>Zum Startbildschirm hinzufügen</strong>. Danach startet Blattwerk wie eine App und funktioniert auch offline.
        </p>
      )}

      {storage && (
        storage.persisted ? (
          <p className="muted small">Daten dauerhaft gespeichert{storage.usedMb !== undefined ? ` · ${storage.usedMb.toLocaleString('de-DE')} MB belegt` : ''}.</p>
        ) : (
          <button type="button" className="button button--ghost" onClick={onPersist}>Daten dauerhaft speichern</button>
        )
      )}
    </section>
  )
}
