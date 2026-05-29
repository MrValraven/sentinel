/* Sample triage data + severity scale for the product-surface mockups. */

export type SevKey = 'sand' | 'ember' | 'clay' | 'oxblood'

export const SEV: Record<SevKey, { c: string; label: string }> = {
  sand: { c: 'var(--sev-sand)', label: 'Low' },
  ember: { c: 'var(--sev-ember)', label: 'Elevated' },
  clay: { c: 'var(--sev-clay)', label: 'High' },
  oxblood: { c: 'var(--sev-oxblood)', label: 'Severe' },
}

export type CaseStatus = 'pending' | 'review' | 'signed'

export interface CaseItem {
  id: string
  sev: SevKey
  snippet: string
  source: string
  time: string
  status: CaseStatus
  statusLabel: string
  conf: number
  classes: { name: string; pct: number }[]
  counter: string
}

export const CASES: CaseItem[] = [
  {
    id: 'GGI-4471',
    sev: 'oxblood',
    snippet: 'Coordinated posts urging followers to “make sure they never feel safe voting here again.”',
    source: 'X · 14 accounts',
    time: '08:42',
    status: 'pending',
    statusLabel: 'Awaiting review',
    conf: 94,
    classes: [
      { name: 'Voter intimidation', pct: 94 },
      { name: 'Coordinated behavior', pct: 88 },
      { name: 'Targeted harassment', pct: 71 },
    ],
    counter:
      'Surface verified polling-access info and the regional election-protection hotline alongside the flagged thread.',
  },
  {
    id: 'GGI-4469',
    sev: 'clay',
    snippet: 'Recycled 2019 footage reframed as a “live” incident to inflame tension before the regional vote.',
    source: 'Telegram · 1 channel',
    time: '08:30',
    status: 'review',
    statusLabel: 'In review',
    conf: 82,
    classes: [
      { name: 'Manipulated media', pct: 82 },
      { name: 'Election disinformation', pct: 77 },
      { name: 'Incitement', pct: 44 },
    ],
    counter: 'Publish a dated provenance note linking the original 2019 source; route to fact-check partner.',
  },
  {
    id: 'GGI-4462',
    sev: 'ember',
    snippet: 'Dehumanizing language toward a named minority community, framed as “just asking questions.”',
    source: 'Facebook · 3 groups',
    time: '08:11',
    status: 'review',
    statusLabel: 'In review',
    conf: 76,
    classes: [
      { name: 'Dehumanizing speech', pct: 76 },
      { name: 'Identity-based hate', pct: 69 },
      { name: 'Protected opinion', pct: 22 },
    ],
    counter:
      'Offer community-authored counter-narrative; no removal — speech is harmful but within platform policy.',
  },
  {
    id: 'GGI-4458',
    sev: 'sand',
    snippet: "Sharp criticism of a sitting minister's record on press freedom, with sourced citations.",
    source: 'Public tip · 1 report',
    time: '07:55',
    status: 'signed',
    statusLabel: 'Signed off',
    conf: 31,
    classes: [
      { name: 'Protected political speech', pct: 91 },
      { name: 'Harassment', pct: 14 },
      { name: 'Policy violation', pct: 6 },
    ],
    counter: 'No action. Logged as protected speech; rationale recorded for the public transparency ledger.',
  },
]
