function prismFractures(line,base,k){
  const random=sceneTools.randomizer(8731+k*109)
  const left=line[0][0],width=line.at(-1)[0]-left
  if(!width) return ''
  const count=Math.max(5,Math.round(width/85))
  let cracks=''
  for(let i=0;i<count;i++){
    const x=left+width*(i+.3+random()*.4)/count
    const j=line.findIndex(([a])=>a>=x)
    const [a,b]=line[j-1],[c,d]=line[j]
    const height=base-b-(d-b)*(x-a)/(c-a)
    const span=Math.min(width/count,height)*(.36+random()*.4)*(random()<.5?-1:1)
    const bend=x+span*(.15+random()*.5),y=base-height*(.34+random()*.32)
    const start=((i+k)%3)*.29+random()*.13
    cracks+=`<path data-start="${start}" pathLength="1" d="M${x} ${base}L${x-span*random()*.45} ${base-height*.22}L${bend} ${y}l${-span*.28} ${-height*.07}L${x+span*(random()*1.7-.65)} ${base-height*1.25}"/>
      <path data-start="${start+.16}" pathLength="1" d="M${bend} ${y}l${span*(.3+random()*.6)} ${-height*.09}l${span*.14} ${height*.04}l${span*.5} ${-height*random()*.4}"/>`
  }
  return cracks
}

function prismView(view,root,rows,range,unit){
  const mobile=innerWidth<720
  const readings=['weight','fat'].map((key,k)=>{
    return `<section>
      <span>${readingLabel(key)}</span>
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
  const random=sceneTools.randomizer(4619)
  let nodes='',art=`<pattern id="grit" width="178" height="173" patternUnits="userSpaceOnUse">
    ${Array.from({length:180},()=>`<circle cx="${random()*178}" cy="${random()*173}" r="${random()**3*1.6+.2}" opacity="${random()*.4}"/>`).join('')}
  </pattern><rect class="dust" width="100%" height="100%" fill="url(#grit)"/>`
  const layers=[]
  const start=Math.max(h*.29,area.querySelector('section').offsetHeight+h*.03+30)
  const slot=(h*.97-start)/2
  const depth=Math.min(32,w*.027,slot*.15)
  // Leave room for the upper edge and the selected marker of the next slab.
  const height=slot-Math.max(14,depth*1.12)-6
  for(const [k,key] of ['weight','fat'].entries()){
    const points=rows.map((row,i)=>({x:pad+datePosition(row.date)*(w-2*pad),v:row[key],i})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const top=start+k*slot
    const y=v=>top+(high-v)/(high-low)*height*.79
    const line=points.map(({x,v})=>[x,y(v)])
    const gx=w-pad,gy=y(goal[key])
    const color=k?'var(--sky)':'var(--pink)'
    const path=curve(line,true)
    const base=top+height
    let lastSeam=-Infinity
    const seams=line.filter(([x])=>{
      if(x-lastSeam<8) return false
      lastSeam=x
      return true
    })
    const fill=k?'#64c1cb':'#de89bd'
    const face=`${path}V${base}H${pad}Z`
    layers.push({fill,path,back:line.slice().reverse(),base,gx,gy})
    art+=`<g class="layer" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round">
      <linearGradient id="facet${k}" gradientUnits="userSpaceOnUse" spreadMethod="repeat" x2="${w*.42}" y2="${w*.09}">
        <stop offset=".38" stop-color="${color}"/><stop offset=".38" stop-color="#fffbed"/>
        <stop offset=".5" stop-color="#fffbed"/><stop offset=".5" stop-color="${color}"/>
        <stop offset=".55" stop-color="${color}"/><stop offset=".55" stop-color="#fffbed"/>
        <stop offset=".58" stop-color="#fffbed"/><stop offset=".58" stop-color="${color}"/>
      </linearGradient>
      <path class="face" d="${face}" fill="${fill}"/>
      <clipPath id="slab${k}"><path d="${face}"/></clipPath>
      <path class="glint" d="${face}" stroke="none" fill="url(#facet${k})"/>
      <path class="side" fill="var(--surface1)"/>
      ${seams.map(([x,y])=>`<path d="M${x} ${y}V${base}" opacity=".3"/>`).join('')}
      <g clip-path="url(#slab${k})" fill="none" stroke-dasharray="1 1">
        <use href="#cracks${k}" stroke="#fffbed" opacity=".65" transform="translate(1 0)"/>
        <g id="cracks${k}">${prismFractures(line,base,k)}</g>
      </g>
      <path class="ridge" fill="url(#facet${k})"/>
      ${goalPending?`<g fill="none">
        <path class="rear" opacity=".46" stroke-width="1.1"/>
        <path class="shell"/>
      </g>`:''}
      </g>`
    if(goalPending) nodes+=`<g data-index="${rows.length}" transform="translate(${gx} ${gy})" fill="#fffbed" stroke="var(--ink)" stroke-width="2"><circle r="5"/></g>`
    nodes+=line.map(([x,y],i)=>{
      return `<g data-index="${points[i].i}" transform="translate(${x} ${y})" stroke="var(--ink)" stroke-width="1.5" fill="#fffbed">
        <circle r="${mobile?2:3}"/></g>`
    }).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${art}${nodes}</svg>`)
  const paintLayers=Array.from(area.querySelectorAll('.layer'),(layer,k)=>{
    const {fill,path,back,base,gx,gy}=layers[k]
    const [x,y]=back[0]
    const sheen=layer.querySelector('linearGradient'),glint=layer.querySelector('.glint')
    const ridge=layer.querySelector('.ridge'),side=layer.querySelector('.side')
    const rear=layer.querySelector('.rear'),shell=layer.querySelector('.shell')
    const face=layer.querySelector('.face'),cracks=layer.querySelectorAll('[data-start]')
    return (t,p,severity,changed)=>{
      if(changed){
        face.setAttribute('fill',sceneTools.mix(severity,fill.slice(1),'465967'))
        for(const crack of cracks){
          const growth=sceneTools.clamp((severity-crack.dataset.start)*4)
          crack.style.strokeDashoffset=1-growth
          crack.style.strokeWidth=growth*(mobile?2:4)
        }
      }
      const d=depth*(.33+.63*p+.16*Math.sin(t*1.25+k*2))*(1-.88*severity)
      ridge.setAttribute('d',path+back.map(([a,b])=>`L${a+d} ${b-d}`).join('')+'Z')
      side.setAttribute('d',`M${x} ${base}l${d} ${-d}V${y-d}l${-d} ${d}Z`)
      if(goalPending){
        rear.setAttribute('d',`M${x+d} ${base-d}H${gx+d}V${gy-d}`)
        shell.setAttribute('d',`M${x} ${y}L${gx} ${gy}V${base}H${x}M${gx} ${base}l${d} ${-d}V${gy-d}L${x+d} ${y-d}M${gx+d} ${gy-d}L${gx} ${gy}`)
      }
      sheen.setAttribute('gradientTransform',`translate(${w*(t*.085+k*.19)} 0)`)
      glint.style.opacity=(.18+.21*p)*(1-.56*severity)
    }
  })
  const dust=area.querySelector('.dust')
  animateTheme(area,(t,p,changed)=>{
    const severity=sceneTools.severity(p)
    if(changed){
      area.parentElement.style.backgroundColor=sceneTools.mix(severity,'f9f3e5','b7c3ca')
      area.parentElement.style.setProperty('--grime',severity)
      dust.style.opacity=severity*.68
    }
    area.style.backgroundPosition=`${t*3.5}px 0`
    paintLayers.forEach(paint=>paint(t,p,severity,changed))
  })
}
