import fs from 'fs'
const m = JSON.parse(fs.readFileSync('src/data/model.json'))
const ref = JSON.parse(fs.readFileSync('src/data/ref.json'))
const pred = (x) => m.forest.reduce((s,t)=>{let n=0;while(t.l[n]!==-1)n=x[t.f[n]]<=t.t[n]?t.l[n]:t.r[n];return s+t.v[n]},0)/m.forest.length
let max=0; ref.X.forEach((x,i)=>{max=Math.max(max,Math.abs(pred(x)-ref.p[i]))})
console.log('max abs diff vs sklearn:', max)
