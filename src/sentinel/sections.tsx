import { useState, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  TriageQueue,
  Meter,
  NetworkGraph,
  Sparkline,
  DecisionMini,
  TipsMini,
  OutcomeBar,
  AuditTrail,
} from './surfaces'

/* simple line glyphs — geometric only */
type GlyphKind = 'signal' | 'network' | 'review' | 'trends' | 'tips' | 'transparency'
function Glyph({ kind }: { kind: GlyphKind }) {
  const s = {
    width: 26,
    height: 26,
    fill: 'none',
    stroke: 'var(--oxblood)',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  const paths: Record<GlyphKind, ReactNode> = {
    signal: (
      <>
        <circle cx="13" cy="13" r="2.4" />
        <path d="M7 13a6 6 0 0 1 12 0M3.5 13a9.5 9.5 0 0 1 19 0" />
      </>
    ),
    network: (
      <>
        <circle cx="13" cy="6" r="2.6" />
        <circle cx="6" cy="19" r="2.6" />
        <circle cx="20" cy="19" r="2.6" />
        <path d="M12 8.4 7 16.6M14 8.4 19 16.6M8.6 19h8.8" />
      </>
    ),
    review: (
      <>
        <path d="M5 4.5h11l4 4V21.5H5z" />
        <path d="M16 4.5v4h4" />
        <path d="M8.5 13l2 2 4-4.5" />
      </>
    ),
    trends: (
      <>
        <path d="M4 19V5M4 19h16" />
        <path d="M7 15l3.5-4 3 2.5L20 7" />
      </>
    ),
    tips: (
      <>
        <path d="M13 4.5 4.5 9v5c0 4.4 3.6 6.8 8.5 8 4.9-1.2 8.5-3.6 8.5-8V9z" />
        <path d="M13 10.5v3.5M13 16.5v.01" />
      </>
    ),
    transparency: (
      <>
        <circle cx="13" cy="13" r="3" />
        <path d="M2.5 13S6 6.5 13 6.5 23.5 13 23.5 13 20 19.5 13 19.5 2.5 13 2.5 13z" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 26 26" style={s} aria-hidden="true">
      {paths[kind]}
    </svg>
  )
}

/* ---------- NAV ---------- */
const NAV_LINKS: [string, string][] = [
  ['Product', '#product'],
  ['Safeguards', '#safeguards'],
  ['Method', '#method'],
  ['Transparency', '#transparency'],
]

export function Nav({ onRequest }: { onRequest: () => void }) {
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('')
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    const f = () => {
      setSolid(window.scrollY > 24)
      // scrollspy: the section with the greatest top still above the 40% mark
      const mark = window.innerHeight * 0.4
      let cur = '',
        best = -Infinity
      NAV_LINKS.forEach(([, h]) => {
        const el = document.querySelector(h)
        if (!el) return
        const top = el.getBoundingClientRect().top
        if (top <= mark && top > best) {
          best = top
          cur = h
        }
      })
      setActive(cur)
    }
    window.addEventListener('scroll', f, { passive: true })
    f()
    return () => window.removeEventListener('scroll', f)
  }, [])
  // lock body scroll + close on Escape while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', esc)
    }
  }, [menu])
  return (
    <header className={'nav' + (solid || menu ? ' solid' : '') + (menu ? ' menu-open' : '')}>
      <div className="shell nav-inner">
        <a className="brand" href="#top" onClick={() => setMenu(false)}>
          <span className="brand-mark">G</span>
          <span className="brand-word">Sentinel</span>
          <span className="brand-by">by GGI</span>
        </a>
        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map(([l, h]) => (
            <a key={h} href={h} className={active === h ? 'active' : ''} aria-current={active === h ? 'true' : undefined}>
              {l}
            </a>
          ))}
        </nav>
        <button className="btn btn-ghost btn-sm nav-cta" onClick={onRequest}>
          Request access
        </button>
        <button
          className={'nav-burger' + (menu ? ' open' : '')}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          aria-controls="mobile-menu"
          onClick={() => setMenu((m) => !m)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
      <div className={'nav-mobile' + (menu ? ' open' : '')} id="mobile-menu" hidden={!menu}>
        <nav aria-label="Primary mobile">
          {NAV_LINKS.map(([l, h]) => (
            <a key={h} href={h} className={active === h ? 'active' : ''} onClick={() => setMenu(false)}>
              {l}
              <span className="nav-mobile-arrow">→</span>
            </a>
          ))}
        </nav>
        <button className="btn btn-primary nav-mobile-cta" onClick={() => { setMenu(false); onRequest() }}>
          Request access <span className="btn-arrow">→</span>
        </button>
      </div>
      <button className={'nav-scrim' + (menu ? ' on' : '')} aria-hidden="true" tabIndex={-1} onClick={() => setMenu(false)} />
    </header>
  )
}

