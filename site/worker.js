import {World} from './lib/engine.js'
let world,running=true,speed=1
function frame(){postMessage({world,running,speed})}
onmessage=({data:m})=>{try{
 switch(m.cmd){
 case 'new':world=new World(m.c,m.seed);running=true;break
 case 'restore':world=World.restore(m.state);running=false;break
 case 'pause':running=!running;break
 case 'step':running=false;world.step();break
 case 'speed':speed=m.speed;break
 case 'save':postMessage({save:world.save()});return
 }frame()
}catch(e){postMessage({error:e.message})}}
setInterval(()=>{if(world&&running){for(let i=0;i<speed;i++)world.step();frame()}},100)
