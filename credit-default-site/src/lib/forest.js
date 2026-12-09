import model from '../data/model.json'

export const FEATURES = model.features

/** Average the leaf default-probabilities across all trees (same as sklearn's predict_proba). */
export function predictProba(x) {
  let sum = 0
  for (const t of model.forest) {
    let n = 0
    while (t.l[n] !== -1) n = x[t.f[n]] <= t.t[n] ? t.l[n] : t.r[n]
    sum += t.v[n]
  }
  return sum / model.forest.length
}

export const stats = model
