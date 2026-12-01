export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
export function capacity(x,y,c){
  const u=x/c.width,v=y/c.height
  return c.food*(0.14+0.86*((1+Math.sin(13*u+3*v)*Math.cos(11*v-2*u))/2)**2)
}
export function terrain(x,y,c){
  return ((x/c.width-.68)/.055)**2+((y/c.height-.35)/.09)**2<1 ||
    (c.barrier && Math.abs(x-c.width/2)<.55)
}
export function climate(x,c,t){
  return x/c.width-.5+(c.season?.4*Math.sin(t/160):0)+(c.shock && t>=300?.8:0)
}
export function renew(w){
  for(let i=0;i<w.food.length;i++){
    const gain=Math.min(w.cap[i]-w.food[i],w.cap[i]*w.c.regen*(1+.35*(w.c.season?Math.sin(w.tick/160):0)))
    w.food[i]+=gain; w.input+=gain
  }
}
