import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../site/lib/engine.js'
import {presets} from '../site/lib/presets.js'
import {terrain,renew} from '../site/lib/environment.js'
const advance=(w,n)=>{while(n-->0)w.step();return w}
const balance=w=>assert.ok(Math.abs(w.input-w.spent-w.food.reduce((s,n)=>s+n,0)-w.a.reduce((s,a)=>s+a.e,0))<1e-6)
test('all protocols replay with the same seed',()=>{for(const [,c] of presets)assert.equal(advance(new World(c,2),15).save(),advance(new World(c,2),15).save())})
test('snapshot continuation identical',()=>{const a=advance(new World(),40),b=World.restore(a.save());assert.equal(advance(a,50).save(),advance(b,50).save())})
test('clonal inheritance, offspring, parentage and reproductive loss',()=>{const w=new World({mutation:0}),p=w.a[0],before=p.e,ch=w.reproduce(p);assert.deepEqual(ch.g,p.g);assert.deepEqual(ch.parents,[p.id]);assert.equal(ch.root,p.root);assert.equal(p.offspring,1);assert.ok(Math.abs(before-p.e-ch.e-w.spent)<1e-12)})
test('recombination draws exclusively from both parents with mutation off',()=>{const w=new World({mutation:0}),[a,b]=w.a;a.g.fill(0);b.g.fill(1);const c=w.reproduce(a,b);assert.ok(c.g.includes(0)&&c.g.includes(1));assert.deepEqual(c.parents,[a.id,b.id])})
test('mutation remains bounded at both limits',()=>{const w=new World({mutation:1});for(const n of [0,1]){w.a[0].g.fill(n);for(let i=0;i<100;i++)assert.ok(w.inherit(w.a[0]).every(v=>v>=0&&v<=1))}})
test('energy ledger survives predation, culling, reproduction and death',()=>{const w=advance(new World({predation:true,bottleneck:true}),335);balance(w);assert.ok(w.births&&w.deaths);assert.equal(w.a.length,100+w.births-w.deaths)})
test('movement respects bounds and terrain',()=>{const w=new World({barrier:true});for(let i=0;i<70;i++){w.step();assert.ok(w.a.every(a=>a.x>=0&&a.x<w.c.width&&a.y>=0&&a.y<w.c.height&&!terrain(a.x,a.y,w.c)))}})
test('renewal is limited by capacity',()=>{const w=new World();w.food.fill(0);renew(w);assert.ok(w.food.some(v=>v>0));assert.ok(w.food.every((v,i)=>v<=w.cap[i]))})
test('starvation permits complete extinction',()=>{const w=advance(new World({food:0}),150);assert.equal(w.a.length,0);balance(w)})
test('extreme settings and malformed files',()=>{assert.throws(()=>new World({width:0}));assert.throws(()=>World.restore('{}'));balance(advance(new World({initial:0,regen:1}),100));const w=new World();w.log.push({type:'unknown'});assert.throws(()=>World.restore(w.save()))})
import {commonAncestor} from '../site/lib/pedigree.js'
test('shared ancestor search follows either parent, tolerates truncated pedigrees',()=>{
 const nodes=[{id:1,parents:[]},{id:2,parents:[]},{id:3,parents:[1,2]},{id:4,parents:[2]},{id:5,parents:[3]}]
 assert.equal(commonAncestor(nodes,4,5),2);assert.equal(commonAncestor(nodes.slice(2),4,5),null)
})
test('unrelated neighbors outside interaction radius cannot mate',()=>{
 const w=new World({initial:2,sexual:true});for(const [i,a] of w.a.entries()){a.x=8+10*i;a.y=8;a.age=40;a.e=30}
 w.step();assert.equal(w.births,0)
})
import {contest} from '../scripts/order.js'
test('matched contests do not grant earlier births priority',()=>{
 for(const reverse of [false,true]){
  const wins=Array.from({length:400},(_,i)=>contest(i+1,reverse)).filter(d=>d>0).length
  assert.ok(wins>160&&wins<240)
 }
})
