export type LegalSlug = 'terms' | 'privacy' | 'refunds' | 'cookies' | 'paia' | 'legal-notice'

// A block is a paragraph (string), a bullet list, a highlighted notice, or a two-column table.
// Inline markup inside strings: **bold** and [[slug|link text]] (links to another legal page).
export type Block =
  | string
  | { list: string[] }
  | { note: string }
  | { table: [string, string][] }

export type Section = { heading: string; blocks: Block[] }

export type LegalDoc = {
  slug: LegalSlug
  title: string
  nav: string
  intro: string
  sections: Section[]
  /** Index of the first section that carries clause number 1 (default 0). */
  firstNumbered?: number
}
