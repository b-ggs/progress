window.artView = (view, root, data, range, unit) => {
  const phone = innerWidth < 700
  const garden = view === 'garden'
  const paper = view === 'paper'
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('')
  function flowers(){
    const bloom = (x,y,size,color,n) => `<g transform="translate(${x} ${y}) scale(${size})">
      ${repeat(n,i=>`<path transform="rotate(${360*i/n})" d="M0 0 C-11 -15 -27 -41 -9 -49 Q1 -57 12 -48 C26 -37 10 -12 0 0" fill="${color}" stroke="var(--base)" stroke-width="1.2"/>`)}
      <circle r="14" fill="var(--yellow)"/>${repeat(11,i=>`<circle transform="rotate(${i*137})" cx="${i+1}" r="1.6" fill="var(--base)"/>`)}
    </g>`
    const leaf = (x,y,angle,s) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">
      <path d="M0 0 Q-31 -34 3 -79 Q29 -42 0 0" fill="var(--teal)"/>
      <path d="M0 0 Q-3 -38 3 -70" stroke="var(--base)" fill="none"/></g>`
    return `<svg class="petals" viewBox="0 0 320 245">
      <path d="M-12 226 Q38 67 226 25 M23 161Q95 121 144 104 M70 86Q55 42 47 19" fill="none" stroke="var(--teal)" stroke-width="3"/>
      ${leaf(28,147,-15,1.2)}${leaf(72,91,3,1)}${leaf(45,145,80,1.25)}${leaf(140,56,78,.8)}${leaf(193,32,55,1.35)}${leaf(21,188,69,.84)}
      ${bloom(53,72,1.23,'var(--pink)',9)}${bloom(156,33,.77,'var(--mauve)',11)}${bloom(117,119,.57,'var(--peach)',7)}${bloom(25,193,.65,'var(--lavender)',10)}
      ${repeat(7,i=>`<circle cx="${163+12*i}" cy="${95-i*6+Math.sin(i)*8}" r="4" fill="var(--yellow)"/>`)}
    </svg>`
  }
  const burst = `<svg class="sunprint" viewBox="-100 -100 200 200">${repeat(26,i=>`<path transform="rotate(${360*i/26})" d="M-6 1 L-4 -100 H4 L6 1Z" fill="currentColor"/>`)}</svg>`
  const metric = (key,label,suffix,changeUnit) => `<div class="ar-${key}"><span>${label}</span><strong>${reading(key)}<small>${suffix}</small></strong><div class="ar-change">${change(key)}${changeUnit}</div>${records(key)}</div>`
  root.innerHTML=`<section class="artboard">
    ${chartHeader()}
    <div class="artplot">
      ${garden?flowers()+flowers():paper?burst+burst:''}
      ${metric('weight','Weight',unit,' '+unit)}${metric('fat','Body fat','%','%')}
    </div>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </section>`
  const plot=root.querySelector('.artplot')
  const w=plot.clientWidth, h=plot.clientHeight
  const pad=phone?14:w*.028
  let shapes='', pins=''
  if(view==='tide'){
    shapes+=repeat(10,i=>{
      const points=repeat(151,x=>`${x*w/150},${h*(.42+i*.065+Math.sin(x*.063+i*.7)*.045+Math.cos(x*.09+i)*.024)} `)
      return `<polygon points="0,${h} ${points}${w},${h}" fill="hsl(${312-i*9} 39% ${69-i*5}%)"/>`
    })
    shapes+=repeat(160,i=>`<ellipse cx="${(i*i*27.41)%w}" cy="${h*(.58+.41*(i*71%159)/159)}" rx="${1+i%7}" ry=".85" fill="var(--rosewater)" opacity=".5"/>`)
  }
  for(const [k,key] of ['weight','fat'].entries()){
    const indices=data.map((r,i)=>i).filter(i=>data[i][key]!=null)
    const [lo,hi]=valueRange(key), span=hi-lo||1
    const top=view==='tide'?(phone?.48:.385):.305
    const place=row=>[pad+datePosition(row.date)*(w-2*pad), h*(top+k*.19+(hi-row[key])/span*(view==='tide'?.225:.18))]
    const pts=indices.map(i=>place(data[i])), target=place(goal)
    const color=k?'var(--ar-b)':'var(--ar-a)'
    const line='M'+pts.join(' L')
    if(paper) shapes+=`<path d="${line}" stroke="${color}" stroke-width="9" opacity=".3" transform="translate(2 5)" fill="none"/>`
    shapes+=`<path d="${line}" stroke="${color}" stroke-width="${paper?4:2.4}" stroke-linejoin="round" fill="none"/>`
    pins+=goalMark(`M${pts.at(-1)}L${target}`,target,color)
    pins+=pts.map(([x,y],i)=>`<g data-index="${indices[i]}" transform="translate(${x} ${y})" style="color:${color}">
      <circle r="8" fill="transparent"/>${i===pts.length-1?'<circle r="9" fill="none" stroke="currentColor"/>':''}
      <circle r="${phone?2.3:3.5}" fill="var(--ar-bg)" stroke="currentColor" stroke-width="1.6"/></g>`).join('')
  }
  plot.insertAdjacentHTML('afterbegin',`<svg class="artlines" width="${w}" height="${h}">${shapes}${pins}</svg>`)
}
