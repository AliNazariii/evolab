import {writeFileSync} from 'node:fs'
import {World} from '../site/lib/engine.js'
import {regionalDiversity} from '../site/lib/geography.js'
export function pairedWorlds(seed){
 const barrier=new World({barrier:true},seed)
 const open=World.restore(barrier.save())
 // Keep the dry strip in both treatments. Only permeability changes.
 open.c.barrier=false
 return {barrier,open}
}
if(import.meta.main){
 const rows=[]
 for(let seed=1;seed<=16;seed++){
  const worlds=pairedWorlds(seed)
  for(const [condition,w] of Object.entries(worlds)){
   for(let t=0;t<=1000;t++){
    if(t%250===0)rows.push({seed,t,condition,...regionalDiversity(w.a,w.c.width)})
    if(t<1000)w.step()
   }
  }
 }
 writeFileSync('site/geography.json',JSON.stringify(rows))
 const csv=rows.map(r=>[r.seed,r.t,r.condition==='open'?'بدون مانع':'با مانع',r.leftCount,r.rightCount,r.left,r.right,r.between])
 writeFileSync('site/geography.csv','\uFEFFبذر,گام,شرایط,جمعیت چپ,جمعیت راست,تنوع چپ,تنوع راست,تفاوت دو نیمه\n'+csv.map(r=>r.join(',')).join('\n'))
}
