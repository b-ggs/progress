function prismView(view,root,rows,range,unit){
  const mystic=view==='oracle', mobile=innerWidth<720
  const readings=['weight','fat'].map((key,k)=>{
    return `<section>
      <span>${k?'Body fat':'Weight'}</span>
      <strong>${reading(key)}<sup>${k?'%':unit}</sup></strong>
      <span>${change(key)}${k?'%':' '+unit}</span>
    ${records(key)}</section>`
  }).join('')
  root.innerHTML=`<div class="prism">
    ${chartHeader()}
    <article>${readings}</article>
    <footer><div>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>
    </footer>
  </div>`
  const area=root.querySelector('article'),w=area.clientWidth,h=area.clientHeight
  const pad=mobile?22:w*.05
  let art='',nodes=''
  if(mystic){
    const radius=Math.min(h*.16,w*.122)
    const rays=Array.from({length:96},(_,i)=>`<path transform="rotate(${3.75*i})" d="M0 53V${i%4===0?96:i%2===0?84:70}"/>`).join('')
    art=`<g stroke="var(--yellow)" fill="none" transform="translate(${w/2} ${mobile?h*.14:h*.24}) scale(${radius/100})">
      ${rays}<circle r="50"/><circle r="45"/><circle r="77" stroke-dasharray="1 4"/>
      <path d="M-43 0Q0 -42 43 0Q0 42-43 0Z" fill="var(--yellow)"/>
      <circle r="19" fill="var(--base)"/><circle r="10" fill="var(--ink)"/><circle cx="-5" cy="-6" r="4" fill="var(--rosewater)"/>
      </g>`
    for(let i=0;i<155;i++){
      const x=w*(i*.61803%1),y=h*(i*i*.12345%1)
      const size=i%12===0?7:1+i%3
      art+=`<path d="M0 -9Q0 0 7 0Q0 0 0 9Q0 0-7 0Q0 0 0-9Z" transform="translate(${x} ${y}) scale(${size/7})" fill="var(--yellow)" opacity=".64"/>`
    }
  }
  for(const [k,key] of ['weight','fat'].entries()){
    const points=rows.map((row,i)=>({x:pad+datePosition(row.date)*(w-2*pad),v:row[key],i})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const top=mystic?(mobile?.49:.47)+k*.205:(mobile?.37:.39)+k*.25
    const y=v=>h*(top+(high-v)/(high-low)*(mystic?.235:.20))
    const line=points.map(({x,v})=>[x,y(v)])
    const target=[pad+datePosition(goal.date)*(w-2*pad),y(goal[key])]
    const color=k?'var(--sky)':'var(--pink)'
    const path=curve(line,!mystic)
    if(!mystic){
      const depth=Math.min(36,w*.028),base=h*(top+.255)
      const fill=k?'#64c1cb':'#de89bd'
      art+=`<g stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round">
        <path d="${path}V${base}H${pad}Z" fill="${fill}"/>
        <path d="M${line.at(-1)[0]} ${base}l${depth} ${-depth}V${line.at(-1)[1]-depth}l${-depth} ${depth}Z" fill="var(--surface1)"/>
        ${line.map(([x,y])=>`<path d="M${x} ${y}V${base}" opacity=".3"/>`).join('')}
        <path d="${path} ${line.slice().reverse().map(([x,y])=>'L'+(x+depth)+' '+(y-depth)).join(' ')}Z" fill="${color}"/>
        </g>`
    }else{
      art+=`<path d="${path}" stroke="${color}" stroke-width="1.8" fill="none"/>`
    }
    nodes+=goalMark(`M${line.at(-1)}L${target}`,target,mystic?color:'var(--ink)',mystic?{shape:'<rect x="-5" y="-5" width="10" height="10" transform="rotate(45)"/>'}:{})
    nodes+=line.map(([x,y],i)=>{
      const r=i===line.length-1?6:mobile?2:3
    return `<g data-index="${points[i].i}" transform="translate(${x} ${y})" stroke="${mystic?color:'var(--ink)'}" stroke-width="1.5" fill="${mystic?'var(--crust)':'#fffbed'}">
        ${mystic?`<rect x="${-r}" y="${-r}" width="${r*2}" height="${r*2}" transform="rotate(45)"/>`:`<circle r="${r}"/>`}</g>`
    }).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${art}${nodes}</svg>`)
}
