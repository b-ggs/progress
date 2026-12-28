function curve(points,angular){
  let d = 'M'+points[0]
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i], [px,py]=points[i-1]
    const dx=(x-px)/3
    const before=points[i-2] || points[i-1], after=points[i+1] || points[i]
    d+=angular?` L${x} ${y}`:` C${px+dx} ${py+(y-before[1])/6} ${x-dx} ${y-(after[1]-py)/6} ${x} ${y}`
  }
  return d
}
function landscape(w,h){
  const stars=Array.from({length:115},(_,i)=>`<circle cx="${(i*391.7)%w}" cy="${(i*i*3.4)% (h*.46)}" r="${.45+i%4*.22}" opacity="${.24+i%6*.1}" fill="var(--stars,#ffebce)"/>`).join('')
  const mountains=['#bb6573','#894967','#512f55','#291f40','#17152c'].map((color,i)=>{
    const pts=Array.from({length:260},(_,j)=>{
      const x=j/259, y=.58+.079*i+.08*Math.sin(x*6+i*.75)+.037*Math.sin(x*19+i)+.006*Math.sin(x*81+i*7)+.003*Math.sin(j*23)
      return `${x*w},${y*h}`
    })
    return `<polygon fill="var(--ridge-${i},${color})" points="0,${h} ${pts.join(' ')} ${w},${h}"/>`
  }).join('')
  return `<svg class="terrain" width="${w}" height="${h}">${stars}<circle cx="${w*.75}" cy="${h*.56}" r="${Math.min(w*.17,h*.147)}" fill="var(--sun,#ffe2a0)"/>${mountains}</svg>`
}

function drawView(view,app,data,range,unit){
  const mobile=innerWidth<700
  const readings=['weight','fat'].map((key,k)=>`
    <div class="reading r${k}"><div class="value">${reading(key)}<sup>${k?'%':unit}</sup></div>
    <div class="caption">${k?'Body fat':'Weight'} <span>${change(key)}${k?'%':' '+unit}</span></div>
    ${records(key)}</div>`).join('')
  app.innerHTML=`<section class="study">${chartHeader()}
    <div class="plot">${readings}</div><div class="months"></div></section>`
  const plot=app.querySelector('.plot')
  const w=plot.clientWidth,h=plot.clientHeight
  const pad=mobile?23:w*.047
  const summit=view==='summit',print=view==='print'
  if(summit) app.querySelector('.study').insertAdjacentHTML('afterbegin',landscape(w,app.offsetHeight))
  const dates=timeTicks().map(({position,label})=>`<span style="left:${pad+(w-2*pad)*position}px">${label}</span>`)
  app.querySelector('.months').innerHTML=dates.join('')
  let paths='',nodes=''
  for(const [k,key] of ['weight','fat'].entries()){
    const indices=data.map((_,i)=>i).filter(i=>data[i][key]!==null)
    const values=indices.map(i=>data[i][key])
    const [min,max]=valueRange(key)
    const amplitude=summit ? .29 : .175
    const start=summit ? (mobile ? .48 : .41) : .32
    const place=(date,v)=>[pad+(w-2*pad)*datePosition(date),h*(start+k*.16+amplitude*(max-v)/(max-min))]
    const points=values.map((v,i)=>place(data[indices[i]].date,v))
    const target=place(goal.date,goal[key])
    const d=curve(points)
    const color=k?'var(--b)':'var(--a)'
    const echoes=print?Array.from({length:17},(_,i)=>`<path d="${curve(points.map(([px,py],j)=>[px,py+(i+1)*h*.004*Math.cos(j*.75+k)]))}" stroke-width=".65" opacity=".47"/>`).join(''):''
    paths+=`<g stroke="${color}" fill="none">${echoes}<path d="${d}" stroke-width="${print?1.8:summit?2:4}" stroke-linejoin="round"/></g>`
    nodes+=goalMark(`M${points.at(-1)}L${target}`,target,color)
    nodes+=points.map(([px,py],i)=>`<g data-index="${indices[i]}" transform="translate(${px} ${py})" style="color:${color}">
      <circle r="${data.length>30?5:Math.min(17,(w-2*pad)/(data.length-1)/2)}" fill="transparent"/>
      ${i===points.length-1?'<circle r="12" stroke="currentColor" fill="none"/>':''}
      <circle class="point" r="${data.length>30?(mobile?1.9:3):print?4:6}" fill="${i===points.length-1||summit?'currentColor':'var(--paper)'}" stroke="currentColor" stroke-width="${print?1.5:3}"/></g>`).join('')
  }
  plot.insertAdjacentHTML('afterbegin',`<svg class="lines" width="${w}" height="${h}">${paths}${nodes}</svg>`)

}
