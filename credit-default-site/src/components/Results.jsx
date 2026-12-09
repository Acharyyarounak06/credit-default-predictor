import Section from './Section'
import { stats } from '../lib/forest'
import { pct, num } from '../lib/format'

const NAMES = {
  LIMIT_BAL: 'Credit limit', AGE: 'Age', SEX: 'Sex', EDUCATION: 'Education', MARRIAGE: 'Marital status',
  PAY_0: 'Repayment · Sep', PAY_2: 'Repayment · Aug', PAY_3: 'Repayment · Jul', PAY_4: 'Repayment · Jun', PAY_5: 'Repayment · May', PAY_6: 'Repayment · Apr',
}
const nice = (f) => NAMES[f] ?? f.replace('BILL_AMT', 'Bill amount · M').replace('PAY_AMT', 'Payment · M')

function Confusion({ cm }) {
  const [[tn, fp], [fn, tp]] = cm
  const max = Math.max(tn, fp, fn, tp)
  const cell = (v, label, good) => (
    <div className={`cm__cell ${good ? 'good' : 'bad'}`} style={{ '--a': 0.12 + 0.55 * (v / max) }}>
      <b>{num(v)}</b><span>{label}</span>
    </div>
  )
  return (
    <div className="cm" role="img" aria-label="Confusion matrix">
      <div className="cm__y">Actual</div>
      <div className="cm__grid">
        <div className="cm__h" /><div className="cm__h">Predicted: no default</div><div className="cm__h">Predicted: default</div>
        <div className="cm__h cm__h--row">No default</div>{cell(tn, 'true negatives', true)}{cell(fp, 'false alarms', false)}
        <div className="cm__h cm__h--row">Default</div>{cell(fn, 'missed defaults', false)}{cell(tp, 'caught defaults', true)}
      </div>
    </div>
  )
}

function Roc({ pts, auc }) {
  const W = 260, H = 220, P = 28
  const x = (v) => P + v * (W - P - 8), y = (v) => H - P - v * (H - P - 8)
  const d = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="roc" role="img" aria-label={`ROC curve, AUC ${auc.toFixed(2)}`}>
      {[0, .25, .5, .75, 1].map((t) => (
        <g key={t}><line x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} stroke="var(--line)" /><text x={P - 6} y={y(t) + 3} textAnchor="end">{t}</text></g>
      ))}
      <line x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} stroke="var(--muted)" strokeDasharray="4 4" />
      <path d={`${d} L${x(1)} ${y(0)} L${x(0)} ${y(0)}Z`} fill="var(--accent)" opacity=".12" />
      <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
      <text x={x(0.5)} y={H - 6} textAnchor="middle">False positive rate</text>
      <text x={x(.98)} y={y(.12)} textAnchor="end" className="roc__auc">AUC {auc.toFixed(2)}</text>
    </svg>
  )
}

export default function Results() {
  const b = stats.baseline, w = stats.web
  const metrics = [
    ['Accuracy', b.accuracy, 'Share of all test clients classified correctly'],
    ['Precision', b.precision, 'When it flags a default, how often it is right'],
    ['Recall', b.recall, 'Share of actual defaulters it catches'],
    ['F1 score', b.f1, 'Balance of precision and recall'],
  ]
  const imp = stats.importance.slice(0, 10)
  const top = imp[0][1]
  return (
    <Section id="results" eyebrow="Evaluation" title="How well does it work?" intro={`Evaluated on a held-out 20% split (${num(b.cm.flat().reduce((a, c) => a + c, 0))} clients) with random_state = 42. The headline numbers below come from the project notebook's Random Forest.`}>
      <div className="metrics">
        {metrics.map(([k, v, d]) => (
          <div className="metric" key={k}>
            <span>{k}</span>
            <b>{pct(v)}</b>
            <small>{d}</small>
          </div>
        ))}
      </div>

      <div className="grid-results">
        <article className="card">
          <header className="card__head"><h3>Confusion matrix</h3><p>Notebook model, test set.</p></header>
          <Confusion cm={b.cm} />
        </article>
        <article className="card">
          <header className="card__head"><h3>ROC curve</h3><p>Browser-sized forest, AUC {w.auc.toFixed(2)}.</p></header>
          <Roc pts={stats.roc} auc={w.auc} />
        </article>
        <article className="card">
          <header className="card__head"><h3>Feature importance</h3><p>Top 10 drivers (browser-sized forest).</p></header>
          <ul className="imp">
            {imp.map(([f, v]) => (
              <li key={f}><span>{nice(f)}</span><div><i style={{ width: `${(v / top) * 100}%` }} /></div><b>{pct(v, 1)}</b></li>
            ))}
          </ul>
        </article>
      </div>

      <div className="callout">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></svg>
        <p>
          <b>Reading the numbers honestly.</b> Accuracy is flattered by class imbalance: always predicting "no default" would score ~{pct(1 - stats.eda.default_rate, 0)}.
          The model catches roughly {pct(b.recall, 0)} of true defaulters at the default 0.5 threshold, so lowering the threshold, class weighting, or boosting are the natural next steps.
        </p>
      </div>
    </Section>
  )
}
