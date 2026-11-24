// Inline text for review pages: **bold**, [links](/path/), and the review
// markers [CONFIRM: ...] / [TODO: ...]. Markers show as the site's yellow
// review chip on preview builds (SHOW_CONFIRM) and are left out in production.
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SHOW_CONFIRM } from '../Confirm';

const TOKEN = /\*\*(.+?)\*\*|\[(CONFIRM|TODO):\s*([^\]]*)\]|\[([^\]]+?)\]\(([^)]+)\)/g;

export function RInline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    let pre = text.slice(last, at);
    if (m[2] && !SHOW_CONFIRM) pre = pre.replace(/\s+$/, '');
    if (pre) out.push(pre);
    if (m[1] !== undefined) out.push(<b key={k++}>{m[1]}</b>);
    else if (m[2]) {
      if (SHOW_CONFIRM)
        out.push(
          <span className="confirm-chip" key={k++}>
            [{m[2]}: {m[3]}]
          </span>,
        );
    } else {
      const href = m[5] ?? '/';
      out.push(
        href.startsWith('/') ? (
          <Link key={k++} href={href} prefetch={false}>
            {m[4]}
          </Link>
        ) : (
          <a key={k++} href={href} target="_blank" rel="noopener">
            {m[4]}
          </a>
        ),
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
