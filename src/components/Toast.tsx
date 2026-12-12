import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

interface ToastMsg {
  id: number
  text: string
  onUndo?: () => void
}

const ToastContext = createContext<(text: string, onUndo?: () => void) => void>(() => {})

/** One toast at a time, above the bottom nav, with an optional "Rückgängig" button. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<ToastMsg>()
  const timer = useRef<number>(undefined)

  const show = useCallback((text: string, onUndo?: () => void) => {
    window.clearTimeout(timer.current)
    setMsg({ id: Date.now(), text, onUndo })
    timer.current = window.setTimeout(() => setMsg(undefined), 6000)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {msg && (
          <div className="toast" key={msg.id}>
            <span>{msg.text}</span>
            {msg.onUndo && (
              <button
                type="button"
                className="toast__undo"
                onClick={() => {
                  msg.onUndo?.()
                  setMsg(undefined)
                }}
              >
                Rückgängig
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
