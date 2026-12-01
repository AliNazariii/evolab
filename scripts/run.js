import {World} from '../site/lib/engine.js'
import {presets} from '../site/lib/presets.js'
import {writeFileSync} from 'node:fs'
const ticks=Number(process.argv[2]||1200),seeds=Number(process.argv[3]||8)
const rows=[],summaries=[]
for(const [name,settings] of presets){
 const values=[]
 for(let seed=1;seed<=seeds;seed++){
  const world=new World(settings,seed);for(let t=0;t<ticks;t++)world.step()
  const row=world.sample();rows.push({name,seed,...row});values.push(row)
 }
 const stats=k=>{const mean=values.reduce((s,v)=>s+v[k],0)/seeds;const sd=Math.sqrt(values.reduce((s,v)=>s+(v[k]-mean)**2,0)/Math.max(1,seeds-1));return mean.toFixed(3)+' ± '+sd.toFixed(3)}
 summaries.push('| '+[name,stats('population'),stats('diversity'),stats('extinctions'),stats('diet')].join(' | ')+' |')
}
writeFileSync('docs/results.csv',[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.join(',')).join('\n'))
writeFileSync('docs/EXPERIMENTS.md','# Replicated experiments\n\nEndpoint mean ± sample standard deviation across seeds 1–'+seeds+' at tick '+ticks+'. Identical seed numbers pair the treatments. Founder-family extinction follows the first parent. Dispersion measures between-run variation.\n\n| Treatment | Population | Trait variance | Extinct families | Diet allele |\n|---|---:|---:|---:|---:|\n'+summaries.join('\n')+'\n')
if(ticks===1000&&seeds===5)writeFileSync('site/results.json',JSON.stringify(summaries.map(line=>line.slice(1,-1).split('|').map(v=>v.trim()))))
