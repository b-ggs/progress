window.techView = (view, root, data, range, unit) => {
  const crt = view === 'terminal'
  const dateText = date => date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  function display(value) {
    const segments = ['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
    return value.split('').map(char=>{
      if(char==='.') return '<i class="tx-dot"></i>'
      if(char==='~') return '<span>~</span>'
      const lit = char==='—' ? 'g' : segments[char]
      return `<span class="tx-digit">${[...'abcdefg'].map(segment=>`<i class="tx-${segment} ${lit.includes(segment)?'lit':''}"></i>`).join('')}</span>`
    }).join('')
  }
  function channel(key,label,suffix,n) {
    const val = reading(key)
    const shownSuffix = val==='—' ? '' : suffix
    return `<section class="tx-channel">
      <div class="tx-readout">
        <div class="tx-label"><span>${crt?'CH.0'+n+' / ':''}${label}</span><span>${change(key)}${key==='fat'?'%':' '+unit}</span></div>
        <div class="tx-value" aria-label="${val} ${shownSuffix}">${crt?display(val):val}<sup>${shownSuffix}</sup></div>
        ${records(key)}
      </div>
      <div class="tx-chart"></div>
      <div class="tx-dates"><span>${dateText(data[0].date)}</span><span>${dateText(axisEnd())}</span></div>
    </section>`
  }
  root.innerHTML = `<article class="tx">
    ${chartHeader()}
    <div class="tx-channels">${channel('weight','Weight',unit,1)}${channel('fat','Body fat','%',2)}</div>
  </article>`
  root.querySelectorAll('.tx-chart').forEach((plot,n)=>{
    const key = n?'fat':'weight'
    const rows = data.map((row,i)=>({v:row[key],x:datePosition(row.date),i})).filter(row=>row.v!=null)
    const [low,high] = valueRange(key)
    const w = plot.clientWidth, h = plot.clientHeight
    const y = v => h*(.12+.76*(high-v)/(high-low||1))
    const points = rows.map(({v,x,i})=>({x:w*x,y:y(v),i}))
    const end = points.at(-1), target = [w*datePosition(goal.date),y(goal[key])]
    const d = points.map(({x,y},i)=>i && crt?`H${x}V${y}`:`${i?'L':'M'}${x},${y}`).join('')
    const r = innerWidth<680 ? 2.4 : 3.5
    plot.innerHTML = `<svg width="${w}" height="${h}">
      <path d="${d}V${h}H0Z" fill="currentColor" opacity=".08"/>
      <path d="${d}" stroke="currentColor" fill="none" stroke-width="${crt?2:3}" stroke-linejoin="round"/>
      ${goalMark(`M${end.x} ${end.y}L${target}`,target,'currentColor')}
      ${points.map(({x,y,i})=>`<g data-index="${i}" transform="translate(${x} ${y})">
        <circle r="8" fill="transparent"/>
        <circle r="${r}" fill="var(--tx-surface)" stroke="currentColor" stroke-width="1.7"/>
        ${i===data.length-1?'<circle r="8" fill="currentColor"/><circle r="13" stroke="currentColor" fill="none"/>':''}
      </g>`).join('')}
    </svg>`
  })
}
