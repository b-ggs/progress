const horizonScenes={
  cityscape:{paint:(ctx,t,frame,time)=>paintHorizon(ctx,true,t,time),focus:.5,night:.35,header:.39,chart:.34,dates:.33,moving:true},
  alpine:{paint:(ctx,t,frame,time)=>paintHorizon(ctx,false,t,time),focus:.5,night:.35,header:.39,chart:.34,dates:.33,moving:true},
  lighthouse:{paint:paintLighthouse,focus:.92,night:.53,header:.58,chart:.47,dates:.4,moving:true}
}
function paintScene(canvas,scene,light,time){
  const ratio=Math.min(devicePixelRatio,2)
  const w=Math.round(canvas.clientWidth*ratio)
  const h=Math.round(canvas.clientHeight*ratio)
  if(canvas.width!==w) canvas.width=w
  if(canvas.height!==h) canvas.height=h
  const ctx=canvas.getContext('2d')
  if(!scene.moving) return scene.paint(ctx,light)
  scene.paint(ctx,light,sceneTools.frame(ctx,scene.focus),time)
}
function transitionHorizon(canvas,view,target){
  const scene=horizonScenes[view]
  cancelAnimationFrame(canvas.frame)
  canvas.light ??= target
  // Keep the last frame time across new targets so fast scrubbing can't stall the scene.
  canvas.lastFrame ??= performance.now()
  const moving=scene.moving && !reducedMotion.matches
  const cityDesktop=view==='cityscape' && innerWidth>=700 && innerHeight>=560
  let lastPaint=-Infinity
  function tick(now){
    if(!canvas.isConnected) return
    if(moving && canvas.light===target && now-lastPaint<32){
      canvas.frame=requestAnimationFrame(tick)
      return
    }
    lastPaint=now
    // Cap slow frames so a hitch doesn't show up as a jump in the scene.
    const elapsed=Math.min(32,Math.max(0,now-canvas.lastFrame))
    const remaining=(target-canvas.light)*Math.exp(-elapsed/150)
    const settled=reducedMotion.matches || Math.abs(remaining)<1e-6
    const running=moving || !settled
    canvas.light=settled?target:target-remaining
    canvas.lastFrame=running?now:null
    const {classList}=canvas.parentElement
    classList.toggle('night',canvas.light<scene.night)
    classList.toggle('dark-header',canvas.light<scene.header)
    classList.toggle('dark-chart',canvas.light<(cityDesktop?.37:scene.chart))
    classList.toggle('dark-dates',canvas.light<(cityDesktop?.36:scene.dates))
    paintScene(canvas,scene,canvas.light,moving?now/1000:3)
    if(running) canvas.frame=requestAnimationFrame(tick)
  }
  canvas.frame=requestAnimationFrame(tick)
}

window.horizonView = (view,root,data,range,unit)=>{
  const canvas=root.querySelector('.horizon > canvas') || document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  renderHorizon(view,root,data,unit,canvas)
  transitionHorizon(canvas,view,sceneProgress())
}

function renderHorizon(view,root,data,unit,scene){
  const keys=['weight','fat']
  const readings=keys.map((key,k)=>`
    <section class="${key}">
      <div>${readingLabel(key)} <span>${change(key)}${k?'%':' '+unit}</span></div>
      <strong>${reading(key)}<small>${k?'%':unit}</small></strong>
      ${records(key)}
    </section>`).join('')
  root.innerHTML=`<div class="horizon">
    ${chartHeader()}
    <article>${readings}</article>
    <div class="horizon-chart"></div>
    <footer></footer>
  </div>`
  root.firstElementChild.prepend(scene)

  const chart=root.querySelector('.horizon-chart')
  const w=chart.clientWidth, h=chart.clientHeight
  const ticks=timeTicks(view==='lighthouse' || innerHeight<560?w:innerWidth)
  root.querySelector('footer').innerHTML=ticks.map(t=>`<span>${t.label}</span>`).join('')
  let paths='',nodes=''
  for(const [k,key] of keys.entries()){
    const rows=data.map((row,i)=>({i,date:row.date,value:row[key]})).filter(row=>row.value!==null)
    if(!rows.length) continue
    const [min,max]=valueRange(key)
    const place=(date,value)=>[
      w*datePosition(date),
      h*(k*.37+.63*(max-value)/(max-min||1))
    ]
    const points=rows.map(row=>place(row.date,row.value))
    const target=place(goal.date,goal[key])
    paths+=`<path class="${key}" d="${curve(points)}" fill="none" stroke="currentColor" stroke-width="2.5"/>`
    nodes+=goalMark(`M${points.at(-1)}L${target}`,target,`var(--${key})`)
    nodes+=points.map(([x,y],i)=>`<g class="${key}" data-index="${rows[i].i}" transform="translate(${x} ${y})">
      <circle r="${data.length>30?2.5:4}" fill="currentColor"/>
    </g>`).join('')
  }
  chart.innerHTML=`<svg width="${w}" height="${h}">${paths}${nodes}</svg>`
}
