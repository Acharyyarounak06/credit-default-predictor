import Section from './Section'

const steps = [
  ['01', 'Collect', 'UCI Default of Credit Card Clients CSV: 30,000 rows, 23 predictors plus the target.', 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5'],
  ['02', 'Explore & clean', 'Null checks, correlation heatmap, drop the ID column, separate features from label.', 'M3 3v18h18M7 15l4-4 3 3 6-7'],
  ['03', 'Scale', 'StandardScaler fitted on features so inputs share a common range.', 'M4 20h16M7 20V10M12 20V4M17 20v-7'],
  ['04', 'Train', 'Random Forest on an 80/20 train/test split (random_state = 42).', 'M12 3v6M12 9l-6 5M12 9l6 5M6 14v4M18 14v4M6 18h.01M18 18h.01'],
  ['05', 'Evaluate', 'Accuracy, confusion matrix, precision / recall / F1 and ROC-AUC on held-out data.', 'M9 12l2 2 4-4M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'],
  ['06', 'Serve', 'Interactive form returns a prediction and probability for any customer profile.', 'M5 12h14M13 6l6 6-6 6'],
]

export default function Pipeline() {
  return (
    <Section id="pipeline" eyebrow="Workflow" title="From raw CSV to risk score" intro="The same end-to-end flow documented in the project's DPR, HLD and LLD, in six stages." tone="alt">
      <ol className="steps">
        {steps.map(([n, t, d, icon]) => (
          <li className="step" key={n}>
            <div className="step__top">
              <span className="step__n">{n}</span>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
            </div>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
