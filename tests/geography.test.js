import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pairedWorlds} from '../scripts/geography.js'
import {regionalDiversity,summarize} from '../site/lib/geography.js'
import {exportFile,importFile,readNumber} from '../site/lib/persian.js'
const agent=(x,v)=>({x,g:Array(8).fill(v)})
test('واریانس هر نیمه و فاصلهٔ میانگین‌ها با مثال تحلیلی',()=>{
 assert.deepEqual(regionalDiversity([agent(1,0),agent(2,1),agent(5,1)],10),{leftCount:2,rightCount:1,left:.25,right:0,between:.25})
 assert.equal(regionalDiversity([agent(1,0)],10).between,null)
 assert.deepEqual(summarize([0,null,2]),{mean:1,sd:Math.sqrt(2),n:2})
})
test('شاهد و مانع جمعیت و منابع آغازین یکسان دارند',()=>{
 const {barrier,open}=pairedWorlds(3)
 assert.deepEqual(open.a,barrier.a);assert.deepEqual(open.food,barrier.food);assert.deepEqual(open.cap,barrier.cap)
 assert.equal(open.rng,barrier.rng);assert.equal(open.c.barrier,false);assert.equal(barrier.c.barrier,true)
})
test('داده‌های منتشرشده همهٔ جفت‌ها و زمان‌ها را دارند و یک بذر بازتولید می‌شود',()=>{
 const rows=JSON.parse(readFileSync('site/geography.json'))
 assert.equal(rows.length,160)
 assert.equal(new Set(rows.map(r=>[r.seed,r.t,r.condition].join('/'))).size,160)
 for(const [condition,w] of Object.entries(pairedWorlds(1))){
  for(let t=0;t<=1000;t++){
   if(t%250===0)assert.deepEqual(rows.find(r=>r.seed===1&&r.t===t&&r.condition===condition),{seed:1,t,condition,...regionalDiversity(w.a,w.c.width)})
   if(t<1000)w.step()
  }
 }
})
test('بازیابی وضعیت فارسی و قدیمی؛ پذیرش ارقام فارسی و عربی',()=>{
 const {barrier:w}=pairedWorlds(29);for(let i=0;i<80;i++)w.step()
 const state=JSON.parse(w.save()),s=exportFile(state)
 assert.doesNotMatch(s,/"[a-zA-Z]+"/)
 assert.deepEqual(importFile(s),state);assert.deepEqual(importFile(w.save()),state)
 assert.equal(readNumber('۰٫۱۲۵'),.125);assert.equal(readNumber('٢٩'),29);assert.ok(Number.isNaN(readNumber('')))
})
