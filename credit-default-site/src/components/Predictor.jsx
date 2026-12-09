import { useMemo, useState } from 'react'
import Section from './Section'
import { stats, predictProba, FEATURES } from '../lib/forest'
import { pct, num } from '../lib/format'

const MONTHS = ['Sep', 'Aug', 'Jul', 'Jun', 'May', 'Apr']
const PAY_OPTS = [
  [-2, 'No consumption'], [-1, 'Paid in full'], [0, 'Revolving credit'],
  [1, '1 month late'], [2, '2 months late'], [3, '3 months late'], [4, '4 months late'],
  [5, '5 months late'], [6, '6 months late'], [7, '7 months late'], [8, '8+ months late'],
]
const idx = (n) => FEATURES.indexOf(n)

const FRESH = stats.presets.low
const PRESETS = {
  'Low-risk profile': stats.presets.low,
  'High-risk profile': stats.presets.high,
  'Typical client (median)': stats.presets.median,
}

// Feature groups used for the "what-if" impact breakdown
const GROUPS = [
  ['Latest repayment (Sep)', ['PAY_0']],
  ['Earlier repayment history', ['PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6']],
  ['Billing amounts', ['BILL_AMT1', 'BILL_AMT2', 'BILL_AMT3', 'BILL_AMT4', 'BILL_AMT5', 'BILL_AMT6']],
  ['Payment amounts', ['PAY_AMT1', 'PAY_AMT2', 'PAY_AMT3', 'PAY_AMT4', 'PAY_AMT5', 'PAY_AMT6']],
  ['Credit limit', ['LIMIT_BAL']],
  ['Demographics', ['SEX', 'EDUCATION', 'MARRIAGE', 'AGE']],
]

function band(p) {
  if (p >= 0.5) return ['High risk', 'hot', 'Likely to default']
  if (p >= 0.3) return ['Moderate risk', 'mid', 'Elevated, worth monitoring']
  return ['Low risk', 'ok', 'Not likely to default']
}

function Gauge({ p }) {
  const [label, tone, sub] = band(p)
  return (
    <div className={`gauge gauge--${tone}`}>
      <svg viewBox="0 0 120 70" width="100%" role="img" aria-label={`Default probability ${pct(p, 0)}`}>
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="var(--line-strong)" strokeWidth="9" strokeLinecap="round" />
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="var(--gauge)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray="157" strokeDashoffset={157 * (1 - p)} style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1), stroke .3s' }} />
      </svg>
      <div className="gauge__val"><b>{pct(p, 1)}</b><span>probability of default</span></div>
      <div className="gauge__badge"><i className="dot" /> {label}</div>
      <p className="gauge__sub">{sub}</p>
    </div>
  )
}

function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field__l">{label}{hint && <em>{hint}</em>}</span>
      {children}
    </label>
  )
}

