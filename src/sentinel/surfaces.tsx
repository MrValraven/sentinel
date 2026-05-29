import { useState, useEffect, useRef, Fragment } from 'react'
import type { ReactNode } from 'react'
import { whenInView } from './reveal'
import { SEV, CASES } from './data'
import type { CaseItem } from './data'

/* ---------- monogram avatar (human presence, no faces) ---------- */
function initialsOf(name: string): string {
  const parts = (name || '').replace(/[^a-zA-Z]+/g, ' ').trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (name || '').slice(0, 2).toUpperCase()
}

export function Avatar({
  name,
  initials,
  tone = 'ink',
  size = 30,
}: {
  name?: string
  initials?: string
  tone?: 'ink' | 'ox' | 'teal' | 'green'
  size?: number
}) {
  const txt = initials || initialsOf(name ?? '')
  return (
    <span
      className={'avatar t-' + tone}
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.37) }}
    >
      {txt}
    </span>
  )
}

/* ---------- animated confidence meter ---------- */
export function Meter({
  value,
  color,
  size,
  delay = 0,
}: {
  value: number
  color?: string
  size?: string
  delay?: number
}) {
  // default to filled (frozen-safe: a non-painting iframe never runs the rAF
  // that collapses it, so the bar shows its real value instead of empty).
  const [w, setW] = useState(value)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cleanup = () => {}
    const raf = requestAnimationFrame(() => {
      setW(0)
      cleanup = whenInView(
        ref.current,
        () => {
          setTimeout(() => setW(value), delay)
        },
        0.98,
      )
    })
    return () => {
      cancelAnimationFrame(raf)
      cleanup()
    }
  }, [value, delay])
  return (
    <div className={'meter' + (size === 'lg' ? ' lg' : '')} ref={ref}>
      <i style={{ width: w + '%', background: color || 'var(--oxblood)' }} />
    </div>
  )
}

