export default function Section({ id, eyebrow, title, intro, children, tone }) {
  return (
    <section id={id} className={`section ${tone ? `section--${tone}` : ''}`}>
      <div className="container">
        <div className="section__head">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
          {intro && <p className="lede">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}
