import Section from './Section'
import { stats } from '../lib/forest'
import { pct, num } from '../lib/format'

const PAY_LABEL = { '-2': 'No use', '-1': 'Paid', '0': 'Revolve' }
const payLabel = (k) => PAY_LABEL[k] ?? `${k} mo`

function Bars({ data, max, height = 180, highlight }) {
  const top = max ?? Math.max(...data.map((d) => d.v))
  return (
    <div className="bars" style={{ '--h': `${height}px` }} role="img" aria-label="Bar chart of default rate">
      {data.map((d) => (
        <div className="bars__col" key={d.k} title={`${d.k}: ${pct(d.v)}${d.n ? ` (${num(d.n)} clients)` : ''}`}>
          <span className="bars__val">{Math.round(d.v * 100)}%</span>
          <div className="bars__track">
            <div className={`bars__bar ${highlight?.(d) ? 'is-hot' : ''}`} style={{ height: `${(d.v / top) * 100}%` }} />
          </div>
          <span className="bars__lab">{d.k}</span>
        </div>
      ))}
    </div>
  )
}

function Donut({ value }) {
  const r = 52, c = 2 * Math.PI * r
  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" width="150" height="150" role="img" aria-label={`${pct(value)} of clients defaulted`}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--accent)" strokeWidth="16" opacity=".28" />
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--warn)" strokeWidth="16" strokeLinecap="butt"
          strokeDasharray={`${c * value} ${c}`} transform="rotate(-90 70 70)" />
      </svg>
      <div className="donut__c"><b>{pct(value)}</b><span>defaulted</span></div>
    </div>
  )
}

export default function Insights() {
  const e = stats.eda
  const pay = e.by_pay0.map(([k, v, n]) => ({ k: payLabel(k), raw: k, v, n }))
  const age = e.by_age.map(([k, v]) => {
    const [a, b] = k.replace(/[(\]]/g, '').split(',').map((s) => +s.trim())
    return { k: `${a + 1}–${b}`, v }
  })
  const lim = e.by_limit.map(([k, v]) => {
    const [a, b] = k.replace(/[(\]]/g, '').split(',').map((s) => +s.trim())
    return { k: `${Math.round(b / 1000)}k`, v }
  })
  const worst = pay.reduce((a, b) => (b.n > 50 && b.v > a.v ? b : a))
  return (
    <Section
      id="insights"
      eyebrow="Dataset"
      title="What the data says"
      intro={`UCI's Default of Credit Card Clients dataset: ${num(e.rows)} Taiwanese cardholders, April–September 2005, with a binary label for default in the following month.`}
    >
      <div className="grid-insights">
        <article className="card card--wide">
          <header className="card__head">
            <h3>Default rate by latest repayment status</h3>
            <p>Being behind on the most recent bill is by far the strongest warning sign.</p>
          </header>
          <Bars data={pay} max={1} height={200} highlight={(d) => d.raw >= 2} />
          <p className="note">
            Clients two or more months late default most of the time. Tiny groups (e.g. 8 months late, n = {pay.find((p) => p.raw === 8)?.n}) are noisy.
          </p>
        </article>

        <article className="card card--balance">
          <header className="card__head">
            <h3>Class balance</h3>
            <p>Imbalanced: defaults are the minority class.</p>
          </header>
          <Donut value={e.default_rate} />
          <ul className="legend">
            <li><i style={{ background: 'var(--warn)' }} /> Default <b>{num(e.defaults)}</b></li>
            <li><i style={{ background: 'var(--accent)', opacity: 0.4 }} /> No default <b>{num(e.non_defaults)}</b></li>
          </ul>
        </article>

        <article className="card">
          <header className="card__head">
            <h3>By credit limit</h3>
            <p>Higher limits, fewer defaults. Sextile bins.</p>
          </header>
          <Bars data={lim} max={0.4} height={130} />
        </article>

        <article className="card">
          <header className="card__head">
            <h3>By age</h3>
            <p>Mid-career clients are the safest group.</p>
          </header>
          <Bars data={age} max={0.4} height={130} />
        </article>
      </div>
    </Section>
  )
}
