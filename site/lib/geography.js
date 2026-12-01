// Eight normalized physical loci, with equal weight for each locus.
export function regionalDiversity(agents,width){
 const sides=[[],[]]
 for(const a of agents)sides[Number(a.x>=width/2)].push(a.g)
 const regions=sides.map(genes=>{
  if(!genes.length)return {n:0,means:null,variance:null}
  const means=Array.from({length:8},(_,i)=>genes.reduce((s,g)=>s+g[i],0)/genes.length)
  const variance=genes.reduce((s,g)=>s+means.reduce((v,m,i)=>v+(g[i]-m)**2,0),0)/(8*genes.length)
  return {n:genes.length,means,variance}
 })
 const [l,r]=regions
 return {leftCount:l.n,rightCount:r.n,left:l.variance,right:r.variance,
  between:l.n&&r.n?l.means.reduce((s,m,i)=>s+(m-r.means[i])**2,0)/8:null}
}
export function summarize(values){
 const valid=values.filter(Number.isFinite)
 if(!valid.length)return {n:0,mean:null,sd:null}
 const mean=valid.reduce((s,v)=>s+v,0)/valid.length
 return {n:valid.length,mean,sd:valid.length>1?Math.sqrt(valid.reduce((s,v)=>s+(v-mean)**2,0)/(valid.length-1)):null}
}
