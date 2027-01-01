const app = document.querySelector('#app')
const settings = document.querySelector('#settings')
const themes = {
  afterglow:['Afterglow',drawView], neon:['Night Run',renderNeon],
  moire:['Forma',posterView],
  skyline:['Night Shift',placesView],
  strata:['Strata',prismView],
  cityscape:['Cityscape',horizonView], alpine:['Alpine Valley',horizonView],
  lighthouse:['Lighthouse',horizonView],
  nice:['Nice',niceView],
  villefranche:['Villefranche-sur-Mer',villefrancheView]
}
const ids = Object.keys(themes).sort((a,b)=>themes[a][0].localeCompare(themes[b][0]))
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
let unit = saved.unit==='kg' ? 'kg' : 'lb'
let range = periods.includes(saved.range) ? saved.range : 'All'
let daily = !!saved.daily
let defaultTheme = ids.includes(saved.defaultTheme) ? saved.defaultTheme : null
let theme = ids.includes(saved.theme) ? saved.theme : 'cityscape'
if(defaultTheme && !daily) theme=defaultTheme
const today = new Date().toDateString()
function save(){
  try { localStorage.setItem(storageKey, JSON.stringify({theme,defaultTheme,unit,range,daily,today})) }
  catch { /* Browsing with storage disabled still works for this visit. */ }
}
function randomTheme(){
  const choices = ids.filter(id=>id!==theme)
  return choices[Math.floor(Math.random()*choices.length)]
}
if(daily && saved.today!==today){
  theme=randomTheme()
  save()
}

