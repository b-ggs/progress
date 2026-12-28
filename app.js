const app = document.querySelector('#app')
const tip = document.querySelector('#tip')
const settings = document.querySelector('#settings')
const themes = {
  print:['Afterglow',drawView], neon:['Night Run',renderNeon],
  moire:['Forma',posterView],
  skyline:['Night Shift',placesView],
  strata:['Strata',prismView],
  cityscape:['Cityscape',horizonView], alpine:['Alpine Valley',horizonView],
  lighthouse:['Lighthouse',horizonView],
  halo:['Halo Works',horizonView], barefoot:['Barefoot',horizonView],
  cloudbreak:['Cloudbreak',horizonView], flyway:['Flyway',horizonView]
}
const ids = Object.keys(themes)
const formatDate = date => date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const periods = ['6M','1Y','All']
const historyRows = window.checkins.map(([date,kg,fat])=>({date:new Date(date+'T12:00:00'),kg,fat}))
const goal = {...window.goal,date:new Date(window.goal.date+'T12:00:00')}
const goalPending = goal.date>historyRows.at(-1).date
const storageKey = 'progress.preferences'
function preferences(){
  try { return JSON.parse(localStorage.getItem(storageKey)) || {} }
  catch { return {} }
}
const saved = preferences()
let theme = ids.includes(saved.theme) ? saved.theme : 'cityscape'
let unit = saved.unit==='kg' ? 'kg' : 'lb'
let range = periods.includes(saved.range) ? saved.range : 'All'
let daily = !!saved.daily
const favorites = new Set(saved.favorites?.filter(id=>ids.includes(id)))
const today = new Date().toDateString()
function save(){
  try { localStorage.setItem(storageKey, JSON.stringify({theme,unit,range,daily,today,favorites:[...favorites]})) }
  catch { /* Browsing with storage disabled still works for this visit. */ }
}
function shuffle(){
  const pool = favorites.size>1 ? [...favorites] : ids
  const choices = pool.filter(id=>id!==theme)
  return choices[Math.floor(Math.random()*choices.length)]
}
if(daily && saved.today!==today){
  theme=shuffle()
  save()
}

