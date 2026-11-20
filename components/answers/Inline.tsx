// Inline markdown used in the approved answer text: **bold** and
// [anchor](/internal/path/). Rendered as React nodes, never raw HTML.
import Link from 'next/link';
import type { ReactNode } from 'react';

const TOKEN = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;

export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[1] !== undefined) {
      out.push(<b key={k++}>{m[1]}</b>);
    } else {
      const href = m[3] ?? '/';
      out.push(
        href.startsWith('/') ? (
          <Link key={k++} href={href} prefetch={false}>
            {m[2]}
          </Link>
        ) : (
          <a key={k++} href={href} rel="noopener">
            {m[2]}
          </a>
        ),
      );
    }
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