export default function Predictor() {
  const [x, setX] = useState(PRESETS['Low-risk profile'])
  const set = (name, v) => { const n = [...x]; n[idx(name)] = v; setX(n) }
  const get = (name) => x[idx(name)]
  const numField = (name, step = 1) => (
    <input type="number" inputMode="numeric" step={step} value={get(name)}
      onChange={(e) => set(name, e.target.value === '' ? 0 : Number(e.target.value))} />
  )

  const p = useMemo(() => predictProba(x), [x])
  const impacts = useMemo(() => {
    const base = predictProba(x)
    return GROUPS.map(([label, names]) => {
      const y = [...x]
      names.forEach((n) => { y[idx(n)] = FRESH[idx(n)] })
      return { label, delta: base - predictProba(y) }
    }).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  }, [x])
  const maxAbs = Math.max(0.02, ...impacts.map((i) => Math.abs(i.delta)))

  return (
    <Section id="predict" eyebrow="Live demo" title="Score a customer" intro="This runs the trained forest right in your browser. Nothing is sent to a server. Adjust the profile and the result updates instantly." tone="alt">
      <div className="predictor">
        <form className="card form" onSubmit={(e) => { e.preventDefault(); document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}>
          <div className="presets" role="group" aria-label="Load example">
            <span>Load example:</span>
            {Object.entries(PRESETS).map(([k, v]) => (
              <button type="button" key={k} className="chip" onClick={() => setX(v)}>{k}</button>
            ))}
          </div>

          <fieldset>
            <legend>Customer</legend>
            <div className="grid-2">
              <Field label="Credit limit" hint="NT$">{numField('LIMIT_BAL', 1000)}</Field>
              <Field label="Age" hint={`${get('AGE')} yrs`}>
                <input type="range" min="21" max="79" value={get('AGE')} onChange={(e) => set('AGE', +e.target.value)} />
              </Field>
              <Field label="Sex">
                <select value={get('SEX')} onChange={(e) => set('SEX', +e.target.value)}>
                  <option value={1}>Male</option><option value={2}>Female</option>
                </select>
              </Field>
              <Field label="Education">
                <select value={get('EDUCATION')} onChange={(e) => set('EDUCATION', +e.target.value)}>
                  <option value={1}>Graduate school</option><option value={2}>University</option>
                  <option value={3}>High school</option><option value={4}>Other</option>
                </select>
              </Field>
              <Field label="Marital status">
                <select value={get('MARRIAGE')} onChange={(e) => set('MARRIAGE', +e.target.value)}>
                  <option value={1}>Married</option><option value={2}>Single</option><option value={3}>Other</option>
                </select>
              </Field>
            </div>
          </fieldset>

          <fieldset>
            <legend>Repayment status <small>(PAY_0 – PAY_6)</small></legend>
            <div className="grid-3">
              {['PAY_0', 'PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6'].map((n, i) => (
                <Field key={n} label={MONTHS[i]}>
                  <select value={get(n)} onChange={(e) => set(n, +e.target.value)}>
                    {PAY_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </Field>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Monthly bill amount <small>(NT$, Sep → Apr)</small></legend>
            <div className="grid-3">
              {MONTHS.map((m, i) => <Field key={m} label={m}>{numField(`BILL_AMT${i + 1}`, 100)}</Field>)}
            </div>
          </fieldset>

          <fieldset>
            <legend>Monthly payment made <small>(NT$, Sep → Apr)</small></legend>
            <div className="grid-3">
              {MONTHS.map((m, i) => <Field key={m} label={m}>{numField(`PAY_AMT${i + 1}`, 100)}</Field>)}
            </div>
          </fieldset>

          <button className="btn btn--primary btn--block" type="submit">Predict default risk</button>
        </form>

        <aside className="result card" id="result" aria-live="polite">
          <Gauge p={p} />
          <div className="split">
            <div><span>Default</span><b>{pct(p, 0)}</b></div>
            <div className="split__bar"><i style={{ width: `${p * 100}%` }} /></div>
            <div><span>No default</span><b>{pct(1 - p, 0)}</b></div>
          </div>

          <h4>What's driving this score?</h4>
          <p className="note note--tight">Change in risk if each group were replaced with a low-risk customer's values.</p>
          <ul className="impacts">
            {impacts.map(({ label, delta }) => (
              <li key={label}>
                <span>{label}</span>
                <div className="impacts__track">
                  <i className={delta > 0 ? 'up' : 'down'} style={{ width: `${(Math.abs(delta) / maxAbs) * 50}%`, [delta > 0 ? 'left' : 'right']: '50%' }} />
                </div>
                <b className={delta > 0.005 ? 'bad' : delta < -0.005 ? 'good' : ''}>{delta > 0 ? '+' : ''}{(delta * 100).toFixed(0)} pts</b>
              </li>
            ))}
          </ul>
          <p className="disclaimer">
            Educational demo built on a 2005 Taiwan dataset. Not a credit decision tool. The browser model is a compact 60-tree forest
            ({pct(stats.web.accuracy)} test accuracy) exported from the project's training setup.
          </p>
        </aside>
      </div>
    </Section>
  )
}
