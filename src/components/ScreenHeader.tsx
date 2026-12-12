import type { ReactNode } from 'react'

type Props = { title: string; kicker?: string; aside?: ReactNode }

export default function ScreenHeader({ title, kicker, aside }: Props) {
  return (
    <header className="screen-header">
      <div>
        {kicker && <div className="screen-header__kicker">{kicker}</div>}
        <h1 className="screen-header__title">{title}</h1>
      </div>
      {aside}
    </header>
  )
}
