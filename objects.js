window.objectsView = (view,root,data,range,unit) => {
  const book=view==='planner', compact=innerWidth<700
  const dateText=date=>date.toLocaleDateString('en-US',{month:'short',year:'numeric',day:'numeric'})
  const label=['Weight','Body fat']
  const keys=['weight','fat']
  const readout=k=>{
    const key=keys[k], value=reading(key)
    return `<div class="obj-reading obj-k${k}"><span>${label[k]} <small>${change(key)}${k?'%':' '+unit}</small></span><b>${value}<em>${value==='—'?'':k?'%':unit}</em></b>${records(key)}</div>`
  }
  const dates=`<div class="obj-dates"><span>${dateText(data[0].date)}</span><span>${dateText(axisEnd())}</span></div>`
  const paper=k=>`<section class="obj-page obj-k${k}">${readout(k)}<div class="obj-graph"></div>${dates}</section>`
  root.innerHTML=book?`<div class="obj obj-cover">${chartHeader()}<div class="obj-spread">${paper(0)}${paper(1)}<div class="obj-rings">${'<i></i>'.repeat(compact?7:11)}</div></div></div>`:
    `<div class="obj obj-film">${chartHeader()}
    <article><div class="obj-focus">＋</div><div class="obj-graph"></div>${readout(0)}${readout(1)}${dates}</article></div>`
  root.querySelectorAll('.obj-graph').forEach((graph,n)=>{
    const w=graph.clientWidth,h=graph.clientHeight,pad=book?10:compact?15:36
    const layers=keys.map((key,k)=>{
      if(book && k!==n)return ''
      const [min,max]=valueRange(key)
      const place=r=>{
        const y=(max-r[key])/(max-min||1)
        return [pad+datePosition(r.date)*(w-2*pad),book?12+(h-24)*y:h*(.32+.16*k+.2*y)]
      }
      const points=[], target=place(goal)
      data.forEach((r,i)=>{
        if(r[key]===null)return
        points.push([...place(r),i])
      })
      return `<g class="obj-k${k}" stroke="currentColor"><polyline points="${points.map(([x,y])=>x+','+y).join(' ')}" stroke-linejoin="round" stroke-width="${compact?1.7:2.4}" fill="none"/>${goalMark(`M${points.at(-1).slice(0,2)}L${target}`,target,'currentColor')}${points.map(([x,y,i])=>`<circle data-index="${i}" cx="${x}" cy="${y}" r="${i===data.length-1?6:compact?1.6:2.7}" fill="${book?'#fff8ed':'var(--mantle)'}" stroke-width="1.6"/>`).join('')}</g>`
    }).join('')
    graph.innerHTML=`<svg width="${w}" height="${h}">${layers}</svg>`
  })
}