let data, selected, allRows
function loadRange(){
  allRows=historyRows.map(row=>({...row,weight:unit==='kg'?row.kg:row.kg/0.45359237}))
  goal.weight=unit==='kg'?goal.kg:goal.kg/0.45359237
  const start=new Date(allRows.at(-1).date)
  start.setMonth(start.getMonth()-(range==='6M'?6:12))
  data=range==='All'?allRows:allRows.filter(row=>row.date>=start)
  if(!selectableRows().some(row=>row.date===selected)) selected=data.at(-1).date
}
// The goal sits one step after the latest check-in.
function selectableRows(){
  return goalPending?[...data,goal]:data
}
function axisEnd(){
  return selectableRows().at(-1).date
}
function datePosition(date){
  return (date-data[0].date)/(axisEnd()-data[0].date)
}
function valueRange(key){
  const values=selectableRows().map(row=>row[key]).filter(value=>value!==null)
  return [Math.min(...values),Math.max(...values)]
}
function goalMark(path,[x,y],color,{halo='transparent'}={}){
  if(!goalPending) return ''
  return `<path d="${path}" fill="none" stroke="${halo}" stroke-width="5"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="5 5"/>
    <g data-index="${data.length}" transform="translate(${x} ${y})" fill="${halo}" stroke="${color}" stroke-width="2"><circle r="5"/></g>`
}
function timeTicks(){
  const count = innerWidth<480?2:innerWidth<900?4:6
  const start = data[0].date.getTime()
  const span = axisEnd()-start
  return Array.from({length:count+1},(_,i)=>{
    const date=new Date(start+span*i/count)
    const options=range==='All'?{month:'short',year:'numeric'}:{month:'short',day:'numeric'}
    return {position:i/count,label:date.toLocaleDateString('en-US',options)}
  })
}
function currentIndex(){
  return selectableRows().findIndex(row=>row.date===selected)
}
function currentRow(){
  return selectableRows()[currentIndex()]
}
function weightProgress(){
  const weights=allRows.map(row=>row.kg)
  const high=Math.max(...weights),low=Math.min(...weights)
  return high===low ? .5 : Math.max(0,Math.min(1,(high-currentRow().kg)/(high-low)))
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
reducedMotion.addEventListener('change',render)
function animateTheme(element,paint){
  const progress=weightProgress()
  app.firstElementChild.style.filter=`saturate(${.09+1.04*progress}) brightness(${.81+.21*progress})`
  function frame(now){
    if(!element.isConnected) return
    paint(now/1000,progress)
    if(!reducedMotion.matches) requestAnimationFrame(frame)
  }
  frame(reducedMotion.matches?0:performance.now())
}
function interpolate(row,key){
  const before=allRows.findLast(other=>other.date<row.date&&other[key]!==null)
  const after=allRows.find(other=>other.date>row.date&&other[key]!==null)
  if(!before||!after) return null
  return before[key]+(after[key]-before[key])*(row.date-before.date)/(after.date-before.date)
}
function formatReading(row,key){
  if(row[key]!==null) return row[key].toFixed(1)
  const estimate=interpolate(row,key)
  return estimate===null?'—':'~'+estimate.toFixed(1)
}
function reading(key){
  return formatReading(currentRow(),key)
}
function change(key){
  const row=currentRow(), first=data[0]
  const value=row[key]??interpolate(row,key)
  const start=first[key]??interpolate(first,key)
  if(value===null||start===null) return '—'
  const delta=value-start
  return (delta<0?'−':delta>0?'+':'')+Math.abs(delta).toFixed(1)
}
function records(key){
  const rows=allRows.filter(row=>row[key]!==null)
  const extremes=['low','high'].map((label,i)=>{
    const record=rows.reduce((a,b)=>(i?a[key]>b[key]:a[key]<b[key])?a:b)
    const value=record[key].toFixed(1)
    const text=`All-time ${label} · ${value}${key==='weight'?' '+unit:'%'} · ${formatDate(record.date)}`
    return `<span aria-label="${text}" title="${text}">${i?'↑':'↓'} ${value}</span>`
  })
  return `<div class="records">${extremes.join('')}</div>`
}
function chartHeader(){
  const i=currentIndex()
  return `<header class="chart-header">
    <button data-step="-1" aria-label="Previous check-in" ${i===0?'disabled':''}>‹</button>
    <button class="selected-date" data-step="latest" title="Return to latest check-in" aria-live="polite">${selected===goal.date?'Goal · ':''}${formatDate(selected)}</button>
    <button data-step="1" aria-label="Next check-in" ${i===selectableRows().length-1?'disabled':''}>›</button>
    <button class="configure" aria-label="Chart settings" aria-haspopup="dialog">
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h4m5 0h9"/>
        <circle cx="8.5" cy="6" r="2.3"/><circle cx="15.5" cy="12" r="2.3"/><circle cx="9.5" cy="18" r="2.3"/>
      </svg>
    </button></header>`
}
let positions=[]
function render(){
  tip.hidden=true
  const refocus=document.activeElement.matches('.configure')
  app.className=theme+(theme==='neon'?' plum':'')
  const draw=themes[theme][1]
  if(draw===renderNeon) draw(app,data,range,unit)
  else draw(theme,app,data,range,unit)
  const index=currentIndex()
  positions=Array.from(app.querySelectorAll('[data-index]'),el=>{
    const i=Number(el.dataset.index)
    el.classList.toggle('picked',i===index)
    const box=el.getBoundingClientRect()
    return {i,x:box.x+box.width/2,y:box.y+box.height/2+scrollY}
  })
  if(refocus) app.querySelector('.configure').focus({preventScroll:true})
}
let fading=false
let stale=false
async function crossfade(){
  if(!document.startViewTransition || reducedMotion.matches) return render()
  // Starting a transition cuts off the running one, so let it finish and then catch up.
  stale=true
  if(fading) return
  fading=true
  while(stale){
    stale=false
    await document.startViewTransition(render).finished
  }
  fading=false
}
function applySettings(next){
  if(next.theme===theme && next.range===range && next.unit===unit) return;
  ({theme,range,unit,selected}=next)
  loadRange()
  crossfade()
}
function select(index){
  const row=selectableRows()[index]
  if(!row || row.date===selected) return
  selected=row.date
  render()
}

app.onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  if(button.hasAttribute("data-index")) return select(Number(button.dataset.index))
  if(button.matches('.configure')) return openSettings()
  if(!button.dataset.step) return
  const step=button.dataset.step
  select(step==='latest'?data.length-1:currentIndex()+Number(step))
  if(!e.detail) app.querySelector(`[data-step="${step}"]`).focus()
}
function nearest(e){
  let best, distance=Infinity
  for(const point of positions){
    const d=Math.hypot(point.x-e.clientX,point.y-e.pageY)
    if(d<distance){best=point;distance=d}
  }
  return {best,distance}
}
let beforeGoal=null
function previewGoal(){
  tip.hidden=true
  if(selected===goal.date) return
  beforeGoal=selected
  select(data.length)
}
function endGoalPreview(){
  if(beforeGoal && selected===goal.date) select(data.findIndex(row=>row.date===beforeGoal))
  beforeGoal=null
}
let drag
function scrub(e){
  let closest=drag[0]
  for(const p of drag){
    if(Math.abs(p.x-e.clientX)<Math.abs(closest.x-e.clientX)) closest=p
  }
  select(closest.i)
}
let touchOrigin
let horizontalDrag=false
function lockScroll(e){
  if(!touchOrigin || e.touches.length>1) return
  const {clientX,clientY}=e.touches[0]
  horizontalDrag ||= Math.abs(clientX-touchOrigin.x)>Math.abs(clientY-touchOrigin.y)
  if(horizontalDrag && e.cancelable) e.preventDefault()
}
app.addEventListener('touchmove',lockScroll,{passive:false})
app.onpointerdown=e=>{
  beforeGoal=null
  if(!e.isPrimary||e.button!==0||e.target.closest('header')) return
  const {best,distance}=nearest(e)
  if(!best) return
  drag=positions
  touchOrigin={x:e.clientX,y:e.clientY}
  horizontalDrag=false
  // Rendering detaches the touched element, so its touchmove events stop bubbling to app.
  e.target.addEventListener('touchmove',lockScroll,{passive:false})
  app.setPointerCapture(e.pointerId)
  if(distance<18) select(best.i)
  else scrub(e)
}
app.onpointermove=e=>{
  if(drag && app.hasPointerCapture(e.pointerId)) return scrub(e)
  if(e.pointerType!=='mouse') return
  const {best,distance}=nearest(e)
  if(distance<=18 && best.i===data.length) return previewGoal()
  endGoalPreview()
  tip.hidden=distance>18
  if(tip.hidden) return
  const row=data[best.i]
  const fat=formatReading(row,'fat')
  tip.innerHTML=`<b>${formatDate(row.date)}</b><br>${row.weight.toFixed(1)} ${unit} · ${fat==='—'?'Body fat unrecorded':fat+'% body fat'}`
  tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,e.clientX-tip.offsetWidth/2))+'px'
  tip.style.top=(e.clientY>100?e.clientY-tip.offsetHeight-14:e.clientY+14)+'px'
}
app.onlostpointercapture=()=>{
  drag=null
  touchOrigin=null
}
app.onpointerleave=()=>{
  tip.hidden=true
  endGoalPreview()
}
window.onkeydown=e=>{
  if(settings.open) return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const dir=e.key==='ArrowLeft'?-1:1
    if(e.shiftKey){
      theme=ids[(ids.indexOf(theme)+dir+ids.length)%ids.length]
      save()
      render()
    } else select(currentIndex()+dir)
  }
  if(e.key==='Escape') select(data.length-1)
}
window.onresize=render
window.onscroll=()=>{tip.hidden=true}
loadRange()
render()
document.fonts.ready.then(render)

