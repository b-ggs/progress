function transitionHorizon(canvas,city,target){
  cancelAnimationFrame(canvas.frame)
  canvas.light ??= target
  // Keep the last frame time across new targets so fast scrubbing can't stall the sky.
  canvas.lastFrame ??= performance.now()
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
  function tick(now){
    if(!canvas.isConnected) return
    // Cap slow frames so a hitch doesn't show up as a jump in daylight.
    const elapsed=Math.min(32,Math.max(0,now-canvas.lastFrame))
    const remaining=(target-canvas.light)*Math.exp(-elapsed/150)
    const settled=reducedMotion || Math.abs(remaining)<.002
    canvas.light=settled?target:target-remaining
    canvas.lastFrame=settled?null:now
    const scene=canvas.parentElement
    scene.classList.toggle('night',canvas.light<.16)
    scene.classList.toggle('dawn',canvas.light>=.16 && canvas.light<.36)
    paintHorizon(canvas,city,canvas.light)
    if(!settled) canvas.frame=requestAnimationFrame(tick)
  }
  canvas.frame=requestAnimationFrame(tick)
}

window.horizonView = (view,root,data,range,unit)=>{
  const weights=allRows.map(row=>row.kg)
  const high=Math.max(...weights), low=Math.min(...weights)
  const light=high===low ? .5 : (high-currentRow().kg)/(high-low)
  const keys=['weight','fat']
  const readings=keys.map((key,k)=>`
    <section class="${key}">
      <div>${k?'Body fat':'Weight'} <span>${change(key)}${k?'%':' '+unit}</span></div>
      <strong>${reading(key)}<small>${k?'%':unit}</small></strong>
      ${records(key)}
    </section>`).join('')
  const canvas=root.querySelector('.horizon canvas') || document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  root.innerHTML=`<div class="horizon">
    ${chartHeader()}
    <article>${readings}</article>
    <div class="horizon-chart"></div>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </div>`
  root.firstElementChild.prepend(canvas)
  transitionHorizon(canvas,view==='cityscape',light)

  const chart=root.querySelector('.horizon-chart')
  const w=chart.clientWidth, h=chart.clientHeight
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
