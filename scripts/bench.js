import {fa} from '../site/lib/persian.js'
import {World} from '../site/lib/engine.js'
for(const initial of [100,1000,3000]){
 const w=new World({initial,width:120,height:80},19)
 for(let i=0;i<10;i++)w.step()
 const t=performance.now();for(let i=0;i<100;i++)w.step()
 console.log(fa(initial+' بنیان‌گذار، '+w.a.length+' جاندار در پایان، '+((performance.now()-t)/100).toFixed(2)+' میلی‌ثانیه در هر گام'))
}
const w=new World({},77);for(let i=0;i<10000;i++)w.step()
console.log(fa('اجرای بلندمدت: '+w.tick+' گام، '+w.a.length+' بازمانده، '+w.births+' تولد، '+w.deaths+' مرگ، '+w.records.length+' رکورد تبار باقی‌مانده.'))
