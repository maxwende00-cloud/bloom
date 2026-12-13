/**
 * App install state. The browser fires `beforeinstallprompt` early (Android, desktop Chrome/Edge),
 * often before the Profil screen exists, so it is caught at startup and kept here.
 */
import { useEffect, useState } from 'react'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: BeforeInstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

export function initInstallCapture() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as BeforeInstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export function isStandalone(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
}

export function isIos(): boolean {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
}

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((n) => n + 1)
    listeners.add(l)
    const mq = window.matchMedia('(display-mode: standalone)')
    mq.addEventListener('change', l)
    return () => {
      listeners.delete(l)
      mq.removeEventListener('change', l)
    }
  }, [])
  return {
    installed: isStandalone(),
    canPrompt: deferred !== null,
    ios: isIos(),
    secure: window.isSecureContext,
    async prompt(): Promise<boolean> {
      if (!deferred) return false
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      deferred = null
      notify()
      return outcome === 'accepted'
    },
  }
}

/** Ask the browser not to clear IndexedDB under storage pressure. Installed apps usually get it automatically. */
export async function storageStatus(): Promise<{ persisted: boolean; usedMb?: number }> {
  if (!navigator.storage?.persisted) return { persisted: false }
  const persisted = await navigator.storage.persisted()
  const est = await navigator.storage.estimate?.()
  return { persisted, usedMb: est?.usage !== undefined ? Math.round((est.usage / 1024 / 1024) * 10) / 10 : undefined }
}

/**
 * Installed app: ask once per start for durable storage, so the browser never clears the plants
 * to free space. Chrome grants it silently for installed apps; browser tabs are left alone
 * (Firefox would show a permission prompt there; the Profil card offers it instead).
 */
export function protectStorageWhenInstalled(): void {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone
  if (standalone) void navigator.storage?.persist?.()
}

export async function requestPersistence(): Promise<boolean> {
  return navigator.storage?.persist ? navigator.storage.persist() : false
}