function openSettings(){
  tip.hidden=true
  const original={theme,range,unit,selected}
  let onlyFavorites=false
  const stars=new Set(favorites)
  function options(label,name,values,active){
    return `<fieldset><legend>${label}</legend><div>${Object.entries(values).map(([key,text])=>
      `<label><input type="radio" name="${name}" value="${key}" ${key===active?'checked':''}>${text}</label>`
    ).join('')}</div></fieldset>`
  }
  settings.innerHTML=`<form>
    <header><h2 id="settings-title">Chart settings</h2><button class="close" type="button" aria-label="Close settings">×</button></header>
    <div class="options">
      ${options('Date range','period',{'6M':'6 months','1Y':'1 year',All:'All time'},range)}
      ${options('Weight unit','weight',{lb:'Pounds',kg:'Kilograms'},unit)}
    </div>
    <div class="theme-tools"><h3>Theme</h3>
      <button type="button" class="favorites" aria-pressed="false">Favorites</button>
      <button type="button" class="random">Shuffle</button>
    </div>
    <div class="previews"></div>
    <footer><label><input type="checkbox" name="daily" ${daily?'checked':''}>Change theme daily</label>
    <button class="apply">Done</button></footer>
  </form>`
  // Load every theme's fonts up front so previews don't fade in with fallbacks.
  document.fonts.forEach(font=>font.load())
  const form=settings.querySelector('form')
  const list=settings.querySelector('.previews')
  const filter=settings.querySelector('.favorites')
  function update(){
    filter.setAttribute('aria-pressed',onlyFavorites)
    filter.disabled=!stars.size
    for(const card of list.children){
      const id=card.dataset.id
      card.hidden=onlyFavorites&&!stars.has(id)
      card.firstElementChild.setAttribute('aria-pressed',id===theme)
      card.lastElementChild.setAttribute('aria-pressed',stars.has(id))
      card.lastElementChild.textContent=stars.has(id)?'★':'☆'
    }
  }
  list.innerHTML=[theme,...ids.filter(id=>id!==theme)].map(id=>
    `<div data-id="${id}"><button class="preview" type="button"><img alt="" loading="lazy" src="previews/${id}.webp">${themes[id][0]}</button>
    <button type="button" class="star" aria-label="Favorite ${themes[id][0]}"></button></div>`
  ).join('')
  function preview(id){
    const values=new FormData(form)
    applySettings({theme:id,range:values.get('period'),unit:values.get('weight'),selected:original.selected})
    update()
  }
  form.onchange=()=>preview(theme)
  list.onclick=e=>{
    const button=e.target.closest('button')
    if(!button) return
    const id=button.parentElement.dataset.id
    if(button.classList.contains('star')){
      if(stars.has(id)) stars.delete(id)
      else stars.add(id)
      if(!stars.size) onlyFavorites=false
      update()
    }else preview(id)
  }
  filter.onclick=()=>{onlyFavorites=!onlyFavorites;update()}
  settings.querySelector('.random').onclick=()=>{
    const choices=(onlyFavorites?[...stars]:ids).filter(id=>id!==theme)
    preview(choices[Math.floor(Math.random()*choices.length)]||theme)
    list.querySelector('.preview[aria-pressed=true]').scrollIntoView({block:'center'})
  }
  settings.querySelector('.close').onclick=()=>settings.close()
  form.onsubmit=e=>{
    e.preventDefault()
    daily=new FormData(form).has('daily')
    favorites.clear()
    stars.forEach(id=>favorites.add(id))
    save()
    settings.close('done')
  }
  settings.onclose=()=>{
    app.querySelector('.configure').focus({preventScroll:true})
    if(settings.returnValue!=='done') applySettings(original)
  }
  settings.returnValue=''
  update()
  settings.showModal()
  settings.scrollTop=0
}
