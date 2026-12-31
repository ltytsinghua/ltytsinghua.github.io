'use strict'
const $=id=>document.getElementById(id)
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icons={
 teacher:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0Z"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.4"/><path d="m3 18 5-5 4 4 3-3 6 6"/>',
 star:'<path d="m12 2 3.1 6.4 7 1-5 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5-5 7-1Z"/>',
 chat:'<path d="M21.5 11.3c0 5-4.3 8.6-9.5 8.6a11 11 0 0 1-4.1-.8l-5 1.7 1.4-4.6a8.2 8.2 0 0 1-1.8-5c0-4.7 4.2-8.5 9.5-8.5s9.5 3.8 9.5 8.6Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.6"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7.5 14h.2m4.2 0h.2m4.2 0h.2M7.5 17h.2m4.2 0h.2"/>',
 pin:'<path d="M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 close:'<path d="M6 6l12 12M18 6 6 18"/>',phone:'<path d="M5 3h4l2 6-3 2q1 4 5 5l2-3 6 2v4q0 3-4 2Q3 18 3 5q0-2 2-2Z"/>'
}
const icon=id=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+icons[id]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const unique=list=>[...new Set(list)]
async function copy(value){
 try{await navigator.clipboard.writeText(value);toast('已复制')}catch{
  const t=document.createElement('textarea');(modal.querySelector('.sheet')||modal).append(t);t.value=value;t.select();t.setSelectionRange(0,value.length)
  if(document.execCommand('copy')){t.remove();toast('已复制')}
  else{t.style.width='100%';t.rows=5;toast('请长按选中文字复制')}
 }
}

function resourceList(c){
 const list=c.resources||[]
 if(!list.length)return '<p>暂无资料，上传后可在这里查看。</p>'
 return '<div class="attachments">'+list.map(r=>{
  const local=offline&&r.url.startsWith('data:')
  const href=esc(r.url),name=esc(r.name)
  if(r.kind==='video')return '<strong>'+name+'</strong><video controls playsinline preload="metadata" src="'+href+'"></video>'
  return '<a href="'+href+'" '+(local?'download="'+name+'"':'target="_blank" rel="noopener noreferrer"')+'>'+name+' '+icon('arrow')+'</a>'
 }).join('')+'</div>'
}

function lessonCount(c){return Math.max(+c.planned||0,c.dates.length)}
function lessonDates(c){
 return Array.from({length:lessonCount(c)},(_,i)=>c.dates[i]||'')
}
function timeLabel(c){return [c.regular,c.start?c.start+(c.end?' – '+c.end:' 开课'):''].filter(Boolean).join(' ')||'上课时间待定'}
function locationLabel(c){return [c.campus,c.room].filter(Boolean).join(' · ')||'上课地点待定'}
// Only offer prepared files while their displayed information is current.
function originalContent(c,term,poster=false){
 const m=c.materials
 if(!m||m.term!==term||m.source.lessons.length!==lessonCount(c))return false
 const fields=['title','teacher','campus','start','end','room','note','regular']
 if(poster)fields.push('pitch','audience','prerequisite','art','bio')
 const lessonFields=poster?['title']:['title','intro','outline','q1','q2','stars']
 const same=(a,b,keys)=>keys.every(k=>(a?.[k]||'')===(b?.[k]||''))
 return same(c,m.source,fields)&&JSON.stringify(c.dates)===JSON.stringify(m.source.dates)&&c.lessons.every((l,i)=>same(l,m.source.lessons[i],lessonFields))
}
function tileArt(){
 // A coloured cube drawn on an isometric grid.
 const shades=['#ff805a','#ffcd46','#4389ff','#fffdf4','#2fccbc']
 let drawing='<ellipse cx="78" cy="104" rx="45" ry="6" fill="#e5a12d" opacity=".37"/>'
 const face=(matrix,pattern)=>'<g transform="matrix('+matrix+')" stroke="#142e59" stroke-width="1.9">'+
   [...pattern].map((id,i)=>'<rect x="'+(i%3*16)+'" y="'+(Math.floor(i/3)*16)+'" width="16" height="16" rx="2.1" fill="'+shades[id]+'"/>').join('')+'</g>'
 drawing+=face('1 .5 0 1 28 33','223040213')+face('-1 .5 0 1 124 33','401213104')+face('1 .5 -1 .5 76 9','310142032')
 return drawing+'<g stroke="#183562" stroke-width="2" fill="#fff"><path d="M19 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><path d="M131 65l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/><circle cx="30" cy="92" r="3.6" fill="#ff8157"/><path d="M109 15l4-7m4 13 8-4M43 13l-5-5"/></g>'
}

function startLabel(c){
 const d=c.dates[0]
 return d && (c.firstConfirmed===d||c.dates.length===lessonCount(c))?d.slice(0,4)+' 年 '+Number(d.slice(5,7))+' 月 '+Number(d.slice(8))+' 日开课':''
}

