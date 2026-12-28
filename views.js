function curve(points,angular,samples){
  let d = 'M'+points[0]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i], [px,py]=points[i-1]
    const dx=(x-px)/3
    const before=points[i-2] || points[i-1], after=points[i+1] || points[i]
    const a=py+(y-before[1])/6, b=y-(after[1]-py)/6
    d+=angular?` L${x} ${y}`:` C${px+dx} ${a} ${x-dx} ${b} ${x} ${y}`
    if(samples){
      const steps=Math.ceil(Math.hypot(x-px,y-py)/3)
      for(let j=1;j<=steps;j++){
        const t=j/steps,u=1-t
        samples.push([px+(x-px)*t,u*u*u*py+3*u*t*(u*a+t*b)+t*t*t*y])
      }
    }
  }
  return d
}

let afterglowStart
function drawView(view,app,data,range,unit){
  if(!app.querySelector('.waves')) afterglowStart=performance.now()
  const weights=allRows.map(row=>row.kg)
  const high=Math.max(...weights),low=Math.min(...weights)
  const progress=Math.max(0,Math.min(1,(high-currentRow().kg)/(high-low || 1)))
  const ink=(cold,warm)=>`color-mix(in srgb, ${cold}, ${warm} ${progress*100}%)`
  const mobile=innerWidth<700
  const readings=['weight','fat'].map((key,k)=>`
    <div class="reading r${k}"><div class="value">${reading(key)}<sup>${k?'%':unit}</sup></div>
    <div class="caption">${k?'Body fat':'Weight'} <span>${change(key)}${k?'%':' '+unit}</span></div>
    ${records(key)}</div>`).join('')
  app.innerHTML=`<section class="study" style="
    --paper:${ink('#202125','#2b152e')};--type:${ink('#d4d4d4','#ffe1ec')};
    --a:${ink('#ccc5c6','#ffaccd')};--b:${ink('#acc1c2','#75efeb')}">${chartHeader()}
    <div class="plot">${readings}</div><div class="months"></div></section>`
  const plot=app.querySelector('.plot')
  const w=plot.clientWidth,h=plot.clientHeight
  const pad=mobile?23:w*.047
  const dates=timeTicks().map(({position,label})=>`<span style="left:${pad+(w-2*pad)*position}px">${label}</span>`)
  app.querySelector('.months').innerHTML=dates.join('')
  const bands=[]
  let paths='',nodes=''
  for(const [k,key] of ['weight','fat'].entries()){
    const indices=data.map((_,i)=>i).filter(i=>data[i][key]!==null)
    const values=indices.map(i=>data[i][key])
    const [min,max]=valueRange(key)
    const place=(date,v)=>[pad+(w-2*pad)*datePosition(date),h*(.32+k*.16+.175*(max-v)/(max-min))]
    const points=values.map((v,i)=>place(data[indices[i]].date,v))
    const target=place(goal.date,goal[key])
    const samples=[points[0]]
    const d=curve(points,false,samples)
    bands.push(samples)
    const color=k?'var(--b)':'var(--a)'
    paths+=`<path d="${d}" stroke="${color}" fill="none" stroke-width="2" stroke-linejoin="round"/>`
    nodes+=goalMark(`M${points.at(-1)}L${target}`,target,color)
    nodes+=points.map(([px,py],i)=>`<g data-index="${indices[i]}" transform="translate(${px} ${py})" style="color:${color}">
      <circle r="${data.length>30?5:Math.min(17,(w-2*pad)/(data.length-1)/2)}" fill="transparent"/>
      ${i===points.length-1?'<circle r="12" stroke="currentColor" fill="none"/>':''}
      <circle class="point" r="${data.length>30?(mobile?1.9:3):4}" fill="${i===points.length-1?'currentColor':'var(--paper)'}" stroke="currentColor" stroke-width="1.5"/></g>`).join('')
  }
  plot.insertAdjacentHTML('afterbegin',`<canvas class="waves" aria-hidden="true"></canvas><svg class="lines" width="${w}" height="${h}">${paths}${nodes}</svg>`)
  drawWaves(plot,w,h,bands,[ink('#998e94','#ff4c94'),ink('#819294','#19ded7')])
}

function drawWaves(plot,w,h,bands,colors){
  const canvas=plot.querySelector('.waves')
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale
  canvas.height=h*scale
  const ctx=canvas.getContext('2d')
  ctx.scale(scale,scale)
  ctx.globalAlpha=.65
  ctx.lineWidth=.85

  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function paint(now){
    if(!canvas.isConnected) return
    const age=motion.matches?0:Math.max(0,(now-afterglowStart)/1000)
    const burst=motion.matches?0:Math.exp(-1.14*age)
    const phase=.62*age+8*(1-burst)
    ctx.clearRect(0,0,w,h)
    bands.forEach((points,k)=>{
      ctx.strokeStyle=colors[k]
      const z=k?-phase:phase
      for(let j=1;j<=21;j++){
        const q=j/21
        ctx.beginPath()
        for(const [x,y] of points){
          const u=x/w
          const wave=Math.sin(21*u+q*3-z+k)*Math.sin(8*u+z*.56)
            +.32*Math.sin(30*u+4*k-2*z+q)+burst*.6*Math.sin(44*u-2*z+q)
          const dy=h*.067*(1+burst*.72)*q*wave
          // Taper the opening swell before it reaches the readings.
          const room=dy>0?h*.69-y:y-h*.28
          ctx.lineTo(x,y+room*Math.tanh(dy/room))
        }
        ctx.stroke()
      }
    })
    if(!motion.matches) requestAnimationFrame(paint)
  }
  paint(performance.now())
}
