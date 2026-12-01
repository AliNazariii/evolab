// Snapshots cross a file boundary. Validate every value rendered by the client.
export function validate(o){
 const num=(v,lo=0,hi=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const ints=v=>Array.isArray(v)&&v.length<=2&&v.every(n=>Number.isSafeInteger(n)&&n>0)
 const fail=()=>{throw Error('فایل وضعیت شبیه‌سازی معتبر نیست.')}
 if(!obj(o)||!obj(o.c)||!num(o.seed)||!num(o.rng)||!['tick','next','births','deaths','input','spent'].every(k=>num(o[k])))fail()
 if(!Number.isInteger(o.c.width)||!num(o.c.width,12,160)||!Number.isInteger(o.c.height)||!num(o.c.height,10,100))fail()
 for(const k of ['food','cap'])if(!Array.isArray(o[k])||o[k].length!==o.c.width*o.c.height||!o[k].every(v=>num(v)))fail()
 if(!Array.isArray(o.a)||!o.a.every(a=>obj(a)&&['id','root','age','offspring','gen','e'].every(k=>num(a[k]))&&num(a.x,0,o.c.width)&&num(a.y,0,o.c.height)&&num(a.angle,-1e15,1e15)&&ints(a.parents)&&Array.isArray(a.g)&&a.g.length===16&&a.g.every(v=>num(v,0,1))&&Array.isArray(a.signal)&&a.signal.length===2&&a.signal.every(v=>num(v,-1,1))&&['Rest','Move','Attack','Graze'].includes(a.action)))fail()
 if(!obj(o.families)||!Object.entries(o.families).every(([k,f])=>/^\d+$/.test(k)&&num(f.alive)&&num(f.born))||!o.a.every(a=>Object.hasOwn(o.families,a.root)))fail()
 if(!Array.isArray(o.records)||!o.records.every(r=>['id','root','gen','size'].every(k=>num(r[k]))&&ints(r.parents)))fail()
 if(!Array.isArray(o.log)||!o.log.every(e=>['Birth','Death','Attack'].includes(e.type)&&['t','id','x','y'].every(k=>num(e[k]))))fail()
 const keys='tick population births deaths food size speed efficiency diet diversity extinctions spent'.split(' ')
 if(!Array.isArray(o.history)||!o.history.length||!o.history.every(r=>Object.keys(r).length===keys.length&&keys.every(k=>num(r[k]))))fail()
}