;
'use strict'
async function makePoster(c,config,drawing){
 if(originalContent(c,config.term,true)&&!config.phone&&!config.wechat)return c.materials.poster
 const canvas=document.createElement('canvas')
 const ctx=canvas.getContext('2d')
 const navy='#102950',blue='#2157d9',white='#fff',yellow='#ffe27b'
 const at=(s,x,y,size,color=navy,w=700,width=940)=>{
   ctx.font=w+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
   ctx.fillStyle=color
   ctx.fillText(s,x,y,width)
 }
 const box=(x,y,w,h,r,fill)=>{
   ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 async function img(svg,w,h){
   const obj=new Image()
   obj.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" '))
   await obj.decode()
   return obj
 }
 const [brand,art]=await Promise.all([img(document.querySelector('.brand svg').outerHTML,150,156),img(drawing,924,708)])
 const count=lessonCount(c)
 const contacts=[config.phone,config.wechat&&'微信 '+config.wechat].filter(Boolean).join('    ')
 const foot=[c.note,contacts].filter(Boolean)
 const dates=lessonDates(c)
 const offset=(c.pitch?74:0)
 const teacherHeight=c.bio?166:0
 const fit=[['适合学生',c.audience],['知识基础',c.prerequisite]].filter(([,value])=>value)
 const fitHeight=fit.length?fit.length*52+56:0
 const bottom=696+offset+count*84+teacherHeight+fitHeight
 const height=bottom+50+Math.max(0,foot.length*78)
 if(height>30000)throw Error('课次过多，请分班制作海报')
 canvas.width=1080;canvas.height=height
 const bg=ctx.createLinearGradient(0,10,1000,440)
 bg.addColorStop(0,'#fff1b2');bg.addColorStop(1,'#ffda5e')
 box(0,0,1080,height,0,blue)
 box(0,0,1080,450+offset,0,bg)
 for(let i=0;i<1080;i+=48)box(i,0,1,450+offset,0,'#ffffff72')
 for(let i=0;i<450+offset;i+=48)box(0,i,1080,1,0,'#ffffff72')
 ctx.drawImage(brand,58,39,64,67)
 at('多维优学',134,90,42,navy,900)
 box(644,43,372,58,29,navy)
 ctx.textAlign='center'
 at((c.dates[0]?.slice(0,4)||'')+config.term+'  /  全 '+count+' 讲',830,84,33,white,700,325)
 ctx.textAlign='start'
 const parts=c.title.split(' · ')
 if(parts.length>1){
   at(parts[0],61,211,63,navy,850,565)
   at(parts.slice(1).join(' · '),53,354,126,blue,900,567)
 }else{
   at([c.grade,c.level].filter(Boolean).join('   /   '),65,205,43,blue,800,564)
   at(c.title,54,341,94,navy,900,565)
 }
 ctx.drawImage(art,624,102,403,308)
 if(c.pitch)at(c.pitch,62,440,38,navy,700)
 const y=410+offset
 box(41,y,998,140,28,navy)
 box(540,y+32,2,77,1,'#ffffff55')
 const loc=locationLabel(c)
 at(startLabel(c)||'上课时间',86,y+49,30,yellow)
 at(timeLabel(c),84,y+108,43,white,800,421)
 at('上课地点',595,y+49,30,yellow)
 at(loc,592,y+108,43,white,800,400)
 if(c.bio){
   box(41,y+164,998,144,26,'#ffefb9')
   at('授课老师',86,y+220,32,navy,700)
   at(c.teacher,251,y+221,42,blue,900,670)
   at(c.bio,85,y+278,34,navy,600,905)
 }
 if(fit.length){
   const top=y+teacherHeight+164
   box(41,top,998,fitHeight-22,26,navy)
   fit.forEach(([label,value],i)=>{
     at(label,86,top+54+i*52,31,yellow)
     at(value,251,top+54+i*52,31,white,600,748)
   })
 }
 const agenda=y+teacherHeight+fitHeight
 box(41,agenda+164,998,bottom-agenda-148,30,white)
 at(dates.some(Boolean)?'课程安排':'课程大纲',93,agenda+241,49,navy,900)
 if(c.teacher&&!c.bio)at('授课老师　'+c.teacher,560,agenda+237,34,blue,650,390)
 else for(let i=0;i<3;i++)box(872+i*36,agenda+211,22,22,11,[yellow,'#ff845a',blue][i])
 dates.forEach((date,i)=>{
   const top=agenda+271+i*84
   if(i%2===0)box(77,top,924,82,18,'#eff5ff')
   at(String(i+1).padStart(2,'0'),111,top+56,41,blue,850)
   box(197,top+24,3,35,1,'#ceddf5')
   if(dates.some(Boolean))at(date?date.slice(5).replace('-','/'):'时间待定',220,top+54,date?34:29,date?blue:'#875010',650,125)
   at(c.lessons?.[i]?.title||'主题待定',dates.some(Boolean)?376:241,top+56,42,navy,650,dates.some(Boolean)?588:721)
 })
 foot.forEach((s,i)=>{
   const y0=bottom+50+i*78
   if(!i&&c.note){
     box(60,y0,58,58,29,yellow)
     at('!',82,y0+44,42,navy,900)
     at(s,142,y0+43,33,white,650,875)
   }else at(s,64,y0+43,36,white,650)
 })
 return canvas.toDataURL('image/png')
}

;
// Shared by the course card, poster and syllabus.
function aiArt(){
 return `<g stroke="#162f5b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <ellipse cx="76" cy="103" rx="57" ry="7" fill="#6746b3" opacity=".15" stroke="none"/>
 <g transform="rotate(-7 70 49)">
 <path d="M68 29V14"/><circle cx="68" cy="12" r="5" fill="#ff8656"/>
 <rect x="24" y="43" width="91" height="21" rx="8" fill="#7764eb"/>
 <rect x="31" y="24" width="77" height="57" rx="21" fill="#b9d6ff"/>
 <rect x="31" y="22" width="77" height="53" rx="21" fill="white"/>
 <rect x="40" y="32" width="59" height="33" rx="14" fill="#183a73"/>
 <path d="M55 45v6m28-6v6" stroke="#6df2e4" stroke-width="5"/>
 <path d="M65 53q4 5 9 0" stroke="white" stroke-width="2"/>
 </g>
 <path d="M19 67Q49 62 76 80Q100 62 133 67L124 100Q96 97 76 107Q58 97 28 100Z" fill="#315cf0"/>
 <path d="M26 62Q54 61 76 76Q101 60 126 62L118 93Q91 92 76 102Q57 92 34 93Z" fill="#fffef9"/>
 <path d="M76 76v26"/><path d="M39 73q13 1 25 7m-23 1q12 1 20 6m27-7q11-6 23-7m-22 14q8-5 19-6" stroke="#6093fa" stroke-width="2"/>
 <path d="M94 12q0-6 7-6h33q8 0 8 7v19q0 7-7 7h-17l-10 9v-9h-7q-7 0-7-7Z" fill="#ffda58"/>
 <path d="M106 30l6-15 6 15m-10-6h8m7-9h7m-7 15h7m-3.5-15v15"/>
 <path d="M15 16l2 7 7 2-7 3-2 7-3-7-7-3 7-2Z" fill="white" stroke-width="2"/>
 <path d="M135 51l4-5m0 11 7-2" stroke="#ef7446"/>
 </g>`
}
if(typeof module!=='undefined')module.exports=aiArt

;
'use strict'
const modal=$('modal')
const preview=location.pathname==='/courses/preview'
const offline=!!$('data')
const staticSite=$('data')?.hasAttribute('data-site')
const original=offline&&!staticSite?'<!doctype html>\n'+document.documentElement.outerHTML:''
function setup(config){
const courses=config.courses
// The public build omits the second copy of an unchanged course.
if(staticSite){
 for(const {materials,...record} of courses)if(materials?.current)materials.source=record
}
const themes={
人工智能:['#f2ebff','#d8c8ff','#58389f',aiArt()],
电路:['#dcf8f2','#a6ede5','#086d70',`<g transform="rotate(-10 78 59)" stroke="#122e54">
<rect x="30" y="24" width="96" height="76" rx="10" fill="#2157d9"/>
<rect x="30" y="19" width="96" height="76" rx="10" fill="#5aaaff"/>
<rect x="37" y="26" width="82" height="46" rx="5" fill="#fffef5"/>
<path d="M45 47Q77 19 111 47M51 43l3 4M64 37l2 5M78 34v6M92 37l-2 5M105 43l-3 4M73 49l5 9 5-9" stroke-width="2"/>
<path d="M78 66 99 41" stroke="#db5932"/><circle cx="78" cy="65" r="4" fill="#ffce42"/>
<rect x="61" y="79" width="34" height="9" rx="3" fill="#e1f6ff" stroke-width="1.6"/>
<circle cx="46" cy="83" r="6" fill="#133065"/><circle cx="110" cy="83" r="6" fill="#ff7456"/>
<path d="M44 83h4m60 0h4m-2-2v4" stroke="white" stroke-width="1.4"/></g>`],
组合:['#fff3cd','#ffe492','#995209',tileArt()],
物理:['#e4f1ff','#c7e1ff','#2059bd',`<g transform="rotate(-14 78 59)" stroke="#225393">
<ellipse cx="79" cy="59" rx="50" ry="19" fill="#fff" fill-opacity=".24"/>
<ellipse cx="79" cy="59" rx="50" ry="19" transform="rotate(60 79 59)" fill="#fff" fill-opacity=".22"/>
<ellipse cx="79" cy="59" rx="50" ry="19" transform="rotate(-60 79 59)" fill="#fff" fill-opacity=".22"/>
<circle cx="79" cy="59" r="13" fill="#3378ee"/><path d="M71 58q1-6 7-7" stroke="#d0efff" stroke-width="3"/>
<circle cx="32" cy="53" r="6" fill="#ffca42"/><circle cx="98" cy="20" r="6" fill="#fd8b61"/><circle cx="97" cy="101" r="6" fill="#ffcc3e"/></g>`],
数学:['#fff2db','#ffdfaf','#a65410',`<g transform="rotate(-12 80 60)" stroke="#793927">
<path d="M33 21v76h91Z" fill="#fc9b45"/><path d="M38 18v74h91Z" fill="#ffd063"/>
<path d="M55 54v23h29Z" fill="#fff6dc"/>
<path d="M46 91v-6m9 6v-3m9 3v-6m9 6v-3m9 3v-6m9 6v-3m9 3v-6m9 6v-3" stroke-width="1.8"/>
</g><g transform="rotate(37 95 49)" stroke="#323c5c"><rect x="87" y="10" width="17" height="64" rx="3" fill="#599bff"/><path d="M87 74l8.5 17L104 74Z" fill="#ffeedc"/><path d="M94 29v39" stroke="#ddf1ff"/><path d="M87 23h17v-9q0-4-4-4h-9q-4 0-4 4z" fill="#ff866a"/><path d="M87 20h17v6H87z" fill="white"/></g>`],
英语:['#e1f9ef','#bdebdc','#087561',`<g transform="rotate(9 82 61)" stroke="#16574f">
<path d="M30 42q25-9 50 3 24-12 50-3v54q-24-9-50 2-26-11-50-2Z" fill="#26bca0"/>
<path d="M35 35q20-8 45 4 24-12 45-4v54q-22-8-45 4-23-12-45-4Z" fill="#fff9db"/>
<path d="M39 29q20-6 41 6 23-12 41-6v54q-21-6-41 6-22-12-41-6Z" fill="#fffef7"/>
<path d="M80 35v54"/><path d="M49 63l8-21 8 21m-13-6h10" stroke="#ee7247" stroke-width="4"/>
<path d="M93 63V42q17-6 13 5-1 4-12 6 17-6 13 4-1 5-14 6Z" stroke="#276ee5" stroke-width="3.5"/>
<path d="M47 71q9-1 22 4m21-2q9-4 19-4" stroke="#83b1b2"/>
<path d="M107 26v14l5-4 5 3V26z" fill="#ffac34"/></g>`],
化学:['#f1eaff','#dfceff','#7443b6',`<g stroke="#503785" transform="rotate(-10 79 58)">
<path d="M62 23v29L37 89q-5 12 9 12h67q14 0 9-12L96 52V23Z" fill="#fff"/>
<rect x="56" y="16" width="46" height="10" rx="4" fill="#c5adff"/>
<path d="M60 65q9-4 20 1t20-1l15 24q4 6-3 6H47q-7 0-3-6Z" fill="#9e77fa"/>
<path d="M62 51h10m-16 9h8M62 40h7"/>
<circle cx="66" cy="80" r="5" fill="white"/><circle cx="87" cy="74" r="3.5" fill="white"/>
<circle cx="108" cy="41" r="5" fill="#ffce45"/><circle cx="121" cy="27" r="7" fill="#fff"/></g>`],
语文:['#ffeae8','#ffcecb','#a74141',`<g transform="rotate(-11 80 58)" stroke="#7d3745">
<rect x="40" y="19" width="69" height="84" rx="6" fill="#fa806b"/>
<rect x="45" y="14" width="67" height="82" rx="5" fill="#fffdf3"/>
<path d="M55 11v10m13-10v10m13-10v10m13-10v10M56 36h41M56 47h31M56 58h21M56 69h8"/>
<g transform="rotate(43 98 59)"><rect x="89" y="21" width="19" height="62" rx="4" fill="#ffbd30"/><path d="M89 83l9 20 10-20Z" fill="#fff2de"/><path d="M89 34h19v7H89z" fill="#fff"/><path d="M96 93h6l-4 9z" fill="#7d3745"/></g></g>`],
电磁:['#e0f6ff','#bde7f9','#146388',`<g transform="rotate(25 77 58)" stroke="#243e64"><path d="M38 24v40a39 39 0 0 0 78 0V24H94v40a17 17 0 0 1-34 0V24Z" fill="#ff7861"/>
<path d="M77 103a39 39 0 0 0 39-39V24H94v40a17 17 0 0 1-17 17Z" fill="#4083ea"/>
<path d="M38 24h22v19H38zM94 24h22v19H94z" fill="#fff"/>
<path d="M46 53v12q0 8 5 14" stroke="#ffbdb1" stroke-width="4"/>
<path d="M75 13h14L76 34h11L68 60l5-20H63Z" fill="#ffcc42"/></g>`]
}
function picture(art){
if(art==='人工智能')return `<svg class="pic" viewBox="0 0 154 118" aria-hidden="true">${themes[art][3]}</svg>`
return `<svg class="pic" viewBox="0 0 154 118" aria-hidden="true" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<path d="M17 32q8-1 9-11 1 10 9 11-8 1-9 10-1-9-9-10M119 80q10-1 11-12 1 11 11 12-10 1-11 12-1-11-11-12" fill="white"/>
<path d="M17 77l7 4m-8 7 8-1m96-63 4-6m3 12 7-3" stroke="${themes[art][2]}" opacity=".65"/>
${themes[art][3]}</svg>`
}
const unique=list=>[...new Set(list)]
const places=unique(courses.map(c=>c.campus).filter(Boolean))
const gradeGroup=c=>/^初[一二三]$/.test(c.grade)?'初中':/^高[一二三]$/.test(c.grade)?'高中':c.grade
const grades=unique(courses.map(gradeGroup)).sort((a,b)=>'一二三四五六七八九'.indexOf(a[0])-'一二三四五六七八九'.indexOf(b[0]))
const days=unique(courses.flatMap(c=>c.dates)).sort()
const fmt=d=>Number(d.slice(5,7))+'月'+Number(d.slice(8,10))+'日'
const weekday=d=>'周'+'日一二三四五六'[new Date(d+'T00:00:00Z').getUTCDay()]
const last=a=>a[a.length-1]
const range=a=>!a.length?'时间待定':fmt(a[0])+(a.length===1?'':' – '+fmt(last(a)))
const storageKey='duwell-'+(days[0]||'').slice(0,4)+config.term
let fav=new Set(), stored=true
try{fav=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]').filter(id=>courses.some(c=>c.id===id)))}catch{stored=false}
let grade='', campus='', byDay=false, savedOnly=false, date=days[0]
const year=(days[0]||'').slice(0,4)
$('year').textContent=year
$('term').textContent=config.term
$('term').parentElement.classList.toggle('longTerm',config.term.length>2)
const canConsult=Boolean(config.wechat||config.phone||config.demo)
$('contact').hidden=!canConsult
if(!staticSite)document.title='多维优学 · '+year+config.term+'课程表'
$('period').textContent=days.length?(courses.length===1&&days.length===1?fmt(days[0])+' 开课':range(days)):courses.length+' 门课程 · 共 '+courses.reduce((n,c)=>n+lessonCount(c),0)+' 讲'
$('teachers').hidden=!courses.some(c=>c.teacher)
$('calendar').hidden=!days.length
$('region').textContent=[config.city,places.length?places.length+'个校区':''].filter(Boolean).join(' · ')
$('foot').textContent='多维优学 · '+year+config.term+'课程表'+(preview?'（草稿预览）':config.demo?'（示例排课）':'')
$('grades').innerHTML=['',...grades].map((g,i)=>`<button data-grade="${esc(g)}">${esc(g||'全部年级')}</button>`).join('')
$('campus').innerHTML=['',...places].map(p=>`<option value="${esc(p)}">${esc(p||'全部校区')}</option>`).join('')
const press=(el,v)=>el.setAttribute('aria-pressed',String(v))
const saveButton=c=>`<button class="save" data-save="${esc(c.id)}" aria-pressed="${fav.has(c.id)}" aria-label="${esc(c.title)} 收藏">${icon('star')}${fav.has(c.id)?'已收藏':'收藏'}</button>`
const line=(glyph,txt,aside='')=>`<div class="line">${icon(glyph)}<span>${esc(txt)}</span>${aside?`<small>${esc(aside)}</small>`:''}</div>`
function sessionTime(c,d){
 const day=weekday(d)
 return fmt(d)+' '+day+'　'+timeLabel(c).replace(new RegExp('^'+day+'(上午|下午|晚上)? *'),'')
}
function coursePitch(c){
 const groups=(c.pitch||'').split(' · ').map(part=>part.match(/^(.+) (\d+ 讲)$/))
 if(groups.length===3&&groups.every(Boolean)){
  return '<div class="pitchGroups">'+groups.map(([,unit,count])=>'<span>'+esc(unit)+'<b>'+esc(count)+'</b></span>').join('')+'</div>'
 }
 return '<p class="coursePitch">'+esc(c.pitch||c.description||'')+'</p>'
}
function card(c){
 const [light,tone,dark]=themes[c.art]
 const pending=!c.dates.length&&!c.start&&!c.regular
 return `<article class="card${pending?' pending':''}" style="--light:${light};--tone:${tone};--dark:${dark}">
 <div class="cover">${picture(c.art)}<div class="labels"><span class="badge">${esc(gradeGroup(c))}</span>${levelBadge(c)}</div><h3>${c.title.replace('+','+ · ').replace('AI 前沿与','AI 前沿 · 与').split(' · ').map(t=>'<span>'+esc(t)+'</span>').join('')}</h3></div>
 <div class="body">
 ${c.highlight?'<p class="courseHighlight">'+esc(c.highlight)+'</p>':''}
 <div class="classInfo">
 ${pending?line('calendar','排课待定','共 '+lessonCount(c)+' 讲'):byDay?line('calendar',fmt(date)+' '+weekday(date),lessonDates(c).includes(date)?'第 '+(c.dates.indexOf(date)+1)+' 讲':'课次待定'):line('calendar',c.dates.length===1&&startLabel(c)?fmt(c.dates[0])+' 开课':range(c.dates),'共 '+lessonCount(c)+' 讲')}
 ${pending?(c.teacher?line('teacher',c.teacher):''):line('clock',timeLabel(c),c.teacher)}
 ${!pending||c.campus?line('pin',locationLabel(c)):''}
 ${pending&&!c.highlight?coursePitch(c):''}
 </div>
 ${c.note?'<p class="timeNote">'+esc(c.note)+'</p>':''}
 <div class="bottom">${saveButton(c)}<button class="flyer" data-flyer="${esc(c.id)}">${icon('image')}宣传海报</button><button class="detail" data-course="${esc(c.id)}" aria-label="查看${esc(c.title.startsWith(c.grade)?c.title:c.grade+c.title)}详情">${c.materials?.animation?"详情与动画":"查看详情"} ${icon('arrow')}</button></div>
 </div></article>`
}
function levelBadge(c){
 const level=['同步提高课','专题提高课'].includes(c.level)?'提高课':c.level
 const index=level==='提高课'?1:level==='通识课'?0:['基础课','进阶课','竞赛课'].indexOf(level)
 return `<span class="badge level lv${index}" title="${esc(c.level||'')}">${esc(level||'待定级')}</span>`
}
let teacherMode=false
const names=unique(courses.map(c=>c.teacher))
let chosen=names[0]
function teacherView(){
 const list=courses.filter(c=>c.teacher===chosen)
 const lessons=list.flatMap(c=>lessonDates(c).map((d,i)=>({c,i,d}))).sort((a,b)=>((a.d||'9999-12-31')+a.c.start).localeCompare((b.d||'9999-12-31')+b.c.start))
 $('heading').textContent='老师课表'
 $('total').textContent=''
 $('roster').innerHTML=names.length?`<div class="grades" id="teacherNames">${names.map((n,i)=>`<button data-name="${i}" aria-pressed="${n===chosen}">${esc(n||'教师待定')}</button>`).join('')}</div>
 <div class="schedule">${list.find(c=>c.bio)?'<p class="teacherBio">'+esc(list.find(c=>c.bio).bio)+'</p>':''}<div class="row"><h3>${esc(chosen||'教师待定')}</h3><small>${list.length} 门课程 · 共 ${lessons.length} 节</small></div>
 ${lessons.map(({c,d,i},j)=>`
 ${lessons[j-1]?.d===d?'':'<h4>'+(d?fmt(d)+'　'+weekday(d):'时间待定')+'</h4>'}
 <button class="session" data-course="${esc(c.id)}" data-index="${i}"><b>${d&&c.start?esc(c.start+(c.end?' – '+c.end:'')):'时间待定'}</b><span>${esc(c.title.startsWith(c.grade)?c.title:c.grade+' · '+c.title)}<small>第 ${i+1} 节　${esc(c.lessons?.[i]?.title||'主题待更新')}</small></span><span>${esc(locationLabel(c))}</span>${icon('right')}</button>`).join('')}</div>`:'<div class="empty">尚未填写授课老师</div>'
 if(names.length){
  const tabs=$('teacherNames')
  const current=tabs.querySelector('[aria-pressed=true]')
  tabs.scrollLeft=current.offsetLeft-tabs.offsetLeft-12
  tabs.onclick=e=>{if(e.target.dataset.name!==undefined){chosen=names[e.target.dataset.name];teacherView()}}
 }
}
function render(resetDate=false){
 press($('teachers'),teacherMode)
 $('roster').hidden=!teacherMode
 document.querySelector('.tools').hidden=teacherMode
 $('cards').hidden=teacherMode
 let result=courses.filter(c=>(!savedOnly||fav.has(c.id))&&(!grade||gradeGroup(c)===grade)&&(!campus||c.campus===campus))
 $('heading').textContent=savedOnly?'我的收藏':'课程一览'
 press($('saved'),savedOnly)
 $('count').hidden=!fav.size
 $('count').textContent=fav.size
 press($('all'),!byDay&&!teacherMode)
 press($('calendar'),byDay)
 if(teacherMode){$('dateBox').hidden=true;return teacherView()}
 $('campus').value=campus
 for(const b of $('grades').children)press(b,b.dataset.grade===grade)
 const unscheduled=byDay?result.filter(c=>!c.dates.length):[]
 if(byDay)result=result.filter(c=>c.dates.length)
 $('dateBox').hidden=!byDay||!result.length
 if(byDay&&result.length){
  const dates=unique(result.flatMap(c=>c.dates)).sort()
  if(resetDate||!dates.includes(date))date=dates[0]
  const list=$('days')
  list.innerHTML=dates.map(d=>`<button data-day="${d}" aria-pressed="${d===date}"><small>${weekday(d)}</small>${fmt(d)}<span>${result.filter(c=>c.dates.includes(d)).length} 节</span></button>`).join('')
  const active=list.querySelector('[aria-pressed=true]')
  list.scrollLeft+=active.getBoundingClientRect().left-list.getBoundingClientRect().left-(list.clientWidth-active.offsetWidth)/2
  result=result.filter(c=>c.dates.includes(date)).sort((a,b)=>a.start.localeCompare(b.start))
 }
 $('total').textContent='共 '+result.length+(byDay?' 节':' 门')
 const pendingList=unscheduled.length?'<div class="unplanned"><strong>排课待定</strong>'+unscheduled.map(c=>'<button class="link" data-course="'+esc(c.id)+'">'+esc(c.title)+icon('right')+'</button>').join('')+'</div>':''
 $('cards').innerHTML=(result.map(card).join('')+pendingList)||`<div class="empty"><strong>${savedOnly&&!fav.size?'还没有收藏课程':'没有符合条件的课程'}</strong>${savedOnly&&!fav.size?'点击课程卡上的星标，方便下次查看。':''}<button id="reset" class="link">查看全部课程</button></div>`
}
$('grades').onclick=e=>{if(e.target.dataset.grade!==undefined){grade=e.target.dataset.grade;render()}}
$('campus').onchange=e=>{campus=e.target.value;render()}
$('all').onclick=()=>{teacherMode=byDay=false;render()}
$('calendar').onclick=()=>{teacherMode=false;byDay=true;render()}
$('teachers').onclick=()=>{teacherMode=true;byDay=savedOnly=false;grade=campus='';render()}
$('saved').onclick=()=>{teacherMode=false;savedOnly=!savedOnly;grade=campus='';byDay=false;render()}
$('days').onclick=e=>{const b=e.target.closest('[data-day]');if(b){date=b.dataset.day;render();$('days').querySelector('[aria-pressed=true]').focus({preventScroll:true})}}
for(const id of ['prev','next'])$(id).onclick=()=>$('days').scrollBy({left:(id==='prev'?-1:1)*$('days').clientWidth*.8,behavior:'smooth'})

let timer
function toast(msg){
 const box=$('toast')
 ;(modal.open?modal:document.body).append(box)
 box.textContent=msg;box.hidden=false;clearTimeout(timer)
 timer=setTimeout(()=>{box.hidden=true},2400)
}
function show(title,content){
 document.body.append($('toast'))
 $('toast').hidden=true
 modal.innerHTML=`<div class="row dialogTitle"><h2 id="modalHeading">${esc(title)}</h2><button id="close" class="round" aria-label="关闭">${icon('close')}</button></div>`+content
 if(!modal.open)modal.showModal()
 document.body.style.overflow='hidden'
 modal.scrollTop=0
 $('close').onclick=()=>modal.close()
 $('close').focus({preventScroll:true})
}
modal.onclose=()=>{modal.querySelectorAll('video').forEach(v=>v.pause());document.body.style.overflow='';document.body.append($('toast'));$('toast').hidden=true}
modal.onclick=e=>{if(e.target===modal&&!$('editor')){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
function detail(c,focus){
 const demo=c.materials?.animation
 const exerciseLabel=esc(c.materials?.exerciseLabel||'参考例题')
 show(c.title,`<div class="sheet"><div class="labels"><span class="badge">${esc(gradeGroup(c))}</span>${levelBadge(c)}${c.bio?'':esc(c.teacher)}</div>
 <h3 ${c.description?'':'hidden'}>课程概述</h3><p>${esc(c.description||'')}</p>
 ${demo?`<div class="animationDemo">
  <h3>解题动画示例</h3><p>${esc(demo.title)}</p>
  <video controls playsinline preload="none" aria-label="${esc(demo.title)}"></video>
  <div class="chapters">${demo.chapters.map(([sec,label])=>`<button type="button" data-jump="${Number(sec)}">${esc(label)}</button>`).join('')}</div>
 </div>`:''}
 ${c.outcome?'<h3>教学目标</h3><p>'+esc(c.outcome)+'</p>':''}
 <div class="fit"><p><strong>${esc(c.materials?.audienceLabel||'适合学生')}</strong> ${esc(c.audience||c.grade+'学生')}</p><p><strong>知识基础</strong> ${esc(c.prerequisite||'请咨询授课老师')}</p></div>
 ${c.bio?'<h3>授课老师 · '+esc(c.teacher)+'</h3><p>'+esc(c.bio)+'</p>':''}
 <h3>上课安排</h3>${line('clock', !c.start&&!c.regular&&!c.campus&&!c.teacher?'排课待定':timeLabel(c))}
 ${startLabel(c)?'<p>'+esc(startLabel(c))+'</p>':''}
 <p>${esc(c.note||'')}</p>
 ${c.campus||c.room||c.address?'<h3>上课地点</h3>'+line('pin',locationLabel(c))+'<p>'+esc(c.address)+'</p>':''}
 ${originalContent(c,config.term)?'<a class="pdfDownload" href="'+esc(c.materials.pdf)+'" download="'+esc(c.materials.pdfName)+'">'+icon('down')+'下载 '+lessonCount(c)+' 讲大纲 PDF</a>':''}
 <div class="row"><h3>逐课大纲 · ${lessonCount(c)} 讲</h3><button id="copy" class="link">复制课表</button></div>
 ${lessonDates(c).map((d,i)=>{
  const topic=c.lessons?.[i]||{}
  const figure=topic.q1===c.materials?.source.lessons[i]?.q1?c.materials?.figures[i]:null
  const questions=[topic.q1,topic.q2].filter(Boolean)
  const points=(topic.outline||'').split('\n').filter(Boolean)
  const stars=/^[1-5]$/.test(topic.stars)?Number(topic.stars):0
  return `<details class="lesson ${byDay&&d===date?'active':''}"><summary><b>${String(i+1).padStart(2,'0')}</b><span>${esc(topic.title||'本节主题待更新')}<small>${d?esc(sessionTime(c,d)):'时间待定'}</small></span>${icon('down')}</summary>
  <div class="outline">
  ${topic.intro?'<strong>本讲概述</strong><p>'+esc(topic.intro)+'</p>':''}
  <strong>教学内容</strong>${points.length?'<ul>'+points.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p>大纲待更新</p>'}
  <div class="sample"><strong>${exerciseLabel}${stars?'<span class="stars" aria-label="难度 '+stars+' 星">'+'★'.repeat(stars)+'</span>':''}</strong>
  ${questions.length?questions.map((q,n)=>`<p>${questions.length>1?n+1+'. ':''}${esc(q)}</p>`).join(''):'<p>参考题待更新</p>'}
  ${figure?'<img class="questionFigure" alt="第 '+(i+1)+' 讲'+exerciseLabel+'图" '+(staticSite?'data-src':'src')+'="'+esc(figure)+'">':''}</div></div></details>`
 }).join('')}
 ${c.resources?.length?'<h3>课件与视频</h3>'+resourceList(c):''}
 </div><div class="sticky">${saveButton(c)}<button id="makePoster" class="link">${icon('image')}宣传海报</button><button class="primary" id="ask">${icon('chat')}咨询老师</button></div>`)
 $('makePoster').onclick=()=>flyer(c,true)
 if(staticSite){
  for(const img of modal.querySelectorAll('img[data-src]')){
   const lesson=img.closest('details')
   lesson.addEventListener('toggle',function loadFigure(){
    if(!lesson.open)return
    img.src=img.dataset.src
    lesson.removeEventListener('toggle',loadFigure)
   })
  }
  if(location.protocol!=='file:'){
   const share=document.createElement('button')
   share.className='link courseLink'
   share.textContent='复制链接'
   share.onclick=()=>copy(new URL('#'+c.id,location.href).href)
   $('makePoster').after(share)
  }
 }
 if(demo){
  const video=modal.querySelector('.animationDemo video')
  video.poster=demo.cover
  video.src=demo.video
  for(const button of modal.querySelectorAll('[data-jump]')){
   button.onclick=()=>{
    video.currentTime=Number(button.dataset.jump)
    video.play().catch(err=>{if(err.name!=='AbortError')toast('请点击视频播放按钮')})
   }
  }
 }
 if(focus!==undefined){
  const target=modal.querySelectorAll('.lesson')[Number(focus)]
  if(target){target.open=true;modal.scrollTop=target.offsetTop-75}
 }
 $('ask').hidden=!canConsult
 $('ask').onclick=()=>contact(c)
 $('copy').onclick=()=>copy([document.title+(config.demo?'（示例）':''),c.title,c.teacher,c.bio,startLabel(c),[c.campus,c.room,c.address].filter(Boolean).join(' '),timeLabel(c)+'，共 '+lessonCount(c)+' 讲',c.note,...lessonDates(c).map((d,i)=>(i+1)+'. '+(d?fmt(d)+'（'+weekday(d)+'）':'时间待定　')+(c.lessons?.[i]?.title||'主题待定'))].filter(Boolean).join('\n'))
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);toast('已复制')}catch{
  const t=document.createElement('textarea');modal.querySelector('.sheet').append(t);t.value=value;t.select();t.setSelectionRange(0,value.length)
  if(document.execCommand('copy')){t.remove();toast('已复制')}
  else{t.style.width='100%';t.rows=5;toast('请长按选中文字复制')}
 }
}
function contact(c){
 show('咨询老师',`<div class="sheet"><strong>${c?esc(c.grade+' · '+c.title+' · '+c.teacher):esc(document.title)}</strong>
 ${config.wechat?`<div class="row"><span>微信号　${esc(config.wechat)}</span><button id="wechat" class="link">复制微信号</button></div>`:''}
 ${config.phone?`<p style="margin-top:14px"><a class="primary" href="tel:${esc(config.phone)}">${icon('phone')}${esc(config.phone)}</a></p>`:''}
 ${!config.phone&&!config.wechat?'<p>示例课表暂未填写咨询方式，请在编辑器中添加。</p>':''}

 </div>${c?'<div class="sticky"><button id="back" class="link">返回课程详情</button></div>':''}`)
 if(c)$('back').onclick=()=>detail(c)
 if(config.wechat)$('wechat').onclick=()=>copy(config.wechat)
}
$('contact').onclick=()=>contact()
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const {course,save}=btn.dataset
 if(course)detail(courses.find(c=>c.id===course),btn.dataset.index)
 if(btn.dataset.flyer)flyer(courses.find(c=>c.id===btn.dataset.flyer),false)
 if(btn.id==='reset'){savedOnly=byDay=false;grade=campus='';render()}
 if(save){
  fav.has(save)?fav.delete(save):fav.add(save)
  try{localStorage.setItem(storageKey,JSON.stringify([...fav]));stored=true}catch{stored=false}
  render()
  if(modal.open)btn.outerHTML=saveButton(courses.find(c=>c.id===save))
  toast((fav.has(save)?'已收藏':'已取消收藏')+(stored?'':'（仅本次打开有效）'))
 }
})
function flyer(c,back){
 show('课程宣传海报',`<div class="sheet flyerPreview"><p>正在绘制海报…</p></div><div class="sticky">${back?'<button class="link" id="returnCourse">返回详情</button>':''}<a class="primary" hidden id="downloadPoster">保存 PNG 海报</a></div>`)
 if(back)$('returnCourse').onclick=()=>detail(c)
 const holder=modal.querySelector('.flyerPreview'),link=$('downloadPoster')
 makePoster(c,config,picture(c.art)).then(src=>{
  const gif=src===c.materials?.poster && c.materials.animatedPoster
  holder.innerHTML='<img alt="课程宣传海报"><p>手机上也可长按图片保存或转发。</p>'
  holder.querySelector('img').src=gif&&!matchMedia('(prefers-reduced-motion: reduce)').matches?gif:src
  link.href=src;link.download=c.grade+'-'+c.title+'-课程海报.png';link.hidden=false
  if(src===c.materials?.poster && c.materials.posterPDF){
   const pdf=document.createElement('a')
   pdf.id='downloadPosterPDF'
   pdf.className='primary'
   pdf.href=c.materials.posterPDF
   pdf.download=c.title+'-海报.pdf'
   pdf.textContent='保存 PDF'
   link.textContent='保存 PNG'
   link.after(pdf)
  }
  if(gif){
   const animated=document.createElement('a')
   animated.id='downloadAnimation'
   animated.className='primary'
   animated.href=gif
   animated.download='几何专题-动态海报.gif'
   animated.textContent='保存 GIF'
   link.textContent='保存 PNG'
   link.after(animated)
  }
 }).catch(err=>{holder.textContent='生成失败，请重试。'+err.message})
}
function openLinkedCourse(){
 if(!location.hash||$('editor'))return
 const target=courses.find(c=>'#'+c.id===location.hash)
 if(target)detail(target)
}
render()
openLinkedCourse()
window.addEventListener('hashchange',openLinkedCourse)
if(offline&&!staticSite&&location.protocol==='file:')bindEditor(config,show,toast)


}

