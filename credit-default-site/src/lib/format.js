export const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`
export const num = (v) => new Intl.NumberFormat('en-US').format(v)
export const money = (v) => `NT$${num(Math.round(v))}`
