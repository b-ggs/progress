window.horizonView = (view,root,data,range,unit)=>{
  const weights=allRows.map(row=>row.kg)
  const high=Math.max(...weights), low=Math.min(...weights)
  const light=high===low ? .5 : (high-data[currentIndex()].kg)/(high-low)
  const keys=['weight','fat']
  const readings=keys.map((key,k)=>`
    <section class="${key}">
      <div>${k?'Body fat':'Weight'} <span>${change(key)} ${k?'pts':unit}</span></div>
      <strong>${reading(key)}<small>${k?'%':unit}</small></strong>
      ${records(key)}
    </section>`).join('')
  root.innerHTML=`<div class="horizon ${light<.16?'night':light<.36?'dawn':''}">
    <canvas aria-hidden="true"></canvas>
    ${chartHeader()}
    <article>${readings}</article>
    <div class="horizon-chart"></div>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </div>`
  paintHorizon(root.querySelector('canvas'),view==='cityscape',light)

  const chart=root.querySelector('.horizon-chart')
  const w=chart.clientWidth, h=chart.clientHeight
  let paths='',nodes=''
  for(const [k,key] of keys.entries()){
    const rows=data.map((row,i)=>({i,date:row.date,value:row[key]})).filter(row=>row.value!==null)
    if(!rows.length) continue
    const values=rows.map(row=>row.value)
    const min=Math.min(...values),max=Math.max(...values)
    const points=rows.map(row=>[
      w*datePosition(row.date),
      h*(k*.37+.63*(max-row.value)/(max-min||1))
    ])
    paths+=`<path class="${key}" d="${curve(points)}" fill="none" stroke="currentColor" stroke-width="2.5"/>`
    nodes+=points.map(([x,y],i)=>`<g class="${key}" data-index="${rows[i].i}" transform="translate(${x} ${y})">
      <circle r="${data.length>30?2.5:4}" fill="currentColor"/>
    </g>`).join('')
  }
  chart.innerHTML=`<svg width="${w}" height="${h}">${paths}${nodes}</svg>`
}
