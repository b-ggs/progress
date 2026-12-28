window.artView = (view, root, data, range, unit) => {
  const phone = innerWidth < 700
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('')
  const metric = (key,label,suffix,changeUnit) => `<div class="ar-${key}"><span>${label}</span><strong>${reading(key)}<small>${suffix}</small></strong><div class="ar-change">${change(key)}${changeUnit}</div>${records(key)}</div>`
  root.innerHTML=`<section class="artboard">
    ${chartHeader()}
    <div class="artplot">
      ${metric('weight','Weight',unit,' '+unit)}${metric('fat','Body fat','%','%')}
    </div>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </section>`
  const plot=root.querySelector('.artplot')
  const w=plot.clientWidth, h=plot.clientHeight
  const pad=phone?14:w*.028
  let shapes='', pins=''
  shapes+=repeat(10,i=>{
    const points=repeat(151,x=>`${x*w/150},${h*(.42+i*.065+Math.sin(x*.063+i*.7)*.045+Math.cos(x*.09+i)*.024)} `)
    return `<polygon points="0,${h} ${points}${w},${h}" fill="hsl(${312-i*9} 39% ${69-i*5}%)"/>`
  })
  shapes+=repeat(160,i=>`<ellipse cx="${(i*i*27.41)%w}" cy="${h*(.58+.41*(i*71%159)/159)}" rx="${1+i%7}" ry=".85" fill="var(--rosewater)" opacity=".5"/>`)
  for(const [k,key] of ['weight','fat'].entries()){
    const indices=data.map((r,i)=>i).filter(i=>data[i][key]!=null)
    const [lo,hi]=valueRange(key), span=hi-lo||1
    const top=phone?.48:.385
    const place=row=>[pad+datePosition(row.date)*(w-2*pad), h*(top+k*.19+(hi-row[key])/span*.225)]
    const pts=indices.map(i=>place(data[i])), target=place(goal)
    const color=k?'var(--ar-b)':'var(--ar-a)'
    const line='M'+pts.join(' L')
    shapes+=`<path d="${line}" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" fill="none"/>`
    pins+=goalMark(`M${pts.at(-1)}L${target}`,target,color)
    pins+=pts.map(([x,y],i)=>`<g data-index="${indices[i]}" transform="translate(${x} ${y})" style="color:${color}">
      <circle r="8" fill="transparent"/>${i===pts.length-1?'<circle r="9" fill="none" stroke="currentColor"/>':''}
      <circle r="${phone?2.3:3.5}" fill="var(--ar-bg)" stroke="currentColor" stroke-width="1.6"/></g>`).join('')
  }
  plot.insertAdjacentHTML('afterbegin',`<svg class="artlines" width="${w}" height="${h}">${shapes}${pins}</svg>`)
}