// Public pages use only the last publication. Reload on a new publication,
// including when returning to a page kept in the mobile browser's cache.
const actions = document.querySelector('header .actions')
actions.hidden = true
let lastPublished
let loading = false
async function loadSchedule() {
  if (loading || document.hidden) return
  loading = true
  try {
    const response = await fetch(preview ? '/api/admin/courses' : '/api/courses', { cache: 'no-store' })
    const body = await response.json()
    if (!response.ok) throw Error(body.message)
    const { draft, published, publishedAt } = body.data
    if (lastPublished !== undefined) {
      if (lastPublished !== publishedAt) location.reload()
      return
    }
    const config = preview ? draft : published
    if (!config?.courses.length) {
      $('notice').textContent = preview ? '请先添加课程并保存草稿。' : '新课表正在安排中，发布后可在这里查看。'
    } else {
      setup(config)
      actions.hidden = false
      $('notice').hidden = !preview
      $('notice').textContent = '教务预览 · 仅登录后可见'
      $('notice').className = 'previewNotice'
      document.querySelector('main').hidden = false
    }
    lastPublished = publishedAt
  } catch (error) {
    if (lastPublished === undefined) $('notice').textContent = preview ? '请先登录课表管理，再预览草稿。' : '课表暂时无法加载，请稍后刷新。'
  } finally {
    loading = false
  }
}
if(offline){
  setup(JSON.parse($('data').textContent))
  actions.hidden=false
  $('notice').hidden=true
  document.querySelector('main').hidden=false
}else loadSchedule()
if (!offline && !preview) {
  setInterval(loadSchedule, 30000)
  document.addEventListener('visibilitychange', loadSchedule)
  window.addEventListener('pageshow', loadSchedule)
}
