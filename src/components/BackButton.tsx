import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

/** Goes back in history, or to `fallback` when the page was opened directly. */
export default function BackButton({ fallback }: { fallback: string }) {
  const navigate = useNavigate()
  const back = () => {
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }
  return (
    <button type="button" className="icon-button" onClick={back} aria-label="Zurück">
      <ArrowLeft size={22} strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}