/* ---------- the case-review panel ---------- */
function CaseDetail({ c }: { c: CaseItem }) {
  const [decision, setDecision] = useState<string | null>(c.status === 'signed' ? 'none' : null)
  const [rationale, setRationale] = useState(
    c.status === 'signed'
      ? 'Protected political speech with sourced citations. No platform policy breach. Logged for the record.'
      : '',
  )
  const [rev1, setRev1] = useState(c.status === 'signed')
  const [rev2, setRev2] = useState(c.status === 'signed')

  const canSign = Boolean(decision) && rationale.trim().length > 12

  return (
    <div className="case">
      <div className="case-quote">“{c.snippet}”</div>
      <div className="case-grid">
        {/* AI classification */}
        <div className="case-col">
          <div className="case-label">Model classification · uncertainty surfaced</div>
          {c.classes.map((cl, i) => (
            <div className="class-row" key={cl.name}>
              <div className="class-top">
                <span className="class-name">{cl.name}</span>
                <span className="class-pct">{cl.pct}%</span>
              </div>
              <Meter
                value={cl.pct}
                delay={i * 90}
                color={cl.pct > 70 ? 'var(--oxblood)' : cl.pct > 40 ? 'var(--sev-ember)' : 'var(--ink-3)'}
              />
            </div>
          ))}
          <div className="counter-card">
            <div className="lbl">Counter-speech alternative</div>
            <p>{c.counter}</p>
          </div>
        </div>

        {/* Reviewer decision */}
        <div className="case-col">
          <div className="case-label">Reviewer decision · rationale required</div>
          <div className="dec-btns">
            <button
              className={'dec-btn' + (decision === 'none' ? ' on' : '')}
              onClick={() => setDecision('none')}
            >
              No action
            </button>
            <button
              className={'dec-btn counter' + (decision === 'counter' ? ' on counter' : '')}
              onClick={() => setDecision('counter')}
            >
              Counter-speak
            </button>
            <button
              className={'dec-btn remove' + (decision === 'remove' ? ' on remove' : '')}
              onClick={() => setDecision('remove')}
            >
              Escalate
            </button>
          </div>
          <textarea
            className="rationale"
            value={rationale}
            onChange={(e) => setRationale(e.target.value)}
            placeholder="Document your reasoning. Every decision — including reversals — enters the public record."
          />
          <div className="signoff" style={{ margin: '12px -18px -18px', borderRadius: 0 }}>
            <div
              className="rev"
              onClick={() => canSign && setRev1(!rev1)}
              style={{ cursor: canSign ? 'pointer' : 'default' }}
            >
              <span className={'rev-check' + (rev1 ? ' done' : '')}>
                <svg viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Reviewer 1
            </div>
            <div
              className="rev"
              onClick={() => canSign && rev1 && setRev2(!rev2)}
              style={{ cursor: canSign && rev1 ? 'pointer' : 'default' }}
            >
              <span className={'rev-check' + (rev2 ? ' done' : '')}>
                <svg viewBox="0 0 12 12">
                  <path d="M2 6l3 3 5-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              Reviewer 2
            </div>
            <span className="spacer" />
            <span
              className="q-status"
              style={{
                color: rev1 && rev2 ? 'oklch(0.470 0.090 150)' : 'var(--ink-3)',
                background: rev1 && rev2 ? 'oklch(0.470 0.090 150 / 0.12)' : 'transparent',
              }}
            >
              {rev1 && rev2 ? 'Signed · logged' : 'Two sign-offs required'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------- the triage queue (hero centerpiece) ---------- */
export function TriageQueue({
  variant = 'editorial',
  compact = false,
}: {
  variant?: string
  compact?: boolean
}) {
  const [tab, setTab] = useState('all')
  const [sel, setSel] = useState('GGI-4471')
  const tabs = [
    { id: 'all', label: 'All signals' },
    { id: 'pending', label: 'Awaiting' },
    { id: 'review', label: 'In review' },
    { id: 'signed', label: 'Signed' },
  ]
  const rows = CASES.filter((c) => tab === 'all' || c.status === tab)
  const selCase = CASES.find((c) => c.id === sel)

  return (
    <div className={'surface v-' + variant}>
      <div className="surface-bar">
        <span className="surface-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="surface-title">Sentinel · Triage</span>
        <span className="spacer" />
        <span className="surface-pill">
          <span className="live" />Live · 41 in queue
        </span>
      </div>
      <div className="q-toolbar">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={'q-tab' + (tab === t.id ? ' active' : '')}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="spacer" />
        <span className="q-count">{rows.length} shown</span>
      </div>
      <div className="q-list">
        {rows.map((c) => (
          <button
            key={c.id}
            className={'q-row' + (sel === c.id ? ' selected' : '')}
            onClick={() => setSel(c.id)}
            aria-expanded={sel === c.id}
          >
            <span className="sev-dot" style={{ background: SEV[c.sev].c }} title={SEV[c.sev].label} />
            <span>
              <span className="q-snippet">{c.snippet}</span>
              <span className="q-meta">
                <span>{c.id}</span>
                <span>{c.source}</span>
                <span>{SEV[c.sev].label}</span>
              </span>
            </span>
            <span className="q-right">
              <span className="q-conf">
                <span className="q-conf-val">{c.conf}% conf</span>
                <Meter value={c.conf} color={SEV[c.sev].c} />
              </span>
              <span className={'q-status ' + c.status}>{c.statusLabel}</span>
            </span>
          </button>
        ))}
      </div>
      {!compact && selCase && <CaseDetail c={selCase} key={selCase.id} />}
    </div>
  )
}

/* ---------- audit trail ---------- */
export function AuditTrail() {
  const items: { node: string; time: string; who: string; act: ReactNode }[] = [
    {
      node: 'ox',
      time: '08:42 · UTC',
      who: 'system',
      act: (
        <span>
          <b>Signal ingested</b> — 14 accounts flagged for coordinated voter intimidation. Confidence 94%.
        </span>
      ),
    },
    {
      node: 'teal',
      time: '09:05 · UTC',
      who: 'a.okafor (Reviewer 1)',
      act: (
        <span>
          <b>First review</b> — escalation proposed. Rationale attached. Counter-speech drafted.
        </span>
      ),
    },
    {
      node: 'teal',
      time: '09:31 · UTC',
      who: 'm.lindqvist (Reviewer 2)',
      act: (
        <span>
          <b>Second sign-off</b> — concurred. Decision published to partner platform.
        </span>
      ),
    },
    {
      node: 'green',
      time: '11:18 · UTC',
      who: 'editorial board',
      act: (
        <span>
          <b>Reversal logged</b> — one of the 14 accounts cleared on appeal. Error recorded publicly.
        </span>
      ),
    },
  ]
  return (
    <div className="audit">
      {items.map((it, i) => (
        <div className="audit-item" key={i}>
          <span className={'audit-node ' + it.node} />
          <span>
            <div className="audit-time">{it.time}</div>
            <div className="audit-act">{it.act}</div>
            <div className="audit-who">{it.who}</div>
          </span>
        </div>
      ))}
    </div>
  )
}

/* ---------- actor / network mini-graph (simple shapes only) ---------- */
export function NetworkGraph() {
  const [hot, setHot] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setHot((h) => (h + 1) % 5), 1700)
    return () => clearInterval(t)
  }, [])
  const nodes = [
    { x: 150, y: 70, r: 22, hub: true },
    { x: 70, y: 40 },
    { x: 64, y: 120 },
    { x: 230, y: 38 },
    { x: 246, y: 116 },
    { x: 150, y: 150 },
  ]
  const edges = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [1, 2],
    [3, 4],
  ]
  return (
    <div className="netbox">
      <svg viewBox="0 0 300 180" className="net-svg" role="img" aria-label="Actor network">
        {edges.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke="var(--hairline-2)"
            strokeWidth="1"
          />
        ))}
        {nodes.map((n, i) => (
          <g className="net-node" key={i}>
            <circle
              cx={n.x}
              cy={n.y}
              r={n.hub ? 22 : hot === i ? 11 : 8}
              fill={n.hub ? 'var(--oxblood)' : hot === i ? 'var(--sev-ember)' : 'var(--paper-2)'}
              stroke={n.hub ? 'var(--oxblood)' : 'var(--hairline-2)'}
              strokeWidth="1.5"
            />
            {n.hub && (
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                fontSize="10"
                fontFamily="var(--mono)"
                fill="var(--paper)"
              >
                HUB
              </text>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

/* ---------- trends sparkline (evidence, not decoration) ---------- */
export function Sparkline() {
  const data = [0.22, 0.18, 0.3, 0.26, 0.34, 0.31, 0.44, 0.4, 0.52, 0.48, 0.63, 0.58, 0.74, 0.68, 0.86, 0.93]
  const W = 264,
    H = 70,
    pad = 3
  const pts = data.map((v, i) => [
    pad + (i / (data.length - 1)) * (W - 2 * pad),
    H - pad - v * (H - 2 * pad),
  ])
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  const area = line + ` L ${W - pad} ${H - pad} L ${pad} ${H - pad} Z`
  const last = pts[pts.length - 1]
  const ref = useRef<SVGSVGElement>(null)
  const [grown, setGrown] = useState(true) // frozen-safe default
  useEffect(() => {
    let cleanup = () => {}
    const raf = requestAnimationFrame(() => {
      setGrown(false)
      cleanup = whenInView(ref.current, () => setGrown(true), 0.96)
    })
    return () => {
      cancelAnimationFrame(raf)
      cleanup()
    }
  }, [])
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="spark" role="img" aria-label="Narrative volume, 16 weeks, rising">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="var(--hairline)" strokeWidth="1" />
      <path
        d={area}
        fill="var(--oxblood)"
        opacity="0.07"
        style={{
          transformOrigin: 'bottom',
          transform: grown ? 'scaleY(1)' : 'scaleY(0)',
          transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)',
        }}
      />
      <path
        d={line}
        fill="none"
        stroke="var(--oxblood)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
        style={{
          transformOrigin: 'bottom',
          transform: grown ? 'scaleY(1)' : 'scaleY(0)',
          transition: 'transform 900ms cubic-bezier(.2,.8,.2,1)',
        }}
      />
      <circle cx={last[0]} cy={last[1]} r="3.4" fill="var(--oxblood)" />
      <circle cx={last[0]} cy={last[1]} r="3.4" fill="none" stroke="var(--oxblood)" strokeWidth="1.5" opacity="0.35">
        <animate attributeName="r" values="3.4;8;3.4" dur="2.6s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.35;0;0.35" dur="2.6s" repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

/* ---------- capability mini-demos ---------- */

/* reviewer decision flow: AI → R1 → R2 → public, ticks in sequence */
export function DecisionMini() {
  const steps = [
    { k: 'ai', label: 'Signal', tone: 'ox' },
    { k: 'r1', label: 'Review 1', tone: 'ink' },
    { k: 'r2', label: 'Review 2', tone: 'ink' },
    { k: 'pub', label: 'Public', tone: 'green' },
  ]
  const ref = useRef<HTMLDivElement>(null)
  const [reached, setReached] = useState(steps.length) // frozen-safe: all on
  useEffect(() => {
    let cleanup = () => {}
    let id: ReturnType<typeof setInterval>
    const raf = requestAnimationFrame(() => {
      setReached(0)
      cleanup = whenInView(
        ref.current,
        () => {
          let i = 0
          id = setInterval(() => {
            i += 1
            setReached(i)
            if (i >= steps.length) clearInterval(id)
          }, 460)
        },
        0.96,
      )
    })
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(id)
      cleanup()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="cap-flow" ref={ref}>
      {steps.map((s, i) => (
        <Fragment key={s.k}>
          <div className={'cf-step' + (i < reached ? ' on ' + s.tone : '')}>
            <span className="cf-node">
              <svg viewBox="0 0 12 12">
                <path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="cf-label mono">{s.label}</span>
          </div>
          {i < steps.length - 1 && <span className={'cf-link' + (i < reached - 1 ? ' on' : '')} />}
        </Fragment>
      ))}
    </div>
  )
}

/* public tips intake: small inbound list */
export function TipsMini() {
  const tips = [
    { src: 'Anonymous', s: 'Triaged', t: '2m' },
    { src: 'NGO partner', s: 'In queue', t: '9m' },
  ]
  return (
    <div className="cap-tips">
      {tips.map((tp, i) => (
        <div className="ct-row" key={i}>
          <span className="ct-dot" />
          <span className="ct-src">{tp.src}</span>
          <span className="ct-spacer" />
          <span className="ct-status mono">{tp.s}</span>
          <span className="ct-time mono">{tp.t}</span>
        </div>
      ))}
      <div className="ct-foot mono">+ 28 received today · protected channel</div>
    </div>
  )
}

/* transparency reporting: segmented outcome bar */
export function OutcomeBar() {
  const segs = [
    { label: 'Counter-speech', pct: 58, c: 'var(--teal)' },
    { label: 'No action', pct: 31, c: 'var(--ink-3)' },
    { label: 'Escalated', pct: 11, c: 'var(--oxblood)' },
  ]
  const ref = useRef<HTMLDivElement>(null)
  const [grown, setGrown] = useState(true)
  useEffect(() => {
    let cleanup = () => {}
    const raf = requestAnimationFrame(() => {
      setGrown(false)
      cleanup = whenInView(ref.current, () => setGrown(true), 0.96)
    })
    return () => {
      cancelAnimationFrame(raf)
      cleanup()
    }
  }, [])
  return (
    <div className="cap-outcome" ref={ref}>
      <div className="co-bar">
        {segs.map((s) => (
          <span key={s.label} className="co-seg" style={{ width: (grown ? s.pct : 0) + '%', background: s.c }} />
        ))}
      </div>
      <div className="co-legend">
        {segs.map((s) => (
          <span className="co-key mono" key={s.label}>
            <span className="co-swatch" style={{ background: s.c }} />
            {s.label} {s.pct}%
          </span>
        ))}
      </div>
    </div>
  )
}