let data, selected, allRows
// The check-in under the mouse, shown in place of the selected one.
let hovered=null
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
    <g data-index="${data.length}" transform="translate(${x} ${y})" style="color:${color}" fill="${halo}" stroke="${color}" stroke-width="2"><circle r="5"/></g>`
}
function timeTicks(width=innerWidth){
  const count = width<480?2:width<900?4:6
  const start = data[0].date.getTime()
  const span = axisEnd()-start
  return Array.from({length:count+1},(_,i)=>{
    const date=new Date(start+span*i/count)
    const options=range==='All'?{month:'short',year:'numeric'}:{month:'short',day:'numeric'}
    return {position:i/count,label:date.toLocaleDateString('en-US',options)}
  })
}
function currentIndex(){
  const shown=hovered??selected
  return selectableRows().findIndex(row=>row.date===shown)
}
function currentRow(){
  return selectableRows()[currentIndex()]
}
function fatMass(row){
  // A new check-in without body fat has nothing to interpolate to, so use the last reading.
  const fat=row.fat ?? interpolate(row,'fat') ?? allRows.findLast(other=>other.fat!==null).fat
  return row.kg*fat/100
}
// Where the shown check-in falls between the most (0) and least (1) fat mass on record.
// Cubing keeps 25% body fat and up gloomy, saving the nicest scenes for the leanest check-ins.
function sceneProgress(){
  const masses=allRows.map(fatMass)
  const high=Math.max(...masses),low=Math.min(...masses)
  return high===low ? .5 : Math.max(0,Math.min(1,(high-fatMass(currentRow()))/(high-low)))**3
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
reducedMotion.addEventListener('change',render)
// Keep the displayed progress across chart rebuilds, including rapid hover changes.
let displayedProgress,progressTime
function transitionProgress(element,paint){
  const target=sceneProgress()
  if(displayedProgress===undefined || reducedMotion.matches) displayedProgress=target
  let previous
  function frame(now){
    if(!element.isConnected) return
    const elapsed=Math.max(0,Math.min(32,now-(progressTime??now)))
    progressTime=now
    const remaining=(target-displayedProgress)*Math.exp(-elapsed/180)
    displayedProgress=Math.abs(remaining)<1e-6?target:target-remaining
    paint(reducedMotion.matches?0:now/1000,displayedProgress,previous!==displayedProgress)
    previous=displayedProgress
    if(!reducedMotion.matches) requestAnimationFrame(frame)
  }
  frame(progressTime??performance.now())
}
function animateTheme(element,paint){
  const scene=app.firstElementChild
  transitionProgress(element,(time,score,changed)=>{
    const progress=sceneTools.evenPace(score)
    if(changed) scene.style.filter=`saturate(${.09+1.04*progress}) brightness(${.81+.21*progress})`
    paint(time,progress,changed)
  })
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
  const row=currentRow()
  const value=formatReading(row,key)
  return row===goal?`<span class="goal-value">${value}</span>`:value
}
function readingLabel(key){
  if(currentRow()===goal) return key==='weight'?'Goal weight':'Goal body fat'
  return key==='weight'?'Weight':'Body fat'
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
  const {date}=currentRow()
  return `<header class="chart-header">
    <button data-step="-1" aria-label="Previous check-in" ${i===0?'disabled':''}>‹</button>
    <button class="selected-date" data-step="latest" title="Return to latest check-in" aria-live="polite">${formatDate(date)}</button>
    <button data-step="1" aria-label="Next check-in" ${i===selectableRows().length-1?'disabled':''}>›</button>
    <button class="configure" aria-label="Chart settings" aria-haspopup="dialog">
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
        <path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h4m5 0h9"/>
        <circle cx="8.5" cy="6" r="2.3"/><circle cx="15.5" cy="12" r="2.3"/><circle cx="9.5" cy="18" r="2.3"/>
      </svg>
    </button></header>`
}
function markPicked(node){
  if(!node.matches('svg *')) return
  // Draw it above the neighboring nodes.
  node.parentNode.append(node)
  node.insertAdjacentHTML('beforeend','<circle class="marker-ring" r="11"/><circle class="marker-dot" r="6"/>')
}
let positions=[]
function render(){
  const refocus=document.activeElement.matches('.configure')
  if(!app.classList.contains(theme)){
    displayedProgress=undefined
    progressTime=undefined
  }
  app.className=theme+(theme==='neon'?' plum':'')
  const draw=themes[theme][1]
  if(draw===renderNeon) draw(app,data,range,unit)
  else draw(theme,app,data,range,unit)
  const index=currentIndex()
  positions=Array.from(app.querySelectorAll('[data-index]'),el=>{
    const i=Number(el.dataset.index)
    el.classList.toggle('picked',i===index)
    if(i===index) markPicked(el)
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
  if(!row) return
  const shown=currentRow().date
  selected=row.date
  hovered=null
  if(row.date!==shown) render()
}

app.onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  if(button.hasAttribute("data-index")){
    // Pointer down already selected the hovered check-in.
    if(!hovered) select(Number(button.dataset.index))
    return
  }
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
function closestByX(points,x){
  return points.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a)
}
function overChart(e){
  if(e.target.closest('header')) return false
  const margin=40
  const xs=positions.map(point=>point.x),ys=positions.map(point=>point.y)
  return e.clientX>=Math.min(...xs)-margin && e.clientX<=Math.max(...xs)+margin
    && e.pageY>=Math.min(...ys)-margin && e.pageY<=Math.max(...ys)+margin
}
function hover(e){
  if(!overChart(e)) return endHover()
  const {date}=selectableRows()[closestByX(positions,e.clientX).i]
  const shown=currentRow().date
  hovered=date
  if(date!==shown) render()
}
function endHover(){
  const shown=currentRow().date
  hovered=null
  if(selected!==shown) render()
}
let drag
function scrub(e){
  select(closestByX(drag,e.clientX).i)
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
  if(!e.isPrimary||e.button!==0||e.target.closest('header')) return
  if(e.pointerType==='mouse'){
    hover(e)
    selected=hovered??selected
    return
  }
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
  if(e.pointerType==='mouse') hover(e)
}
app.onlostpointercapture=()=>{
  drag=null
  touchOrigin=null
}
app.onpointerleave=endHover
window.onkeydown=e=>{
  if(settings.open) return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const dir=e.key==='ArrowLeft'?-1:1
    if(e.shiftKey){
      theme=ids[(ids.indexOf(theme)+dir+ids.length)%ids.length]
      save()
      render()
    } else {
      endHover()
      select(currentIndex()+dir)
    }
  }
  if(e.key==='Escape') select(data.length-1)
}
window.onresize=render
loadRange()
render()
document.fonts.ready.then(render)

function openSettings(){
  endHover()
  const original={theme,range,unit,selected}
  let starred=defaultTheme
  function options(label,name,values,active){
    return `<fieldset><legend>${label}</legend><div>${Object.entries(values).map(([key,text])=>
      `<label><input type="radio" name="${name}" value="${key}" ${key===active?'checked':''}>${text}</label>`
    ).join('')}</div></fieldset>`
  }
  settings.innerHTML=`<form>
    <header><h2 id="settings-title">Chart settings</h2><button class="close" aria-label="Close settings">×</button></header>
    <div class="options">
      ${options('Date range','period',{'6M':'6 months','1Y':'1 year',All:'All time'},range)}
      ${options('Weight unit','weight',{lb:'Pounds',kg:'Kilograms'},unit)}
    </div>
    <div class="theme-tools"><h3>Theme</h3>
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
  function update(){
    for(const card of list.children){
      const {id}=card.dataset
      const [previewButton,star]=card.children
      previewButton.setAttribute('aria-pressed',id===theme)
      star.setAttribute('aria-pressed',id===starred)
      star.textContent=id===starred?'★':'☆'
    }
  }
  list.innerHTML=ids.map(id=>
    `<div data-id="${id}"><button class="preview" type="button"><img alt="" loading="lazy" src="previews/${id}.webp">${themes[id][0]}</button>
    <button type="button" class="star" title="Default theme" aria-label="Use ${themes[id][0]} as the default theme"></button></div>`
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
    const {id}=button.parentElement.dataset
    if(button.classList.contains('star')){
      starred=starred===id?null:id
      update()
    }else preview(id)
  }
  settings.querySelector('.random').onclick=()=>{
    const cards=[...list.children]
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[cards[i],cards[j]]=[cards[j],cards[i]]
    }
    list.append(...cards)
    preview(randomTheme())
    list.querySelector('.preview[aria-pressed=true]').scrollIntoView({block:'center'})
  }
  form.onsubmit=e=>{
    e.preventDefault()
    daily=new FormData(form).has('daily')
    defaultTheme=starred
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
