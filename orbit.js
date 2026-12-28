window.spaceView = (view, root, rows, range, unit) => {
  const phone = innerWidth < 720
  const orbit = view === 'orbit'
  const tape = view === 'tape'
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('')
  const keys = ['weight','fat']
  const colors = tape ? ['#9d2968','#135878'] : ['var(--pink)','var(--sky)']
  const format = date => date.toLocaleDateString('en-US',{month:'short', year:'numeric'})

  function pixel(value) {
    const glyphs = ['7555557','2622227','7117447','7117117','5557111','7447117','7447557','7111222','7557557','7557117']
    return `<svg aria-label="${value}" viewBox="0 0 ${4*value.length-3} 7" fill="currentColor">${[...value].map((char,i)=>{
      if(char==='—') return `<rect x="${i*4}" y="3" width="3" height="1"/>`
      if(char==='~') return '<path d="M.5 2.5h1v1h-1zM2.5 2.5h.5v1h-.5zM0 3.5h.5v1H0zM1.5 3.5h1v1h-1z"/>'
      if(char==='.') return `<rect x="${i*4}" y="6" width="1" height="1"/>`
      return repeat(21,j=>Number(glyphs[char][Math.floor(j/3)]) & (4>>(j%3)) ? `<rect x="${i*4+j%3-(i>value.length-2?2:0)}" y="${Math.floor(j/3)}" width="1.01" height="1.01"/>`:'')
    }).join('')}</svg>`
  }
  const readings = keys.map((key,k)=>{
    const value = reading(key)
    return `<div class="sp-reading sp-${key}" style="color:${colors[k]}">
      <span>${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>
      <strong>${orbit||tape?value:pixel(value)}<small>${value==='—'?'':k?'%':unit}</small></strong>
      ${records(key)}
    </div>`
  }).join('')

  const cassette = tape ? `<div class="sp-deck"><div class="sp-reel"></div><b>Ⅱ　 ┃┃┃┃┃┃┃┃┃┃┃┃　 Ⅱ</b><div class="sp-reel"></div></div>` : ''
  root.innerHTML = `<section class="sp">
    ${chartHeader()}
    <div class="sp-body">${readings}${cassette}<div class="sp-chart"></div></div>
    ${orbit?`<div class="sp-dates">${format(rows[0].date)} → ${format(axisEnd())}</div>`:''}
  </section>`
  const chart = root.querySelector('.sp-chart')
  const w = chart.clientWidth, h = chart.clientHeight
  const radius = Math.min(w,h)*.48
  const polar = (position,r) => {
    const angle = (position*.92 + .29)*Math.PI*2
    return [w/2+Math.cos(angle)*radius*r,h/2+Math.sin(angle)*radius*r]
  }
  function dial(){
    const stars = repeat(230,i=>`<circle cx="${(i*137.65)%w}" cy="${(i*i*39.21)%h}" fill="var(--rosewater)" r="${i%12===0?1.5:.7}" opacity="${.3+i%7/10}"/>`)
    const rings = repeat(10,i=>`<circle cx="${w/2}" cy="${h/2}" r="${radius*(.1+i*.1)}" fill="none" stroke="var(--overlay1)" opacity=".36" stroke-dasharray="${i%2?'1 4':'none'}"/>`)
    const ticks = repeat(180,i=>`<path d="M${polar(i/180,1)} L${polar(i/180,i%5?.985:.95)}" stroke="var(--mauve)"/>`)
    const moon = `<g transform="translate(${w/2},${h/2}) scale(${radius/100})">
      <path d="M-4 -17 A18 18 0 1 0 17 6 A16 16 0 0 1 -4 -17" fill="var(--yellow)"/>
      <path d="M10 -17 Q10 -10 17 -10 Q10 -10 10 -3 Q10 -10 3 -10 Q10 -10 10 -17" fill="var(--pink)"/>
      <path d="M-5 0h-39m49 0h39M0 -24V-44M0 24V44" stroke="var(--pink)" opacity=".35" stroke-width=".3"/>
    </g>`
    return stars+rings+ticks+moon
  }
  const pad = phone?15:30
  let svg = orbit ? dial() : ''
  if (!orbit) {
    svg += timeTicks().map(({position,label})=>{
      const x = pad+position*(w-2*pad)
      return `<path d="M${x} 4V${h-28}" stroke="currentColor" opacity=".18"/><text x="${x}" y="${h-5}" font-size="${phone?10:13}" text-anchor="${position===0?'start':position===1?'end':'middle'}" fill="currentColor">${label}</text>`
    }).join('')
  }
  let nodes = ''
  keys.forEach((key,k)=>{
    const [min,max] = valueRange(key), span = max-min||1
    const place = row => ({t:datePosition(row.date),v:(row[key]-min)/span})
    const point = ({t,v}) => orbit ? polar(t,.72-.34*k+.22*v) : [pad+(w-2*pad)*t,(h-28)*(.49+.46*k-.43*v)]
    const arc = (from,to) => {
      const n = Math.ceil((to.t-from.t)*160)
      return repeat(n,j=>`L${point({t:from.t+(to.t-from.t)*(j+1)/n,v:from.v+(to.v-from.v)*(j+1)/n})}`)
    }
    let path = '', last, checkins = ''
    rows.forEach((row,i)=>{
      if(row[key]===null) return
      const position = place(row), p = point(position)
      if(!last) path = 'M'+p
      else if(orbit) path += arc(last,position)
      else path += tape?' L'+p:` H${p[0]} V${p[1]}`
      last = position
      checkins += `<g data-index="${i}" transform="translate(${p})" style="color:${colors[k]}"><circle r="7" fill="transparent"/><circle r="${i===rows.length-1?6:phone?2:3.5}" stroke="currentColor" stroke-width="1.6" fill="${i===rows.length-1?'currentColor':tape?'#f6e9ee':'var(--crust)'}"/></g>`
    })
    const target = place(goal)
    nodes += goalMark(`M${point(last)}${orbit?arc(last,target):'L'+point(target)}`,point(target),colors[k])+checkins
    svg += `<path d="${path}" stroke="${colors[k]}" fill="none" stroke-width="${orbit?1.7:tape?3:4}"/>`
  })
  chart.innerHTML = `<svg width="${w}" height="${h}">${svg}${nodes}</svg>`
}
