import { useState, useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { whenInView } from './reveal'
import { Avatar, Meter } from './surfaces'

const WF_STEPS = [
  { n: '01', t: 'Ingest & classify', who: 'Sentinel · model', role: 'AI', note: 'AI surfaces the signal. It does not decide.' },
  { n: '02', t: 'First review', who: 'a.okafor', role: 'Reviewer 1', note: 'A human reads the evidence and writes the reason. No rationale, no decision.' },
  { n: '03', t: 'Second sign-off', who: 'm.lindqvist', role: 'Reviewer 2', note: 'A second analyst must independently concur before anything ships.' },
  { n: '04', t: 'Document & publish', who: 'GGI · public ledger', role: 'Record', note: 'The decision — and any later reversal — becomes part of the public record.' },
]

const WF_RATIONALE =
  '14 accounts posting in lockstep to suppress turnout — coordinated voter intimidation under policy 4.2. Escalate to the partner platform and publish counter-speech with verified polling-access resources.'

const WF_CLASSES = [
  { name: 'Voter intimidation', pct: 94 },
  { name: 'Coordinated behavior', pct: 88 },
  { name: 'Targeted harassment', pct: 71 },
]

const WF_LEDGER: { node: string; time: string; who: string; act: ReactNode }[] = [
  { node: 'ox', time: '08:42 · UTC', who: 'system', act: (<span><b>Signal ingested</b> — 14 accounts flagged. Confidence 94%.</span>) },
  { node: 'teal', time: '09:05 · UTC', who: 'a.okafor (Reviewer 1)', act: (<span><b>First review</b> — escalation proposed; rationale + counter-speech attached.</span>) },
  { node: 'teal', time: '09:31 · UTC', who: 'm.lindqvist (Reviewer 2)', act: (<span><b>Second sign-off</b> — concurred. Published to partner platform.</span>) },
  { node: 'green', time: '11:18 · UTC', who: 'editorial board', act: (<span><b>Reversal logged</b> — 1 of 14 accounts cleared on appeal. Error recorded publicly.</span>) },
]

function Typewriter({ text, active, speed = 22 }: { text: string; active: boolean; speed?: number }) {
  const [shown, setShown] = useState(active ? text : '')
  useEffect(() => {
    if (!active) {
      // Reset the typed text whenever the step is left; intentional sync reset.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setShown('')
      return
    }
    // frozen-safe: if rAF never fires (non-painting iframe), show full text
    let i = 0
    let timer: ReturnType<typeof setInterval>
    setShown('')
    const raf = requestAnimationFrame(() => {
      timer = setInterval(() => {
        i += 2
        setShown(text.slice(0, i))
        if (i >= text.length) clearInterval(timer)
      }, speed)
    })
    const safety = setTimeout(() => setShown(text), text.length * speed + 400)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(timer)
      clearTimeout(safety)
    }
  }, [active, text, speed])
  return (
    <span>
      {shown}
      <span className={'tw-caret' + (active && shown.length < text.length ? ' on' : '')}>▍</span>
    </span>
  )
}

