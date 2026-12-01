import {fa,readNumber,exportFile,importFile} from './lib/persian.js'
import {showGeography} from './geography-view.js'
import {label} from './lib/labels.js'
import {commonAncestor} from './lib/pedigree.js'
import {presets,defaults} from './lib/presets.js'
import {World} from './lib/engine.js'
const $=id=>document.getElementById(id),worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
const send=(cmd,props={})=>worker.postMessage({cmd,...props}),fmt=n=>Number(n).toLocaleString('fa-IR',{maximumFractionDigits:2})
const colors=['#c5e890','#f7b984','#accde7','#e3abc8']
const cluster=a=>2*Number(a.g[0]>=.5)+Number(a.g[5]>=.5)
let world,running,selected=null,follow=false,tab=location.hash==='#geography'?'جدایی جغرافیایی':'جاندار',preset=0,zoom=1,pan=[0,0],transform,archive='',upload
function download(name,data){const url=URL.createObjectURL(new Blob([data]));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function pick(fn){upload=fn;$('upload').value='';$('upload').click()}
$('upload').onchange=async e=>{try{await upload(await e.target.files[0].text())}catch(err){$('notice').textContent=(/[آ-ی]/.test(err.message)?err.message:'محتوای فایل معتبر نیست.')}}
function modal(html){$('modal').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function reset(c,seed){selected=null;follow=false;pan=[0,0];zoom=1;send('new',{c,seed});$('habitat').textContent=presets[preset][0]}
function canvas(id){
 const el=$(id),r=el.getBoundingClientRect(),d=devicePixelRatio
 if(el.width!==Math.round(r.width*d)||el.height!==Math.round(r.height*d)){el.width=Math.round(r.width*d);el.height=Math.round(r.height*d)}
 const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,r.width,r.height);return [g,r.width,r.height]
}
function draw(){
 if(!world)return
 const [g,w,h]=canvas('map'),c=world.c,s=Math.min(w/c.width,h/c.height)*zoom
 const spec=world.a.find(a=>a.id===selected)
 if(follow&&spec)pan=[(c.width/2-spec.x)*s,(c.height/2-spec.y)*s]
 const dx=(w-c.width*s)/2+pan[0],dy=(h-c.height*s)/2+pan[1];transform={s,dx,dy}
 g.translate(dx,dy);g.scale(s,s);g.fillStyle='#132a22';g.fillRect(0,0,c.width,c.height)
 for(let i=0;i<world.food.length;i++){
  const x=i%c.width,y=Math.floor(i/c.width),v=world.food[i]/(c.food||1)
  if(!world.cap[i]){g.fillStyle='#51625a';g.fillRect(x,y,1,1);continue}
  g.fillStyle='rgba(134,177,106,'+(.06+.55*v)+')';g.beginPath();g.arc(x+.23+(i*17%53)/110,y+.24+(i*13%59)/120,.06+.21*v,0,7);g.fill()
 }
 for(const a of world.a){
  g.save();g.translate(a.x,a.y);g.rotate(a.angle);const mode=$('layer').value
  g.fillStyle=mode==='Cluster'?colors[cluster(a)]:'hsl('+Math.round(230*(mode==='Diet'?a.p.diet:mode==='Age'?a.age/a.p.lifespan:Math.min(1,a.e/a.p.threshold)))+' 70% 73%)'
  const r=.19+a.p.size*.11;g.beginPath();g.ellipse(0,0,r*1.65,r,0,0,7);g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.07;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(-2*r,r,-2.8*r,-.5*r);g.stroke();g.fillStyle='#2c4030';g.beginPath();g.arc(r*.6,0,r*.27,0,7);g.fill()
  if(a.id===selected){g.strokeStyle='white';g.beginPath();g.arc(0,0,r*2.7,0,7);g.stroke()}g.restore()
 }
 for(const e of world.log.slice(-12)){const age=world.tick-e.t;if(age>3)continue;g.strokeStyle=e.type==='Death'?'#d18a78':'#c3d7ab';g.lineWidth=.045;g.beginPath();g.arc(e.x,e.y,.45+age*.12,0,7);g.stroke()}
}
function graph(){
 const [g,w,h]=canvas('chart'),key=$('metric').value,rows=world.history,values=rows.map((r,i)=>['birthRate','deathRate','energyRate'].includes(key)?(i?(r[{birthRate:'births',deathRate:'deaths',energyRate:'spent'}[key]]-rows[i-1][{birthRate:'births',deathRate:'deaths',energyRate:'spent'}[key]])/(r.tick-rows[i-1].tick||1):0):r[key]),max=Math.max(.001,...values)*1.1
 g.strokeStyle='#d5dfcf';for(const y of [10,h/2,h-2]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.beginPath();values.forEach((v,i)=>{const x=i*w/Math.max(1,values.length-1),y=h-4-v/max*(h-15);i?g.lineTo(x,y):g.moveTo(x,y)});g.strokeStyle='#477943';g.lineWidth=2;g.stroke();if(values.length===1){g.fillStyle='#477943';g.fillRect(0,h-4-values[0]/max*(h-15),5,4)}
 $('start').textContent='گام '+fmt(rows[0].tick);$('end').textContent='گام '+fmt(rows.at(-1).tick)+' · بیشینهٔ '+fmt(Math.max(...values))
}
let geoRows,geoError=false
fetch('./geography.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{geoRows=rows;if(world&&tab==='جدایی جغرافیایی')panel()}).catch(()=>{geoError=true;if(world&&tab==='جدایی جغرافیایی')panel()})
const tabs=['جاندار','تبارها','توزیع صفات','رویدادها','مقایسه','جدایی جغرافیایی']
$('tabs').innerHTML=tabs.map(t=>'<button>'+t+'</button>').join('')
$('tabs').onclick=e=>{if(e.target.tagName==='BUTTON'){tab=e.target.textContent;panel()}}
function chips(p){return '<div class="chips">'+Object.entries(p).map(([k,v])=>'<span>'+fa(label(k))+' <b>'+fa(v)+'</b></span>').join('')+'</div>'}
function panel(){
 const el=$('panel'),a=world.a.find(v=>v.id===selected)
 Array.from($('tabs').children).forEach(b=>b.classList.toggle('active',b.textContent===tab))
 if(tab==='جدایی جغرافیایی'){
  if(geoRows){if(!el.querySelector('#geo-time'))showGeography(el,geoRows)}
  else el.textContent=geoError?'دریافت داده‌های آزمایش ممکن نشد. صفحه را دوباره باز کنید.':'در حال دریافت داده‌های آزمایش…'
  return
 }
 if(tab==='جاندار'){
 el.innerHTML=a?'<h2>جاندار '+fa(a.id)+'</h2><p>'+label(a.action)+' · نسل '+fa(a.gen)+' · والدین '+(a.parents.map(fa).join('، ')||'بنیان‌گذار')+'</p>'+chips({energy:fmt(a.e),age:a.age,offspring:a.offspring,...Object.fromEntries(Object.entries(a.p).map(([k,v])=>[k,fmt(v)]))})+'<p>ورودی کنترل‌گر · اختلاف غذای دو سوی جاندار '+fmt(a.signal[0])+' · تراکم همسایه‌ها '+fmt(a.signal[1])+'</p><p>دگره‌های جسمی و وزن‌های رمزگذاری‌شدهٔ کنترل‌گر</p><code>'+a.g.map(n=>fa(n.toFixed(2))).join(' ')+'</code><p><button id="track">'+(follow?'پایان ردیابی':'ردیابی جاندار')+'</button></p>':'<h2>مشاهدهٔ یک جاندار</h2><p>روی یک جاندار در زیستگاه کلیک کنید تا صفات ارثی، ورودی‌های حسی و سابقهٔ تولیدمثل آن را ببینید.</p><button id="first">انتخاب یک جاندار زنده</button>'
 if(a)el.insertAdjacentHTML('beforeend','<small>وزن‌های حرکتی · چرخش (۱ تا ۴) و سرعت (۵ تا ۸)</small><div class="weights">'+a.g.slice(8).map((v,i)=>'<i class="'+(v<.5?'neg':'')+'" title="وزن '+fa(i+1)+': '+fmt(2*v-1)+'" style="height:'+Math.max(3,50*Math.abs(2*v-1))+'px"></i>').join('')+'</div><small>سبز: وزن مثبت · اخرایی: وزن منفی</small>')
 if($('track'))$('track').onclick=()=>{follow=!follow;draw();panel()};if($('first'))$('first').onclick=()=>{selected=world.a[0]?.id;panel();draw()}
 }else if(tab==='رویدادها'){el.innerHTML='<h2>رویدادهای اخیر</h2><p>'+world.log.slice(-16).reverse().map(e=> 'گام '+fa(e.t)+' · '+label(e.type)+' · جاندار '+e.id).join('<br>')+'</p>'}
 else if(tab==='تبارها'){
 const root=a?.root??world.records.find(v=>v.id===selected)?.root??world.a[0]?.root,record=world.records.find(v=>v.id===selected),nodes=record?[...record.parents,...world.records.filter(v=>v.parents.includes(record.id)).map(v=>v.id)]:[]
 el.innerHTML='<h2>خانواده‌های بنیان‌گذار</h2><p>خانوادهٔ ' +fa(root??'—')+' · '+fa(world.families[root]?.alive??0)+' عضو زنده دارد. برای بررسی تبار ثبت‌شده، یکی از خویشاوندان را انتخاب کنید.</p><div>'+[...new Set(nodes)].slice(0,32).map(id=>'<button data-node="'+id+'">'+fa(id)+'</button>').join(' ')+'</div><p>'+ (record?'شناسهٔ انتخاب‌شده: '+fa(record.id)+' · نسل '+fa(record.gen)+' · اندازه '+fmt(record.size):'برای شروع یک جاندار انتخاب کنید.')+'</p>'+chips(Object.fromEntries(Object.entries(world.families).sort((a,b)=>b[1].born-a[1].born).slice(0,8).map(([id,f])=>['خانوادهٔ '+id,f.alive+' زنده از '+f.born+' تولد'])))
 el.insertAdjacentHTML('beforeend','<p><button id="compareAncestor">یافتن نیای مشترک</button> <output id="ancestorResult"></output></p>')
 $('compareAncestor').onclick=()=>{
  modal('<h2>یافتن نیای مشترک</h2><form id="ancestry"><label>شناسهٔ جاندار دوم<input id="other-id" inputmode="numeric"></label><button>بررسی تبار</button><p id="ancestry-result" role="status"></p></form>')
  $('ancestry').onsubmit=e=>{e.preventDefault();const other=readNumber($('other-id').value),id=commonAncestor(world.records,selected,other);$('ancestry-result').textContent=id?'نزدیک‌ترین نیای ثبت‌شده: '+fa(id):'در سوابق موجود نیای مشترکی یافت نشد.'}
 }

 el.onclick=e=>{if(e.target.dataset.node){selected=+e.target.dataset.node;panel();draw()}}
 }else if(tab==='توزیع صفات'){
 el.innerHTML='<h2>توزیع صفات جمعیت</h2><p>فضای صفات · محور افقی: دگرهٔ اندازه، محور عمودی: دگرهٔ دمای مطلوب</p><canvas id="scatter" style="width:100%;height:100px"></canvas>'+[['اندازه',a=>a.g[0]],['سن نسبی',a=>a.age/a.p.lifespan],['گرایش غذایی',a=>a.p.diet],['خوشهٔ ژنتیکی',a=>cluster(a)/4]].map(([key,f])=>{const bins=[0,0,0,0];world.a.forEach(a=>bins[Math.min(3,Math.floor(f(a)*4))]++);return '<p>'+key+'</p>'+chips(Object.fromEntries(bins.map((n,i)=>[key==='خوشهٔ ژنتیکی'?'خوشهٔ '+i:(25*i)+'–'+(25*i+25)+'%',n]))) }).join('')
  const [ctx,width,height]=canvas('scatter');for(const a of world.a){ctx.fillStyle='#47794399';ctx.fillRect(a.g[0]*(width-3),(1-a.g[5])*(height-3),3,3)}
 }else el.innerHTML='<h2>نتیجهٔ تکرار آزمایش‌ها</h2><p>برای هر آزمایش، پنج بذر یکسان به‌کار رفت. اعداد، میانگین و انحراف معیار نمونه در گام ۱۰۰۰ هستند.</p>'+archive
}
fetch('./results.json').then(r=>r.json()).then(rows=>{archive='<table><tr><th>آزمایش</th><th>جمعیت</th><th>واریانس صفات</th><th>خانواده‌های منقرض</th></tr>'+rows.map(r=>'<tr>'+r.slice(0,4).map(n=>'<td>'+fa(n)+'</td>').join('')+'</tr>').join('')+'</table>'})
worker.onmessage=({data})=>{
 if(data.error){$('notice').textContent=data.error;return}if(data.save){download('وضعیت زیستگاه.json',exportFile(JSON.parse(data.save)));return}
 world=data.world;running=data.running
 if(!$('metric').options.length)$('metric').innerHTML=Object.keys(world.history[0]).concat(['birthRate','deathRate','energyRate']).filter(k=>k!=='tick').map(k=>'<option value="'+k+'">'+label(k)+'</option>').join('')
 $('pause').textContent=running?'توقف':'ادامه';$('tick').textContent= 'گام '+fmt(world.tick);$('status').textContent=(running?'● زنده':'Ⅱ متوقف')+' / بذر '+fmt(world.seed)
 $('metrics').innerHTML=Object.entries({Organisms:world.a.length,Births:world.births,Deaths:world.deaths,Families:Object.values(world.families).filter(f=>f.alive).length}).map(([k,v])=>'<div><b>'+fmt(v)+'</b>'+label(k)+'</div>').join('')
 draw();graph();if(!document.querySelector('#panel :focus'))panel()
}
$('pause').onclick=()=>send('pause');$('step').onclick=()=>send('step');$('speed').onchange=e=>send('speed',{speed:+e.target.value})
$('layer').onchange=draw;$('metric').onchange=graph
$('plus').onclick=()=>{zoom=Math.min(8,zoom*1.4);draw()};$('minus').onclick=()=>{zoom=Math.max(.6,zoom/1.4);draw()};$('fit').onclick=()=>{follow=false;zoom=1;pan=[0,0];draw()}
let drag
$('map').onpointerdown=e=>{drag=[e.clientX,e.clientY,...pan];e.target.setPointerCapture(e.pointerId)}
$('map').onpointermove=e=>{if(drag){follow=false;pan=[drag[2]+e.clientX-drag[0],drag[3]+e.clientY-drag[1]];draw()}}
$('map').onpointerup=e=>{if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
 const r=e.target.getBoundingClientRect(),{s,dx,dy}=transform,x=(e.clientX-r.left-dx)/s,y=(e.clientY-r.top-dy)/s
 selected=world.a.reduce((best,a)=>Math.hypot(a.x-x,a.y-y)<(best?Math.hypot(best.x-x,best.y-y):1.6)?a:best,null)?.id;tab='جاندار';panel();draw()}drag=null}
$('save').onclick=()=>send('save');$('restore').onclick=()=>pick(s=>{const state=JSON.stringify(importFile(s));World.restore(state);send('restore',{state});$('habitat').textContent='زیستگاه بازیابی‌شده'})
$('csv').onclick=()=>download('اندازه‌گیری‌های زیستگاه.csv','\uFEFF'+[Object.keys(world.history[0]).map(k=>k==='tick'?'گام':label(k)),...world.history.map(Object.values)].map(r=>r.join(',')).join('\n'))
function config(c=world.c,seed=world.seed){
 modal('<h2>تنظیم آزمایش</h2><p>شروع آزمایش جایگزین اجرای فعلی می‌شود. سرعت و رنگ در همان زیستگاه زنده تغییر می‌کنند.</p><label>نوع آزمایش<select id="protocol">'+presets.map(([n],i)=>'<option value="'+i+'" '+(i===preset?'selected':'')+'>'+n+'</option>').join('')+'</select></label><p>'+presets[preset][2]+' '+presets[preset][3]+'</p><form id="settings" novalidate><label>بذر تصادفی<input inputmode="numeric" id="seed" value="'+fa(seed)+'" required></label>'+Object.entries(defaults).map(([k,v])=>'<label>'+label(k)+'<input id="cfg-'+k+'" '+(typeof v==='boolean'?'type="checkbox" '+(c[k]?'checked':''):'inputmode="decimal" required value="'+fa(c[k])+'"')+'></label>').join('')+'<button>شروع آزمایش</button></form><p><button id="exportcfg">دریافت تنظیمات</button> <button id="importcfg">بارگذاری تنظیمات</button></p><p id="issue"></p>')
 $('protocol').onchange=e=>{preset=+e.target.value;config({...defaults,...presets[preset][1]},readNumber($('seed').value))}
 const read=()=>Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,typeof v==='boolean'?$('cfg-'+k).checked:readNumber($('cfg-'+k).value)]))
 $('settings').onsubmit=e=>{e.preventDefault();try{const c=read(),seed=readNumber($('seed').value);if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('بذر باید عدد صحیحی بین صفر و ۴۲۹۴۹۶۷۲۹۵ باشد.');new World(c,seed);reset(c,seed);$('dialog').close()}catch(err){$('issue').textContent=(/[آ-ی]/.test(err.message)?err.message:'محتوای فایل معتبر نیست.')}}
 $('exportcfg').onclick=()=>download('تنظیمات آزمایش.json',exportFile({preset,c:read(),seed:readNumber($('seed').value)}))
 $('importcfg').onclick=()=>pick(s=>{const v=importFile(s);if(!v?.c||!Number.isInteger(v.seed))throw Error('فایل تنظیمات آزمایش معتبر نیست.');new World(v.c,v.seed);preset=presets[v.preset]?Number(v.preset):0;config({...defaults,...v.c},v.seed>>>0)})
}
$('configure').onclick=()=>config()
$('guide').onclick=()=>modal('<h2>راهنمای مشاهده</h2><p>زیستگاه را متوقف و یک جاندار را انتخاب کنید. با «یک گام» تغییر انرژی و حرکت آن را دنبال کنید. برای بررسی الگوها در چند اجرای مستقل به «مقایسه» بروید.</p><h3>فرگشت را چگونه بخوانیم؟</h3><p>والدین دگره‌های خود را به فرزندان منتقل می‌کنند. جهش آن‌ها را تصادفی تغییر می‌دهد. اگر تفاوتی ارثی بر موفقیت تولیدمثل اثر بگذارد، انتخاب طبیعی می‌تواند فراوانی آن صفت را تغییر دهد. شمار فرزندان یکی از مؤلفه‌های برازندگی است.</p><p>رانش ژنتیکی تغییر فراوانی دگره‌ها بر اثر نمونه‌گیری تصادفی است. گلوگاه جمعیتی اثر آن را تقویت می‌کند. برای نسبت‌دادن تغییر به سازگاری باید چند اجرای مستقل را بررسی کرد.</p><p>سرعت بازسازی غذا بر فشار انتخاب و ظرفیت برد اثر می‌گذارد. رژیم غذایی و دمای مطلوب در تعریف جایگاه بوم‌شناختی نقش دارند. رنگ‌ها چهار گروه قراردادی بر اساس اندازه و دمای مطلوب را مشخص می‌کنند. جدایی دو جمعیت به‌تنهایی برای اثبات گونه‌زایی کافی نیست.</p><h3>مشاهده و تفسیر</h3><p>تعداد و انرژی را اندازه می‌گیریم؛ علت تغییر آن‌ها را تفسیر می‌کنیم. هزینه‌های انرژی، کنترل‌گر و حدود ژن‌ها فرض‌های مدل هستند.</p>')
window.onresize=()=>{if(world){draw();graph()}};reset(defaults,42)
