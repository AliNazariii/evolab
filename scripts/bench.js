import {World} from '../site/lib/engine.js'
for(const initial of [100,1000,3000]){
 const w=new World({initial,width:120,height:80},19)
 for(let i=0;i<10;i++)w.step()
 const t=performance.now();for(let i=0;i<100;i++)w.step()
 console.log(initial+' founders, '+w.a.length+' endpoint, '+((performance.now()-t)/100).toFixed(2)+' ms/tick')
}
const w=new World({},77);for(let i=0;i<10000;i++)w.step()
console.log('Long run: '+w.tick+' ticks, '+w.a.length+' survivors, '+w.births+' births, '+w.deaths+' deaths, '+w.records.length+' retained pedigree records.')
