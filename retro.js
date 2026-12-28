window.retroView=(view,root,data,range,unit)=>{
  const mac=view==='mac', radio=view==='radio', phone=innerWidth<=720
  const metrics=['weight','fat'].map((key,k)=>{
    const value=reading(key)
    return `<section><label><b>${k?'Body fat':'Weight'}</b></label>
      <strong>${value}<small>${value==='—'?'':k?'%':unit}</small></strong>
      <em>${change(key)}${k?'%':' '+unit}</em>
      ${records(key)}
      ${mac?'<div class="rt-line"></div>':''}</section>`
  }).join('')
  const axis=`<div class="rt-axis">${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>`
  root.innerHTML=`<div class="rt"><div class="rt-case">${chartHeader()}<article>${metrics}${mac?'':'<div class="rt-line"></div>'}</article>${axis}${!mac&&!radio?'<aside>✦</aside>':''}</div></div>`
  const charts=root.querySelectorAll('.rt-line')
  for(const chart of charts){
    const w=chart.clientWidth,h=chart.clientHeight,pad=phone?9:20
    let art=''
    if(radio){
      for(let j=0;j<=100;j++){
        const x=pad+(w-2*pad)*j/100
        const l=j%10===0?17:j%5===0?12:6
        art+=`<path d="M${x} 0v${l} M${x} ${h}v-${l}" stroke="#ebc88f" opacity=".8"/>`
      }
      art+=`<path d="M${w*.74} 0v${h}" stroke="#f67970" stroke-width="2"/>`
    }
    for(const [k,key] of ['weight','fat'].entries()){
      if(mac && charts[k]!==chart) continue
      const pts=data.map((row,i)=>({x:pad+(w-2*pad)*datePosition(row.date),val:row[key],i})).filter(p=>p.val!==null)
      const [lo,hi]=valueRange(key)
      const y=v=>h*((mac?.12:.11+.425*k)+(mac?.75:.35)*(hi-v)/(hi-lo||1))
      const line=pts.map(p=>[p.x,y(p.val)])
      const target=[pad+(w-2*pad)*datePosition(goal.date),y(goal[key])]
      const color=k?'var(--r2)':'var(--r1)'
      art+=`<path d="${curve(line,mac)}" fill="none" stroke="${color}" stroke-width="${mac?2:2.4}"/>`
      art+=goalMark(`M${line.at(-1)}L${target}`,target,color,mac?{shape:'<rect x="-4" y="-4" width="8" height="8"/>'}:{})
      art+=line.map(([x,y],j)=>`<g transform="translate(${x} ${y})" data-index="${pts[j].i}" stroke="${color}" stroke-width="1.5" fill="var(--panel)">${mac?'<rect x="-2" y="-2" width="4" height="4"/>':`<circle r="${j===line.length-1?6:phone?1.8:3}"/>`}</g>`).join('')
    }
    chart.innerHTML=`<svg width="${w}" height="${h}">${art}</svg>`
  }
}
