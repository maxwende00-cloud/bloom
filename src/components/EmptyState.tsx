import type { ReactNode } from 'react'
import type { ComponentType } from 'react'

type AnyIcon = ComponentType<{ size?: number; strokeWidth?: number }>

type Props = { icon: AnyIcon; title: string; text: string; action?: ReactNode }

export default function EmptyState({ icon: Icon, title, text, action }: Props) {
  return (
    <section className="empty-state">
      <div className="arch empty-state__image">
        <Icon size={44} strokeWidth={1.6} aria-hidden="true" />
      </div>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__text">{text}</p>
      {action}
    </section>
  )
}
