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
  const layers=[]
  for(const [k,key] of ['weight','fat'].entries()){
    const points=rows.map((row,i)=>({x:pad+datePosition(row.date)*(w-2*pad),v:row[key],i})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const top=(mobile?.37:.39)+k*.25
    const y=v=>h*(top+(high-v)/(high-low)*.20)
    const line=points.map(({x,v})=>[x,y(v)])
    const gx=w-pad,gy=y(goal[key])
    const color=k?'var(--sky)':'var(--pink)'
    const path=curve(line,true)
    const base=h*(top+.255)
    const fill=k?'#64c1cb':'#de89bd'
    const face=`${path}V${base}H${pad}Z`
    layers.push({path,back:line.slice().reverse(),base,gx,gy})
    art+=`<g class="layer" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round">
      <linearGradient id="facet${k}" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x2="${w*.42}" y2="${w*.09}">
        <stop offset=".38" stop-color="${color}"/><stop offset=".38" stop-color="#fffbed"/>
        <stop offset=".5" stop-color="#fffbed"/><stop offset=".5" stop-color="${color}"/>
        <stop offset=".55" stop-color="${color}"/><stop offset=".55" stop-color="#fffbed"/>
        <stop offset=".58" stop-color="#fffbed"/><stop offset=".58" stop-color="${color}"/>
      </linearGradient>
      <path d="${face}" fill="${fill}"/>
      <path class="glint" d="${face}" stroke="none" fill="url(#facet${k})"/>
      <path class="side" fill="var(--surface1)"/>
      ${line.map(([x,y])=>`<path d="M${x} ${y}V${base}" opacity=".3"/>`).join('')}
      <path class="ridge" fill="url(#facet${k})"/>
      ${goalPending?`<g fill="none">
        <path class="rear" opacity=".46" stroke-width="1.1"/>
        <path class="shell"/>
      </g>`:''}
      </g>`
    if(goalPending) nodes+=`<g data-index="${rows.length}" transform="translate(${gx} ${gy})" fill="#fffbed" stroke="var(--ink)" stroke-width="2"><circle r="5"/></g>`
    nodes+=line.map(([x,y],i)=>{
      const r=i===line.length-1?6:mobile?2:3
    return `<g data-index="${points[i].i}" transform="translate(${x} ${y})" stroke="var(--ink)" stroke-width="1.5" fill="#fffbed">
        <circle r="${r}"/></g>`
    }).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${art}${nodes}</svg>`)
  const paintLayers=Array.from(area.querySelectorAll('.layer'),(layer,k)=>{
    const {path,back,base,gx,gy}=layers[k]
    const [x,y]=back[0]
    const sheen=layer.querySelector('linearGradient'),glint=layer.querySelector('.glint')
    const ridge=layer.querySelector('.ridge'),side=layer.querySelector('.side')
    const rear=layer.querySelector('.rear'),shell=layer.querySelector('.shell')
    return (t,p)=>{
      const d=Math.min(32,w*.027)*(.33+.63*p+.16*Math.sin(t*1.25+k*2))
      ridge.setAttribute('d',path+back.map(([a,b])=>`L${a+d} ${b-d}`).join('')+'Z')
      side.setAttribute('d',`M${x} ${base}l${d} ${-d}V${y-d}l${-d} ${d}Z`)
      if(goalPending){
        rear.setAttribute('d',`M${x+d} ${base-d}H${gx+d}V${gy-d}`)
        shell.setAttribute('d',`M${x} ${y}L${gx} ${gy}V${base}H${x}M${gx} ${base}l${d} ${-d}V${gy-d}L${x+d} ${y-d}M${gx+d} ${gy-d}L${gx} ${gy}`)
      }
      sheen.setAttribute('gradientTransform',`translate(${w*(t*.085+k*.19)} 0)`)
      glint.style.opacity=.18+.21*p
    }
  })
  animateTheme(area,(t,p)=>{
    area.style.backgroundPosition=`${t*3.5}px 0`
    paintLayers.forEach(paint=>paint(t,p))
  })
}
