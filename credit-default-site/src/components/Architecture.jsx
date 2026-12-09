import Section from './Section'

const flow = [
  ['User input', 'Demographics, 6 months of repayment status, bills and payments'],
  ['Preprocessing', 'Inputs standardized with the same scaler used in training'],
  ['Random Forest', 'Ensemble of decision trees votes on default'],
  ['Prediction', 'Class label + probability, with risk band'],
]
const stack = [
  ['Python', 'Core language'], ['scikit-learn', 'Modeling & metrics'], ['pandas · NumPy', 'Data wrangling'],
  ['Streamlit', 'Original app UI'], ['joblib', 'Model serialization'], ['React · Vite', 'This website'],
]
const docs = [
  ['DPR', 'Detailed Project Report: problem, workflow, evaluation'],
  ['HLD', 'High-Level Design: components and tooling'],
  ['LLD', 'Low-Level Design: modules and file structure'],
  ['Architecture', 'System design and component roles'],
  ['Wireframe', 'Input form → predict → result layout'],
]

export default function Architecture() {
  return (
    <Section id="architecture" eyebrow="System design" title="Architecture & stack" intro="A small, readable ML system: one model, one preprocessing step, one interface." tone="alt">
      <div className="flow">
        {flow.map(([t, d], i) => (
          <div className="flow__node" key={t}>
            <div className="flow__box"><b>{t}</b><span>{d}</span></div>
            {i < flow.length - 1 && <svg className="flow__arrow" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>}
          </div>
        ))}
      </div>

      <div className="grid-2 grid-2--top">
        <article className="card">
          <header className="card__head"><h3>Technology stack</h3></header>
          <ul className="tags">{stack.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        </article>
        <article className="card">
          <header className="card__head"><h3>Project documentation</h3></header>
          <ul className="docs">{docs.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>
        </article>
      </div>
    </Section>
  )
}