function RevCheck({
  done,
  label,
  role,
  tone = 'teal',
}: {
  done: boolean
  label: string
  role: string
  tone?: 'ink' | 'ox' | 'teal' | 'green'
}) {
  return (
    <div className={'wf-rev' + (done ? ' done' : '')}>
      <Avatar name={label} tone={tone} size={32} />
      <span className="wf-rev-meta">
        <span className="wf-rev-name">{label}</span>
        <span className="wf-rev-role mono">{role}</span>
      </span>
      <span className="wf-rev-spacer" />
      <span className={'rev-check' + (done ? ' done' : '')}>
        <svg viewBox="0 0 12 12">
          <path d="M2 6l3 3 5-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  )
}

function DecisionWalkthrough() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const seenRef = useRef(false)

  // start playing only once visible (frozen-safe: no rAF -> stays on step 0, fully readable)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      whenInView(rootRef.current, () => {
        seenRef.current = true
      }, 0.85)
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      if (!seenRef.current) return
      setStep((s) => (s + 1) % WF_STEPS.length)
    }, 4600)
    return () => clearInterval(id)
  }, [playing])

  const go = (i: number) => {
    setStep(i)
    setPlaying(false)
  }
  const cur = WF_STEPS[step]

  return (
    <div className="wf surface" ref={rootRef}>
      <div className="surface-bar">
        <span className="surface-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="surface-title">Sentinel · Case GGI-4471</span>
        <span className="spacer" />
        <button className="wf-play" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? (
            <svg viewBox="0 0 12 12" width="11" height="11">
              <rect x="2" y="1.5" width="2.6" height="9" rx="0.6" />
              <rect x="7.4" y="1.5" width="2.6" height="9" rx="0.6" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" width="11" height="11">
              <path d="M3 1.5l7 4.5-7 4.5z" />
            </svg>
          )}
          {playing ? 'Auto' : 'Paused'}
        </button>
      </div>

      {/* progress */}
      <div className="wf-progress">
        {WF_STEPS.map((s, i) => (
          <button
            key={s.n}
            className={'wf-seg' + (i <= step ? ' on' : '') + (i === step ? ' active' : '')}
            onClick={() => go(i)}
            aria-label={'Step ' + s.n + ': ' + s.t}
          >
            <span className="wf-seg-fill" />
          </button>
        ))}
      </div>

      <div className="wf-body">
        {/* step rail */}
        <ol className="wf-rail">
          {WF_STEPS.map((s, i) => (
            <li key={s.n} className={'wf-rail-item' + (i === step ? ' active' : '') + (i < step ? ' past' : '')}>
              <button onClick={() => go(i)}>
                <span className="wf-rail-n mono">{s.n}</span>
                <span className="wf-rail-t">{s.t}</span>
              </button>
            </li>
          ))}
        </ol>

        {/* stage */}
        <div className="wf-stage">
          <div className="wf-quote">
            “Coordinated posts urging followers to “make sure they never feel safe voting here again.””
          </div>
          <div className="wf-meta mono">GGI-4471 · X · 14 accounts · severity: severe</div>

          <div className="wf-panel" key={step}>
            {step === 0 && (
              <div className="wf-grid2">
                <div>
                  <div className="case-label">Model classification · uncertainty surfaced</div>
                  {WF_CLASSES.map((cl, i) => (
                    <div className="class-row" key={cl.name}>
                      <div className="class-top">
                        <span className="class-name">{cl.name}</span>
                        <span className="class-pct">{cl.pct}%</span>
                      </div>
                      <Meter value={cl.pct} delay={i * 110} color={cl.pct > 70 ? 'var(--oxblood)' : 'var(--sev-ember)'} />
                    </div>
                  ))}
                </div>
                <div className="wf-side">
                  <div className="wf-flag mono">FLAGGED · NOT DECIDED</div>
                  <p className="wf-side-p">
                    The model assigns probabilities and shows what it is unsure about. It never removes, ranks, or
                    resolves anything on its own.
                  </p>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="wf-grid2">
                <div>
                  <div className="case-label">Reviewer decision · rationale required</div>
                  <div className="dec-btns" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                    <span className="dec-btn">No action</span>
                    <span className="dec-btn">Counter-speak</span>
                    <span className="dec-btn on remove">Escalate</span>
                  </div>
                  <div className="wf-rationale">
                    <Typewriter text={WF_RATIONALE} active={step === 1} />
                  </div>
                </div>
                <div className="wf-side">
                  <div className="counter-card" style={{ marginTop: 0 }}>
                    <div className="lbl">Counter-speech alternative</div>
                    <p>
                      Surface verified polling-access info and the regional election-protection hotline alongside the
                      flagged thread.
                    </p>
                  </div>
                  <RevCheck done={true} label="a.okafor" role="Reviewer 1 · signed" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="wf-grid2">
                <div>
                  <div className="case-label">Independent second review</div>
                  <p className="wf-side-p">
                    Reviewer 2 sees the evidence, the model's confidence, and Reviewer 1's rationale — then decides
                    independently. Agreement is required; it is not assumed.
                  </p>
                  <div className="wf-published mono">✓ Published to partner platform · 09:31 UTC</div>
                </div>
                <div className="wf-side">
                  <RevCheck done={true} label="a.okafor" role="Reviewer 1 · signed" />
                  <RevCheck done={true} label="m.lindqvist" role="Reviewer 2 · concurred" />
                  <div className="wf-consensus mono">Two-reviewer consensus reached</div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="case-label">Public record · append-only ledger</div>
                <div className="audit wf-audit">
                  {WF_LEDGER.map((it, i) => (
                    <div className="audit-item wf-ledger-row" key={i} style={{ animationDelay: i * 140 + 'ms' }}>
                      <span className={'audit-node ' + it.node} />
                      <span>
                        <div className="audit-time">{it.time}</div>
                        <div className="audit-act">{it.act}</div>
                        <div className="audit-who">{it.who}</div>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="wf-note mono">
            <span className="wf-note-role">{cur.role}</span> {cur.note}
          </div>
        </div>
      </div>
    </div>
  )
}

export function WalkthroughSection() {
  return (
    <section className="section wf-sec" id="walkthrough">
      <div className="shell">
        <div className="section-head reveal">
          <span className="eyebrow">Walkthrough</span>
          <h2 className="section-title">Anatomy of a decision.</h2>
          <p className="section-lead">
            Follow one real signal — coordinated voter intimidation — through the full path. Press a step to explore
            it; it advances on its own otherwise.
          </p>
        </div>
        <div className="reveal" style={{ marginTop: 'clamp(32px,4vw,52px)' }}>
          <DecisionWalkthrough />
        </div>
      </div>
    </section>
  )
}
