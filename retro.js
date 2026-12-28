window.retroView=(view,root,data,range,unit)=>{
  const phone=innerWidth<=720
  const metrics=['weight','fat'].map((key,k)=>{
    const value=reading(key)
    return `<section><label><b>${k?'Body fat':'Weight'}</b></label>
      <strong>${value}<small>${value==='—'?'':k?'%':unit}</small></strong>
      <em>${change(key)}${k?'%':' '+unit}</em>
      ${records(key)}
      <div class="rt-line"></div></section>`
  }).join('')
  const axis=`<div class="rt-axis">${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>`
  root.innerHTML=`<div class="rt"><div class="rt-case">${chartHeader()}<article>${metrics}</article>${axis}</div></div>`
  const charts=root.querySelectorAll('.rt-line')
  for(const [k,key] of ['weight','fat'].entries()){
    const chart=charts[k]
    const w=chart.clientWidth,h=chart.clientHeight,pad=phone?9:20
    const pts=data.map((row,i)=>({x:pad+(w-2*pad)*datePosition(row.date),val:row[key],i})).filter(p=>p.val!==null)
    const [lo,hi]=valueRange(key)
    const y=v=>h*(.12+.75*(hi-v)/(hi-lo||1))
    const line=pts.map(p=>[p.x,y(p.val)])
    const target=[pad+(w-2*pad)*datePosition(goal.date),y(goal[key])]
    const color=k?'var(--r2)':'var(--r1)'
    let art=`<path d="${curve(line,true)}" fill="none" stroke="${color}" stroke-width="2"/>`
    art+=goalMark(`M${line.at(-1)}L${target}`,target,color,{shape:'<rect x="-4" y="-4" width="8" height="8"/>'})
    art+=line.map(([x,y],j)=>`<g transform="translate(${x} ${y})" data-index="${pts[j].i}" stroke="${color}" stroke-width="1.5" fill="var(--panel)"><rect x="-2" y="-2" width="4" height="4"/></g>`).join('')
    chart.innerHTML=`<svg width="${w}" height="${h}">${art}</svg>`
  }
}
