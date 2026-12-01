import {World,traits} from '../site/lib/engine.js'
// Matched pairs: only age and queue position differ. One bite of shared food.
export function contest(seed,reverse=false){
 const w=new World({initial:2,regen:0},seed),[old,young]=w.a
 for(const a of w.a){a.x=3.5;a.y=3.5;a.angle=0;a.g.fill(.5);a.p=traits(a.g);a.age=1}
 old.age=80;if(reverse)w.a.reverse()
 w.food.fill(0);w.food[w.cell(3,3)]=.25
 w.step();return old.e-young.e
}
if(import.meta.main)for(const rev of [false,true]){
 const diffs=Array.from({length:2000},(_,i)=>contest(i+1,rev))
 console.log(JSON.stringify({reverse:rev,olderWins:diffs.filter(d=>d>0).length,pairs:diffs.length,meanEnergyGap:diffs.reduce((a,b)=>a+b)/diffs.length}))
}
