/**
 * Layout primitives shared by the keepalive settings components: the same
 * row/card grammar as DSH's built-in Settings page (title + description on
 * the left, optional control on the right, a divider per row).
 */
import type { ReactNode } from 'react';
export interface RowProps {
    title: ReactNode;
    desc?: ReactNode;
    /** Stack the content below the text (for wide fields). */
    block?: boolean;
    children?: ReactNode;
}
export declare function Row(props: RowProps): ReactNode;
//# sourceMappingURL=layout.d.ts.map