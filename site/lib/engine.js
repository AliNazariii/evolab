import {label} from './labels.js'
import {validate} from './validation.js'
import {capacity,climate,terrain,renew,clamp} from './environment.js'
import {defaults} from './presets.js'
export function traits(g){return {size:.65+g[0],speed:.12+.5*g[1],efficiency:.7+.6*g[2],sense:1+3*g[3],diet:g[4],optimum:g[5]-.5,threshold:10+8*g[6],lifespan:320+400*g[7]}}
export class World{
 constructor(settings={},seed=42){
  this.c=Object.fromEntries(Object.keys(defaults).map(k=>[k,settings[k]??defaults[k]]))
  for(const [k,v] of Object.entries(defaults))if(typeof this.c[k]!==typeof v)throw Error('مقدار نامعتبر برای '+label(k))
  for(const [k,min,max] of [['width',12,160],['height',10,100],['initial',0,4000],['food',0,20],['regen',0,1],['mutation',0,1]]){
   const v=this.c[k]; if(!Number.isFinite(v)||v<min||v>max||(['width','height','initial'].includes(k)&&!Number.isInteger(v)))throw Error('مقدار نامعتبر برای '+label(k))
  }
  this.seed=seed>>>0;this.rng=this.seed;this.tick=0;this.next=1;this.births=0;this.deaths=0;this.spent=0;this.input=0
  this.cap=[];this.food=[];this.a=[];this.log=[];this.history=[];this.families={};this.records=[]
  for(let y=0;y<this.c.height;y++)for(let x=0;x<this.c.width;x++){
   const k=terrain(x+.5,y+.5,this.c)?0:capacity(x,y,this.c);this.cap.push(k);this.food.push(k);this.input+=k
  }
  for(let i=0;i<this.c.initial;i++){
   let x,y;do{x=this.rand()*this.c.width;y=this.rand()*this.c.height}while(terrain(x,y,this.c))
   const a=this.agent(x,y,Array.from({length:16},()=>this.rand()),8,[]);this.a.push(a);this.input+=8
  }
  this.sample()
 }
 rand(){this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0;return this.rng/4294967296}
 agent(x,y,g,e,parents){
  const id=this.next++,root=parents[0]?.root??id
  const a={id,root,x,y,g,e,p:traits(g),parents:parents.map(v=>v.id),gen:parents.length?1+Math.max(...parents.map(v=>v.gen)):0,offspring:0,age:0,angle:this.rand()*Math.PI*2,action:'Rest',signal:[0,0]}
  this.families[root]??={born:0,alive:0};this.families[root].born++;this.families[root].alive++
  this.records.push({id,parents:a.parents,root,gen:a.gen,size:a.p.size});if(this.records.length>8192)this.records.splice(0,1024)
  return a
 }
 inherit(a,b){return a.g.map((v,i)=>{let n=b&&this.rand()<.5?b.g[i]:v;return this.rand()<this.c.mutation?clamp(n+(this.rand()-.5)*.35,0,1):n})}
 reproduce(a,b){
  const parents=b?[a,b]:[a],stake=parents.map(v=>v.e*(b?.22:.44)),total=stake.reduce((s,n)=>s+n,0)
  parents.forEach((v,i)=>{v.e-=stake[i];v.offspring++});this.spent+=total*.12;this.births++
  const child=this.agent(a.x,a.y,this.inherit(a,b),total*.88,parents);this.event('Birth',child);return child
 }
 event(type,a){this.log.push({t:this.tick,type,id:a.id,x:a.x,y:a.y});if(this.log.length>80)this.log.shift()}
 cell(x,y){return Math.floor(y)*this.c.width+Math.floor(x)}
 step(){
  this.tick++;renew(this)
  // Seeded Fisher–Yates also randomizes the insertion order of contact buckets.
  for(let i=this.a.length-1;i>0;i--){
   const j=Math.floor(this.rand()*(i+1))
   const swap=this.a[i];this.a[i]=this.a[j];this.a[j]=swap
  }
  const grid=new Map(),key=(x,y)=>Math.floor(x/4)+':'+Math.floor(y/4)
  for(const a of this.a){const k=key(a.x,a.y);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a)}
  const children=[]
  for(const a of this.a){
   if(a.e<=0)continue
   const p=a.p,near=[]
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const b of grid.get(key(a.x+i*4,a.y+j*4))??[]){
    if(a!==b&&b.e>0&&Math.hypot(a.x-b.x,a.y-b.y)<1&&(!this.c.barrier||(a.x-this.c.width/2)*(b.x-this.c.width/2)>0))near.push(b)
   }
   const sense=d=>{const x=clamp(a.x+p.sense*Math.cos(a.angle+d),0,this.c.width-.001),y=clamp(a.y+p.sense*Math.sin(a.angle+d),0,this.c.height-.001);return this.food[this.cell(x,y)]/(1+this.c.food)}
   const grad=sense(.65)-sense(-.65),density=Math.min(1,near.length/4),w=a.g.slice(8).map(n=>2*n-1)
   a.signal=[grad,density];a.angle+=Math.tanh(w[0]+3*w[1]*grad+w[2]*density+w[3]*a.e/p.threshold)+(this.rand()-.5)*.35
   const speed=p.speed*(.5+.45*Math.tanh(w[4]+w[5]*grad+w[6]*density+w[7]*a.e/p.threshold))
   const x=a.x+speed*Math.cos(a.angle),y=a.y+speed*Math.sin(a.angle)
   if(x>=0&&y>=0&&x<this.c.width&&y<this.c.height&&!terrain(x,y,this.c)){a.x=x;a.y=y}else a.angle+=Math.PI*.83
   const cell=this.cell(a.x,a.y),bite=Math.min(this.food[cell],.48*p.size)*(this.c.predation?1-p.diet*.85:1)
   a.e+=bite;this.food[cell]-=bite;a.action=bite>.05?'Graze':'Move'
   if(this.c.predation&&near.length&&this.rand()<p.diet*.16){
    const b=near[0],take=Math.min(b.e,p.size*.8);b.e-=take;a.e+=take*.64;this.spent+=take*.36;a.action='Attack';this.event('Attack',a)
   }
   const cost=Math.min(a.e,.095*p.size/p.efficiency+.12*speed*speed+.008*p.sense+.045*p.efficiency**3+.09*Math.abs(climate(a.x,this.c,this.tick)-p.optimum))
   a.e-=cost;this.spent+=cost;a.age++
   if(a.e>=p.threshold&&a.age>16){const mate=this.c.sexual?near.find(b=>b.e>=b.p.threshold&&b.age>16):null;if(!this.c.sexual||mate)children.push(this.reproduce(a,mate))}
  }
  this.a=this.a.filter(a=>{if(a.e>1e-8&&a.age<a.p.lifespan&&!(this.c.bottleneck&&this.tick===300&&this.rand()<.90))return true
   this.spent+=a.e;this.deaths++;this.families[a.root].alive--;this.event('Death',a);return false}).concat(children)
  if(this.tick%10===0)this.sample()
 }
 sample(){
  const n=this.a.length,avg=f=>this.a.reduce((s,a)=>s+f(a),0)/(n||1),means=Array.from({length:8},(_,i)=>avg(a=>a.g[i]))
  const row={tick:this.tick,population:n,births:this.births,deaths:this.deaths,food:this.food.reduce((s,v)=>s+v,0),size:avg(a=>a.p.size),speed:avg(a=>a.p.speed),efficiency:avg(a=>a.p.efficiency),diet:avg(a=>a.p.diet),diversity:avg(a=>means.reduce((s,m,i)=>s+(a.g[i]-m)**2,0)/8),extinctions:Object.values(this.families).filter(f=>!f.alive).length,spent:this.spent}
  this.history.push(row);if(this.history.length>500)this.history.shift();return row
 }
 save(){return JSON.stringify(this)}
 static restore(s){const o=JSON.parse(s);validate(o);const checked=new World({...o.c,initial:0});checked.c.initial=o.c.initial
  if(!Number.isInteger(o.c.initial)||o.c.initial<0||o.c.initial>4000)throw Error('جمعیت آغازین نامعتبر است.')
  o.c=checked.c;for(const a of o.a)a.p=traits(a.g)
  for(const k of Object.keys(checked))checked[k]=o[k];return checked}
}
