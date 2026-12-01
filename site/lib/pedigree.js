export function commonAncestor(records,left,right){
 const byId=new Map(records.map(r=>[r.id,r]))
 function distances(id){
  const found=new Map(),queue=[[id,0]]
  for(let i=0;i<queue.length;i++){
   const [key,d]=queue[i],node=byId.get(key)
   if(!node||found.has(key))continue
   found.set(key,d);for(const parent of node.parents)queue.push([parent,d+1])
  }
  return found
 }
 const a=distances(left),b=distances(right)
 return [...a.keys()].filter(k=>b.has(k)).sort((x,y)=>a.get(x)+b.get(x)-a.get(y)-b.get(y)||y-x)[0]??null
}
