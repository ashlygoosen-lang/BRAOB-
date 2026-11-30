'use client'
import { Fragment, type ReactNode } from 'react'
import { company } from '@/lib/company'
import { getLegalDoc, legalNav, type Block, type LegalSlug } from '@/legal'

// Inline markup: **bold** and [[page|link text]] (navigates to another page on the site).
function inline(text: string, go: (p: string) => void): ReactNode[] {
  return text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g).map((part, i) => {
    const link = /^\[\[([a-z-]+)\|([^\]]+)\]\]$/.exec(part)
    if (link)
      return (
        <a
          key={i}
          href={`/${link[1]}`}
          onClick={(e) => {
            e.preventDefault()
            go(link[1])
          }}
        >
          {link[2]}
        </a>
      )
    const bold = /^\*\*([^*]+)\*\*$/.exec(part)
    if (bold) return <strong key={i}>{bold[1]}</strong>
    return <Fragment key={i}>{part}</Fragment>
  })
}

function renderBlock(b: Block, i: number, go: (p: string) => void) {
  if (typeof b === 'string') return <p key={i}>{inline(b, go)}</p>
  if ('list' in b)
    return (
      <ul key={i}>
        {b.list.map((li, j) => (
          <li key={j}>{inline(li, go)}</li>
        ))}
      </ul>
    )
  if ('note' in b)
    return (
      <p key={i} className="legal-note" role="note">
        {inline(b.note, go)}
      </p>
    )
  return (
    <div key={i} className="legal-table-wrap">
      <table className="legal-table">
        <tbody>
          {b.table.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{inline(v, go)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const idFor = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function LegalDocument({ slug, go }: { slug: LegalSlug; go: (p: string) => void }) {
  const doc = getLegalDoc(slug)
  const first = doc.firstNumbered ?? 0
  const label = (i: number) => (i >= first ? `${i - first + 1}. ` : '')
  return (
    <section className="section legal-doc">
      <div className="eyebrow">{company.name}</div>
      <h1>{doc.title}</h1>
      <p className="legal-updated">Last updated: {company.lastUpdated}</p>
      <nav className="legal-switch" aria-label="Legal documents">
        {legalNav().map((n) => (
          <a
            key={n.slug}
            href={`/${n.slug}`}
            aria-current={n.slug === slug ? 'page' : undefined}
            className={n.slug === slug ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              go(n.slug)
            }}
          >
            {n.label}
          </a>
        ))}
      </nav>
      <p className="legal-intro">{inline(doc.intro, go)}</p>
      <div className="legal-actions">
        <button type="button" onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </div>
      <details className="legal-toc" open>
        <summary>Contents</summary>
        <ol>
          {doc.sections.map((s, i) => (
            <li key={s.heading}>
              <a href={`#${idFor(s.heading)}`}>
                {label(i)}
                {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </details>
      {doc.sections.map((s, i) => (
        <section key={s.heading} id={idFor(s.heading)} className="legal-section">
          <h2>
            {label(i)}
            {s.heading}
          </h2>
          {s.blocks.map((b, j) => renderBlock(b, j, go))}
        </section>
      ))}
    </section>
  )
}
