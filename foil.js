function foilView(view,root,rows,range,unit){
  const metal=view==="chrome",phone=innerWidth<700
  const metrics=['weight','fat'].map((key,k)=>{
    const suffix=k?'%':unit
    const value=reading(key)
    const num=metal?`<svg viewBox="0 0 550 180"><text x="260" y="154" text-anchor="middle" fill="url(#metal${k})" stroke="url(#edge)" stroke-width="3">${value}<tspan font-size="61" dy="-81" dx="8">${suffix}</tspan></text></svg>`:`<strong>${value}<small>${suffix}</small></strong>`
    return `<section>${num}<span>${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>${records(key)}</section>`
  }).join('')
  root.innerHTML=`<div class="foil"><div class="sheet">
    ${chartHeader()}
    <article>${metrics}</article>
    <footer><div>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>
    <div>${metal?'':'<i></i>'}</div></footer>
    </div></div>`
  const area=root.querySelector('article')
  const w=area.clientWidth,h=area.clientHeight,pad=metal?w*.055:10
  const gradient=(id,colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map(([at,c])=>`<stop offset="${at}%" stop-color="${c}"/>`).join('')}</linearGradient>`
  let svg=''
  if(metal){
    const gradients=['var(--pink)','var(--sky)'].map((c,k)=>gradient('metal'+k,[[0,'white'],[12,c],[35,'var(--mauve)'],[46,'white'],[49,c],[51,'var(--base)'],[57,'var(--surface1)'],[81,c],[92,'white'],[100,'var(--mauve)']])).join('')
    svg=`<defs>${gradients}${gradient('edge',[[0,'white'],[50,'var(--lavender)'],[80,'white'],[100,'var(--mauve)']])}</defs>`
    for(let i=0;i<6;i++)svg+=`<ellipse cx="${w/2}" cy="${h/2}" rx="${w*.68}" ry="${h*(.16+i*.009)}" transform="rotate(${-15+i*2} ${w/2} ${h/2})" stroke="var(--mauve)" opacity=".24"/>`
    for(const [x,y,s] of [[.1,.34,14],[.85,.07,19],[.6,.66,11],[.25,.92,22],[.64,.14,8],[.93,.71,12]]){
      svg+=`<path transform="translate(${w*x} ${h*y}) scale(${s/20})" d="M0-28Q1 0 20 0Q1 0 0 28Q-1 0-20 0Q-1 0 0-28" fill="white"/>`
    }
  }
  for(const [k,key] of ['weight','fat'].entries()){
    const points=rows.map((r,i)=>({x:pad+datePosition(r.date)*(w-pad*2),v:r[key],i})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const top=metal?.305+k*.21:.36+k*.295
    const color=metal?(k?'var(--sky)':'var(--pink)'):(k?'#25605e':'#93265e')
    const y=v=>h*(top+(high-v)/(high-low)*(metal?.175:.225))
    const line=points.map(({x,v})=>[x,y(v)])
    const target=[pad+datePosition(goal.date)*(w-pad*2),y(goal[key])]
    if(!metal){
      for(let y=0;y<=4;y++)svg+=`<path d="M0 ${h*(top+y*.05625)}h${w}" stroke="var(--ink)" opacity=".3" stroke-dasharray="2 5"/>`
    }
    svg+=`<path d="${curve(line,!metal)}" stroke="${color}" stroke-width="${metal?2.5:2}"/>`
    svg+=goalMark(`M${line.at(-1)}L${target}`,target,color,metal?{}:{shape:'<rect x="-5" y="-5" width="10" height="10"/>'})
    line.forEach(([x,y],i)=>{
      const r=i===line.length-1?6:phone?2:3.5
      svg+=`<g data-index="${points[i].i}" transform="translate(${x} ${y})" stroke="${color}" stroke-width="1.5" fill="${metal?'var(--crust)':'#fff4de'}">${metal?`<circle r="${r}"/>`:`<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}"/>`}</g>`
    })
  }
  area.insertAdjacentHTML('afterbegin',`<svg class="foil-plot" width="${w}" height="${h}" fill="none">${svg}</svg>`)
}
