import { stats, predictProba } from '../lib/forest'
import { pct, num } from '../lib/format'

export default function Hero() {
  const m = stats.baseline
  const items = [
    [num(stats.eda.rows), 'customer records'],
    [stats.eda.n_features, 'input features'],
    [pct(m.accuracy), 'test accuracy'],
    [m.auc.toFixed(2), 'ROC-AUC'],
  ]
  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <span className="eyebrow"><i className="dot" /> Machine learning · Credit risk</span>
          <h1>
            Know who's likely to <span className="grad">default</span> before the next bill.
          </h1>
          <p className="lede">
            A Random Forest classifier trained on {num(stats.eda.rows)} credit card clients predicts the chance of
            missing next month's payment, using six months of repayment history, billing and demographic data.
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary" href="#predict">
              Run a live prediction
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
            <a className="btn btn--ghost" href="#results">See model results</a>
          </div>
          <dl className="hero__stats">
            {items.map(([v, l]) => (
              <div key={l}><dt>{v}</dt><dd>{l}</dd></div>
            ))}
          </dl>
        </div>
        <HeroCard />
      </div>
    </section>
  )
}

// Record #1 from the UCI dataset, scored live by the shipped model
const SAMPLE = [20000, 2, 2, 1, 24, 2, 2, -1, -1, -2, -2, 3913, 3102, 689, 0, 0, 0, 0, 689, 0, 0, 0, 0]

function HeroCard() {
  const p = predictProba(SAMPLE)
  const offset = 157 * (1 - p)
  const rows = [
    ['PAY_0 · Sept repayment', '2 mo. late', 'bad'],
    ['Credit limit', 'NT$20,000', ''],
    ['Bill vs. payment', '3,913 / 0', 'bad'],
    ['Age', '24', ''],
  ]
  return (
    <div className="hero__card" aria-hidden="true">
      <div className="hc__top">
        <span className="hc__chip">Sample applicant</span>
        <span className="hc__live"><i className="dot dot--live" /> scoring</span>
      </div>
      <div className="hc__gauge">
        <svg viewBox="0 0 120 70" width="100%">
          <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="var(--line-strong)" strokeWidth="9" strokeLinecap="round" />
          <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="url(#hg)" strokeWidth="9" strokeLinecap="round" strokeDasharray="157" strokeDashoffset={offset} className="hc__arc" />
          <defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--warn)" /></linearGradient></defs>
        </svg>
        <div className="hc__val">{Math.round(p * 100)}%<small>default probability</small></div>
      </div>
      <ul className="hc__rows">
        {rows.map(([k, v, t]) => (
          <li key={k}><span>{k}</span><b className={t}>{v}</b></li>
        ))}
      </ul>
      <div className={`hc__verdict ${p < 0.5 ? 'ok' : ''}`}>{p >= 0.5 ? 'High risk · flag for review' : p >= 0.3 ? 'Moderate risk · monitor' : 'Low risk'}</div>
    </div>
  )
}
