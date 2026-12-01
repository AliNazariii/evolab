import {labels} from './labels.js'
const digits='۰۱۲۳۴۵۶۷۸۹'
export const fa=v=>String(v).replace(/[0-9]/g,n=>digits[n]).replace(/\.(?=[۰-۹])/g,'٫').replace(/%/g,'٪')
export function readNumber(text){
 const raw=String(text).trim().replace(/[۰-۹]/g,c=>digits.indexOf(c)).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/٫/g,'.')
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN
}
const keys={...labels,c:'تنظیمات',preset:'شمارهٔ آزمایش',seed:'بذر',rng:'وضعیت مولد تصادفی',tick:'گام',next:'شناسهٔ بعدی',input:'انرژی ورودی',cap:'ظرفیت غذا',a:'جانداران زنده',log:'رویدادها',history:'تاریخچه',families:'خانواده‌های بنیان‌گذار',records:'سوابق تبار',id:'شناسه',root:'بنیان‌گذار',x:'مختصات افقی',y:'مختصات عمودی',g:'ژنوم',e:'ذخیرهٔ انرژی',p:'صفات',parents:'والدین',gen:'نسل',angle:'زاویه',action:'کنش',signal:'ورودی حسی',t:'زمان رویداد',type:'نوع رویداد',alive:'اعضای زنده',born:'کل اعضای متولدشده'}
const reverse=Object.fromEntries(Object.entries(keys).filter(([k])=>k===k.toLowerCase()).map(([k,v])=>[v,k]))
const actions=['Rest','Move','Attack','Graze','Death','Birth']
function convert(v,out){
 if(Array.isArray(v))return v.map(n=>convert(n,out))
 if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,n])=>[out?(keys[k]??k):(reverse[k]??k),convert(n,out)]))
 if(typeof v==='string')return out?(labels[v]??v):(actions.find(k=>labels[k]===v)??v)
 return v
}
export const exportFile=v=>JSON.stringify(convert(v,true))
export const importFile=s=>convert(JSON.parse(s),false)
