import {summarize} from './lib/geography.js'
import {fa} from './lib/persian.js'
const metrics=[['left','تنوع در نیمهٔ چپ'],['right','تنوع در نیمهٔ راست'],['between','تفاوت بین دو نیمه']]
const f=v=>v===null?'ناموجود':fa(v.toFixed(4))
export function showGeography(el,rows,step=1000){
 const current=rows.filter(r=>r.t===step)
 const groups=['open','barrier'].map(k=>current.filter(r=>r.condition===k))
 const stats=metrics.map(([key,title])=>{
  const [control,barrier]=groups.map(group=>summarize(group.map(r=>r[key])))
  const paired=groups[1].flatMap(b=>{const a=groups[0].find(r=>r.seed===b.seed);return Number.isFinite(a?.[key])&&Number.isFinite(b[key])?[b[key]-a[key]]:[]})
  return {title,control,barrier,delta:summarize(paired)}
 })
 const max=Math.max(.001,...stats.flatMap(s=>[s.control.mean,s.barrier.mean]))
 el.innerHTML='<h2>جدایی جغرافیایی و تنوع ژنتیکی</h2><p>همان جانداران بنیان‌گذار در دو زیستگاه با غذای یکسان قرار گرفتند. در یکی عبور از خط میانی آزاد بود و در دیگری مانع داشت. نمودار میانگین ۱۶ جفت بذر را نشان می‌دهد.</p><label>زمان مشاهده <select id="geo-time">'+[0,250,500,750,1000].map(t=>'<option value="'+t+'" '+(t===step?'selected':'')+'>گام '+fa(t)+'</option>').join('')+'</select></label><div class="geo-plot" role="group" aria-label="نمودار مقایسهٔ تنوع در دو سوی زیستگاه">'+stats.map(s=>'<section><h3>'+s.title+'</h3>'+[[s.control,'بدون مانع'],[s.barrier,'با مانع']].map(([v,name],i)=>'<div class="geo-row"><span>'+name+'</span><div class="geo-track"><i class="geo-bar b'+i+'" style="width:'+100*v.mean/max+'%"></i></div><b>'+f(v.mean)+'</b></div>').join('')+'</section>').join('')+'</div><p>همهٔ میله‌ها از صفر آغاز می‌شوند و مقیاس مشترک دارند. تنوع هر نیمه، میانگین واریانس هشت دگرهٔ جسمی در جانداران همان نیمه است. تفاوت دو نیمه، میانگین مربع اختلاف میانگین‌های همان دگره‌هاست.</p><table><caption>اثر مانع در بذرهای جفت‌شده؛ مقدار مانع‌دار منهای شاهد</caption><thead><tr><th>شاخص</th><th>میانگین اختلاف</th><th>انحراف معیار اختلاف</th><th>تعداد جفت</th></tr></thead><tbody>'+stats.map(s=>'<tr><th>'+s.title+'</th><td>'+f(s.delta.mean)+'</td><td>'+f(s.delta.sd)+'</td><td>'+fa(s.delta.n)+'</td></tr>').join('')+'</tbody></table><p>دگره‌ها بین صفر و یک‌اند. نیمهٔ خالی از محاسبهٔ شاخص مربوط کنار گذاشته می‌شود. تفاوت میانگین دگره‌ها به‌تنهایی شاهد گونه‌زایی نیست.</p><a download="داده‌های جدایی جغرافیایی.csv" href="./geography.csv">دریافت دادهٔ هر بذر و هر نیمه</a>'
 if(step===1000){
  const larger=groups[1].filter(b=>b.between>groups[0].find(r=>r.seed===b.seed).between).length
  el.querySelector('.geo-plot').insertAdjacentHTML('afterend','<p><strong>در گام پایانی، تفاوت دو نیمه در '+fa(larger)+' جفت از '+fa(groups[1].length)+' جفت بذر با مانع بیشتر بود.</strong> تنوع متوسط درون هر دو نیمه کاهش یافت. اندازهٔ این تغییر در جدول زیر آمده است.</p>')
 }
 el.querySelector('select').onchange=e=>showGeography(el,rows,+e.target.value)
}
