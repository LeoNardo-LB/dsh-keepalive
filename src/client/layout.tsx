/**
 * Layout primitives shared by the keepalive settings components: the same
 * row/card grammar as DSH's built-in Settings page (title + description on
 * the left, optional control on the right, a divider per row).
 */
import type { ReactNode } from 'react'

export interface RowProps {
  title: ReactNode
  desc?: ReactNode
  /** Stack the content below the text (for wide fields). */
  block?: boolean
  children?: ReactNode
}

export function Row(props: RowProps): ReactNode {
  return (
    <div className={props.block === true ? 'ka-row ka-row-block' : 'ka-row'}>
      <div className="ka-row-text">
        <span className="ka-row-title">{props.title}</span>
        {props.desc !== undefined && <span className="ka-row-desc">{props.desc}</span>}
      </div>
      {props.children}
    </div>
  )
}
