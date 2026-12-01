const {chromium}=require('playwright')
const {writeFileSync}=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({viewport:{width:1360,height:960}})
 await page.addInitScript(()=>{
  window.samples=[];window.frameIntervals=[]
  let prev=0
  function measure(t){if(window.measuring&&prev)window.frameIntervals.push(t-prev);prev=t;requestAnimationFrame(measure)}
  requestAnimationFrame(measure)
  const NativeWorker=Worker
  window.Worker=class extends NativeWorker{constructor(...args){super(...args);this.addEventListener('message',({data})=>{
   const w=data.world
   if(!w||w.seed!==29||w.tick<1200||!data.running)return
   if(!window.measuring)window.measuring=true
   window.samples.push({tick:w.tick,n:w.a.length,ms:performance.now()})
  })}}
 })
 await page.goto(process.env.EVOLAB_URL||'http://127.0.0.1:8153/')
 await page.waitForFunction(()=>document.querySelector('#tick').textContent.length)
 await page.locator('#configure').click()
 for(const [k,v] of Object.entries({width:160,height:100,initial:3000,regen:.035}))await page.locator('#cfg-'+k).fill(String(v))
 await page.locator('#seed').fill('29');await page.locator('#settings button').click()
 await page.locator('#speed').selectOption('4')
 await page.waitForFunction(()=>window.samples.length>=300,null,{timeout:150000})
 const result=await page.evaluate(()=>{
  window.measuring=false
  const rows=samples.slice(0,300),ns=rows.map(r=>r.n),frames=frameIntervals.sort((a,b)=>a-b),a=rows[0],z=rows.at(-1),secs=(z.ms-a.ms)/1000
  return {firstTick:a.tick,lastTick:z.tick,seconds:secs,minPopulation:Math.min(...ns),maxPopulation:Math.max(...ns),firstPopulation:a.n,lastPopulation:z.n,ticksPerSecond:(z.tick-a.tick)/secs,uiUpdatesPerSecond:(rows.length-1)/secs,medianFrameMs:frames[Math.floor(frames.length*.5)],p95FrameMs:frames[Math.floor(frames.length*.95)],samples:rows}
 })
 result.chrome=b.version();result.platform=process.platform+' '+process.arch
 if(result.minPopulation<2500||result.maxPopulation/result.minPopulation>1.2)throw Error('جمعیت در محدودهٔ هدف پایدار نماند')
 writeFileSync('docs/browser-benchmark.json',JSON.stringify(result,null,2))
 console.log({...result,samples:result.samples.length})
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