/* ---------- HERO ---------- */
export function Hero({ variant, onRequest }: { variant: string; onRequest: () => void }) {
  return (
    <section className="hero shell" id="top">
      <div className="hero-copy reveal">
        <span className="eyebrow">GGI · Observatory</span>
        <h1 className="hero-title">
          Watching the words
          <br />
          that shape democracy.
        </h1>
        <p className="hero-sub">
          Sentinel is the analyst workbench civic researchers use to detect, review, and document hate speech and
          coordinated manipulation — where AI surfaces the signal and a human always makes the call.
        </p>
        <div className="hero-cta">
          <button className="btn btn-primary" onClick={onRequest}>
            Request a briefing <span className="btn-arrow">→</span>
          </button>
          <a className="btn btn-ghost" href="Methodology.html">
            Read the methodology
          </a>
        </div>
        <div className="hero-trust">
          <span className="mono">Two-reviewer sign-off</span>
          <span className="dotsep" />
          <span className="mono">Mandatory rationale</span>
          <span className="dotsep" />
          <span className="mono">Public record</span>
        </div>
      </div>
      <div className="hero-surface reveal">
        <TriageQueue variant={variant} />
        <p className="hero-caption mono">Live triage queue — click any signal to open the case-review surface.</p>
      </div>
    </section>
  )
}

/* ---------- PROBLEM ---------- */
export function Problem() {
  return (
    <section className="section problem-sec">
      <div className="shell">
        <div className="problem-grid reveal">
          <span className="eyebrow">The premise</span>
          <h2 className="problem-text">
            Silent moderation fails because it leaves no record, answers to no one, and teaches the public nothing.
            Deleting a post does not defeat the idea behind it.
            <span className="problem-dim">
              {' '}
              Durable, accountable institutions — not invisible takedowns — are how open societies hold the line.
            </span>
          </h2>
        </div>
      </div>
    </section>
  )
}

