function prismView(view,root,rows,range,unit){
  const mobile=innerWidth<720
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
  for(const [k,key] of ['weight','fat'].entries()){
    const points=rows.map((row,i)=>({x:pad+datePosition(row.date)*(w-2*pad),v:row[key],i})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const top=(mobile?.37:.39)+k*.25
    const y=v=>h*(top+(high-v)/(high-low)*.20)
    const line=points.map(({x,v})=>[x,y(v)])
    const target=[pad+datePosition(goal.date)*(w-2*pad),y(goal[key])]
    const color=k?'var(--sky)':'var(--pink)'
    const path=curve(line,true)
    const depth=Math.min(36,w*.028),base=h*(top+.255)
    const fill=k?'#64c1cb':'#de89bd'
    art+=`<g stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round">
      <path d="${path}V${base}H${pad}Z" fill="${fill}"/>
      <path d="M${line.at(-1)[0]} ${base}l${depth} ${-depth}V${line.at(-1)[1]-depth}l${-depth} ${depth}Z" fill="var(--surface1)"/>
      ${line.map(([x,y])=>`<path d="M${x} ${y}V${base}" opacity=".3"/>`).join('')}
      <path d="${path} ${line.slice().reverse().map(([x,y])=>'L'+(x+depth)+' '+(y-depth)).join(' ')}Z" fill="${color}"/>
      </g>`
    nodes+=goalMark(`M${line.at(-1)}L${target}`,target,'var(--ink)')
    nodes+=line.map(([x,y],i)=>{
      const r=i===line.length-1?6:mobile?2:3
    return `<g data-index="${points[i].i}" transform="translate(${x} ${y})" stroke="var(--ink)" stroke-width="1.5" fill="#fffbed">
        <circle r="${r}"/></g>`
    }).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${art}${nodes}</svg>`)
}
