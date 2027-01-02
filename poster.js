function posterView(view,root,data,range,unit){
  const phone=innerWidth<700
  const metrics=['weight','fat'].map((key,k)=>{
    return `<section><strong>${reading(key)}<sup>${k?'%':unit}</sup></strong>
      <span>${readingLabel(key)}　${change(key)}${k?'%':' '+unit}</span>${records(key)}</section>`
  }).join('')
  root.innerHTML=`<div class="poster">${chartHeader()}
    <article><canvas aria-hidden="true"></canvas>${metrics}</article>
    <footer><div>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>
    </footer></div>`
  const area=root.querySelector('article')
  const w=area.clientWidth,h=area.clientHeight,pad=phone?22:w*.045
  const targets=[]
  const series=['weight','fat'].map((key,k)=>{
    const rows=data.map((row,i)=>({i,x:pad+datePosition(row.date)*(w-pad*2),v:row[key]})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const start=(phone?.45:.4)+k*.23
    const y=v=>h*(start+.24*(high-v)/(high-low))
    targets.push([pad+datePosition(goal.date)*(w-pad*2),y(goal[key])])
    return rows.map(({x,v,i})=>({x,i,y:y(v)}))
  })
  let art=''
  series.forEach((points,k)=>{
    const d=curve(points.map(p=>[p.x,p.y]))
    const color=k?'var(--periwinkle)':'var(--apricot)'
    art+=`<path d="${d}" stroke="${color}" stroke-width="2"/>`
    art+=goalMark(`M${points.at(-1).x} ${points.at(-1).y}L${targets[k]}`,targets[k],color)
    art+=points.map(({x,y,i})=>`<g data-index="${i}" transform="translate(${x} ${y})" style="color:${color}">
      <circle r="${phone?2:3}" stroke="currentColor" stroke-width="2" fill="var(--crust)"/></g>`).join('')
  })
  const canvas=area.querySelector('canvas')
  canvas.insertAdjacentHTML('afterend',`<svg width="${w}" height="${h}" fill="none" stroke-linecap="round">${art}</svg>`)
  drawFolds(canvas,w,h,series)
}

let foldTime=0,lastFoldPaint=0
function drawFolds(canvas,w,h,[weights,fat]){
  const weight=weights.filter(({x})=>x>=fat[0].x&&x<=fat.at(-1).x)
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale
  canvas.height=h*scale
  const ctx=canvas.getContext('2d')
  ctx.scale(scale,scale)
  ctx.lineWidth=.9
  const styles=getComputedStyle(canvas)
  const apricot=styles.getPropertyValue('--apricot'),periwinkle=styles.getPropertyValue('--periwinkle')
  const random=sceneTools.randomizer(71)
  const strands=Array.from({length:53},(_,i)=>{
    const v=(i+1)/54
    const strength=i%7===3?1.2:.04+.85*random()**1.5
    return {v,strength,slack:.6+random()*.6,span:Math.sin(v*Math.PI),ink:`color-mix(in srgb,${apricot},${periwinkle} ${v*100}%)`}
  })
  // Interpolate missing body fat check-ins along the lower edge.
  const lower=weight.map(({x})=>{
    const j=fat.findIndex(point=>point.x>=x)
    const right=fat[j]
    if(right.x===x) return right.y
    const left=fat[j-1]
    return left.y+(right.y-left.y)*(x-left.x)/(right.x-left.x)
  })
  animateTheme(canvas,(time,progress)=>{
    ctx.clearRect(0,0,w,h)
    const severity=sceneTools.severity(progress)
    const lift=(.38+.62*progress)*(1-.94*severity)**1.7
    const tear=sceneTools.clamp((severity-.28)/.72)
    // Advance from the last frame so changing speed never jumps the folds ahead.
    foldTime=reducedMotion.matches?0:foldTime+(time-lastFoldPaint)*(1-.64*severity)
    lastFoldPaint=time
    for(const {v,strength,slack,span,ink} of strands){
      const opacity=sceneTools.clamp(1+(strength-severity)*7)
      if(!opacity) continue
      const ys=weight.map(({x,y},i)=>{
        const phase=x/w*11+v*1.4-foldTime*.91
        const bend=Math.sin(phase)*.17+Math.sin(phase*1.5-v*4+foldTime*2.1)*.045
        const sag=severity*slack*v*(1-v)*(.42-.34*Math.cos(x/w*12))
        // Keep the woven lines inside the two measured edges.
        const gap=lower[i]-y
        return y+gap*(.05+.9*(v+sag+span*bend*lift))
      })
      ctx.strokeStyle=ink
      ctx.globalAlpha=(.38+.13*Math.cos(11*v-foldTime*1.3)+.11*progress)*opacity
      ctx.setLineDash(tear?[w*(.24+v*.18),w*.13*tear*slack]:[])
      ctx.beginPath()
      ctx.moveTo(weight[0].x,ys[0])
      for(let i=1;i<weight.length;i++){
        const x=weight[i].x,px=weight[i-1].x,dx=(x-px)/3
        const y=ys[i],py=ys[i-1]
        ctx.bezierCurveTo(px+dx,py+(y-(ys[i-2]??py))/6,x-dx,y-((ys[i+1]??y)-py)/6,x,y)
      }
      ctx.stroke()
    }
  })
}