/* ---------- HOW IT WORKS ---------- */
export function HowItWorks() {
  const steps = [
    { n: '01', t: 'Ingest & classify', d: 'Signals flow in from platforms, partner feeds, and public tips. Models classify each one and attach a confidence score — never a verdict.' },
    { n: '02', t: 'Human review with rationale', d: "An analyst reviews the evidence, weighs the model's uncertainty, and records a written rationale. No decision ships without one." },
    { n: '03', t: 'Document & publish', d: 'Two reviewers sign off. The decision — and any later reversal — enters a public, append-only record anyone can audit.' },
  ]
  return (
    <section className="section" id="method">
      <div className="shell">
        <div className="section-head reveal">
          <span className="eyebrow">Method</span>
          <h2 className="section-title">How a signal becomes a decision.</h2>
          <p className="section-lead">
            A deliberately slow path. Each step adds a human, a reason, and a trace — the opposite of one-click
            moderation.
          </p>
        </div>
        <div className="steps">
          {steps.map((s, i) => (
            <div className="step reveal" key={s.n} style={{ transitionDelay: i * 90 + 'ms' }}>
              <div className="step-n mono">{s.n}</div>
              <h3 className="step-t">{s.t}</h3>
              <p className="step-d">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- CAPABILITIES ---------- */
export function Capabilities() {
  const cards: { g: GlyphKind; t: string; d: string; demo: string }[] = [
    { g: 'signal', t: 'AI signal detection', d: 'Classifiers flag hate speech, incitement, and manipulated media — each with a confidence score and the uncertainty made visible.', demo: 'meter' },
    { g: 'network', t: 'Network & actor analysis', d: 'Map coordinated accounts and the hubs driving a campaign before it spreads.', demo: 'net' },
    { g: 'review', t: 'Reviewer decision flow', d: 'A structured path from evidence to documented decision, with rationale required at every step.', demo: 'flow' },
    { g: 'trends', t: 'Trends observatory', d: 'Track narratives, severity, and volume over time across regions and platforms.', demo: 'spark' },
    { g: 'tips', t: 'Public tips intake', d: 'A protected channel for the public to report what platforms miss — triaged into the same queue.', demo: 'tips' },
    { g: 'transparency', t: 'Transparency reporting', d: 'Every decision and reversal compiles into a public report partners and funders can audit.', demo: 'outcome' },
  ]
  return (
    <section className="section cap-sec" id="product">
      <div className="shell">
        <div className="section-head reveal">
          <span className="eyebrow">Capabilities</span>
          <h2 className="section-title">An analyst's workbench, not a black box.</h2>
          <p className="section-lead">
            Six surfaces, one principle: every output is evidence a human can inspect, question, and overrule.
          </p>
        </div>
        <div className="cap-grid">
          {cards.map((c, i) => (
            <article
              className={'cap-card reveal' + (c.demo ? ' has-demo' : '')}
              key={c.t}
              style={{ transitionDelay: (i % 3) * 80 + 'ms' }}
            >
              <Glyph kind={c.g} />
              <h3 className="cap-t">{c.t}</h3>
              <p className="cap-d">{c.d}</p>
              {c.demo === 'meter' && (
                <div className="cap-demo">
                  <div className="cap-demo-row">
                    <span className="mono">Incitement</span>
                    <span className="mono">91%</span>
                  </div>
                  <Meter value={91} color="var(--oxblood)" />
                  <div className="cap-demo-row" style={{ marginTop: 10 }}>
                    <span className="mono">Protected speech</span>
                    <span className="mono">18%</span>
                  </div>
                  <Meter value={18} color="var(--ink-3)" delay={120} />
                </div>
              )}
              {c.demo === 'net' && (
                <div className="cap-demo nopad">
                  <NetworkGraph />
                </div>
              )}
              {c.demo === 'spark' && (
                <div className="cap-demo">
                  <div className="cap-demo-row">
                    <span className="mono">Narrative volume · 16 wk</span>
                    <span className="mono" style={{ color: 'var(--oxblood)' }}>
                      ▲ 4.1×
                    </span>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Sparkline />
                  </div>
                </div>
              )}
              {c.demo === 'flow' && (
                <div className="cap-demo">
                  <DecisionMini />
                </div>
              )}
              {c.demo === 'tips' && (
                <div className="cap-demo">
                  <TipsMini />
                </div>
              )}
              {c.demo === 'outcome' && (
                <div className="cap-demo">
                  <div className="cap-demo-row">
                    <span className="mono">Outcomes · last 90 days</span>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <OutcomeBar />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- SAFEGUARDS (the differentiator) ---------- */
export function Safeguards() {
  const items = [
    { k: '01', t: 'Two-reviewer requirement', d: 'No decision is final until a second analyst independently signs off. Consensus is structural, not optional.' },
    { k: '02', t: 'Model confidence & uncertainty', d: 'Every classification ships with its score and its doubt. Reviewers see what the model is unsure about, not just what it claims.' },
    { k: '03', t: 'Counter-speech over removal', d: 'The default response to harmful speech is more speech — a documented counter-narrative — not silent deletion.' },
    { k: '04', t: 'Full audit trail', d: 'Who decided what, when, and why. An append-only ledger that includes the reversals and the mistakes.' },
    { k: '05', t: 'Protected-speech checks', d: 'Political dissent, satire, and journalism are tested against an explicit protected-speech standard before any action.' },
  ]
  return (
    <section className="section safe-sec" id="safeguards">
      <div className="shell">
        <div className="safe-layout">
          <div className="safe-head reveal">
            <span className="eyebrow">Safeguards</span>
            <h2 className="section-title">Accountability is the feature.</h2>
            <p className="section-lead">
              The hard part of this work is not detection — it is restraint. These five constraints are designed in,
              not bolted on, and they are why an institution can stand behind every call Sentinel helps it make.
            </p>
            <div className="safe-quote-mini mono">AI surfaces the signal. A human makes the call.</div>
          </div>
          <ol className="safe-list">
            {items.map((it, i) => (
              <li className="safe-item reveal" key={it.k} style={{ transitionDelay: i * 70 + 'ms' }}>
                <span className="safe-k mono">{it.k}</span>
                <div>
                  <h3 className="safe-t">{it.t}</h3>
                  <p className="safe-d">{it.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------- TRANSPARENCY STRIP (dark panel) ---------- */
export function Transparency() {
  return (
    <section className="transp" id="transparency">
      <div className="shell">
        <div className="transp-grid">
          <div className="transp-quote reveal">
            <span className="transp-mark" aria-hidden="true">
              “
            </span>
            <blockquote>We do not believe the right answer to anti-democratic speech is silent moderation.</blockquote>
            <div className="transp-byline">
              <span className="transp-portrait">
                <span className="portrait-ph">Portrait</span>
              </span>
              <span className="transp-byline-meta">
                <cite className="transp-cite">Dr. Naomi Adeyemi</cite>
                <span className="transp-role mono">Chair · GGI Editorial Board</span>
              </span>
            </div>
          </div>
          <div className="transp-audit reveal">
            <div className="transp-audit-head mono">Public record · case GGI-4471</div>
            <AuditTrail />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- WHO IT'S FOR ---------- */
export function WhoFor() {
  const groups = [
    { t: 'Watchdog NGOs', d: 'Program teams documenting hate speech and disinformation with an evidentiary standard that holds up.' },
    { t: 'Researchers', d: 'Analysts who need traceable methodology and exportable, citable records — not a closed dashboard.' },
    { t: 'Partner platforms', d: 'Trust & safety teams routing edge cases to an accountable human queue with a public outcome.' },
    { t: 'Civic-tech funders', d: 'Funders who want to see governance, reversals, and impact — measured, not asserted.' },
  ]
  return (
    <section className="section who-sec">
      <div className="shell">
        <div className="section-head reveal">
          <span className="eyebrow">Who it's for</span>
          <h2 className="section-title">Built for the people who answer for the call.</h2>
        </div>
        <div className="who-grid">
          {groups.map((g, i) => (
            <div className="who-card reveal" key={g.t} style={{ transitionDelay: (i % 4) * 70 + 'ms' }}>
              <h3 className="who-t">{g.t}</h3>
              <p className="who-d">{g.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- CTA BAND ---------- */
export function CTABand({ onRequest }: { onRequest: () => void }) {
  return (
    <section className="cta-band">
      <div className="shell cta-inner reveal">
        <div>
          <span className="eyebrow" style={{ color: 'oklch(0.985 0.005 85 / 0.55)' }}>
            Request access
          </span>
          <h2 className="cta-title">Partner with GGI on the public record.</h2>
          <p className="cta-sub">
            Request a briefing for your team, or talk to us about becoming a partner platform or funder.
          </p>
        </div>
        <div className="cta-actions">
          <button className="btn btn-primary" onClick={onRequest}>
            Request a briefing <span className="btn-arrow">→</span>
          </button>
          <a className="btn cta-ghost" href="mailto:sentinel@ggi.org">
            Email the team
          </a>
        </div>
      </div>
    </section>
  )
}

/* ---------- FOOTER ---------- */
export function Footer() {
  const cols: { h: string; links: [string, string][] }[] = [
    {
      h: 'Product',
      links: [
        ['Triage queue', '#product'],
        ['Case review', '#walkthrough'],
        ['Trends observatory', '#product'],
        ['Public tips', '#product'],
        ['Transparency reports', '#transparency'],
      ],
    },
    {
      h: 'Method',
      links: [
        ['Methodology repo', 'Methodology.html'],
        ['Model cards', 'Methodology.html#confidence'],
        ['Protected-speech standard', 'Methodology.html#protected'],
        ['Audit ledger', 'Methodology.html#ledger'],
        ['Changelog', 'Methodology.html#document'],
      ],
    },
    {
      h: 'Institute',
      links: [
        ['About GGI', '#'],
        ['Governance', 'Methodology.html#governance'],
        ['Funding firewall', 'Methodology.html#governance'],
        ['Contact', 'mailto:sentinel@ggi.org'],
        ['Press', '#'],
      ],
    },
  ]
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#top">
              <span className="brand-mark">G</span>
              <span className="brand-word">Sentinel</span>
            </a>
            <p className="footer-note">
              Sentinel is a project of the Gender for Geopolitics Institute (GGI), an independent civic-research
              institute.
            </p>
            <p className="footer-firewall mono">
              Governance & funding firewall — editorial decisions are insulated from funders. No funder reviews or
              approves casework.
            </p>
          </div>
          {cols.map((c) => (
            <div className="footer-col" key={c.h}>
              <div className="footer-h mono">{c.h}</div>
              <ul>
                {c.links.map(([l, h]) => (
                  <li key={l}>
                    <a href={h}>{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-base">
          <span className="mono">© 2026 Gender for Geopolitics Institute</span>
          <span className="mono">Watching the words that shape democracy.</span>
        </div>
      </div>
    </footer>
  )
}

/* ---------- REQUEST FORM (inline modal) ---------- */
export function RequestModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', org: '', email: '', role: 'NGO program lead' })
  const firstRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (open) {
      // Reset the form to its "not yet sent" state each time the modal opens.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSent(false)
      setTimeout(() => firstRef.current && firstRef.current.focus(), 60)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])
  if (!open) return null
  const valid = form.name.trim() && form.org.trim() && /\S+@\S+\.\S+/.test(form.email)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value })
  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="reqh">
        <button className="modal-x" onClick={onClose} aria-label="Close">
          ×
        </button>
        {!sent ? (
          <>
            <span className="eyebrow">GGI · Request access</span>
            <h2 className="modal-title" id="reqh">
              Request a briefing.
            </h2>
            <p className="modal-lead">
              Tell us who you are. A member of the GGI team will follow up within two working days.
            </p>
            <form
              className="req-form"
              onSubmit={(e) => {
                e.preventDefault()
                if (valid) setSent(true)
              }}
            >
              <label className="field">
                <span className="field-l mono">Full name</span>
                <input ref={firstRef} value={form.name} onChange={set('name')} placeholder="Your name" />
              </label>
              <label className="field">
                <span className="field-l mono">Organization</span>
                <input value={form.org} onChange={set('org')} placeholder="NGO, platform, or institution" />
              </label>
              <label className="field">
                <span className="field-l mono">Work email</span>
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@organization.org" />
              </label>
              <label className="field">
                <span className="field-l mono">You are a…</span>
                <select value={form.role} onChange={set('role')}>
                  <option>NGO program lead</option>
                  <option>Researcher</option>
                  <option>Partner platform · trust & safety</option>
                  <option>Civic-tech funder</option>
                  <option>Other</option>
                </select>
              </label>
              <button className="btn btn-primary req-submit" type="submit" disabled={!valid}>
                Request briefing <span className="btn-arrow">→</span>
              </button>
              <p className="req-fine mono">We use this only to schedule your briefing. No marketing, ever.</p>
            </form>
          </>
        ) : (
          <div className="req-done">
            <div className="req-check">
              <svg viewBox="0 0 24 24" width="28" height="28">
                <path d="M4 12l5 5L20 6" fill="none" stroke="var(--paper)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="modal-title">Request received.</h2>
            <p className="modal-lead">
              Thank you, {form.name.split(' ')[0]}. The GGI team will reach you at <b>{form.email}</b> within two
              working days.
            </p>
            <button className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
