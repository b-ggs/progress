function posterView(view,root,data,range,unit){
  const silk=view==='moire', phone=innerWidth<700
  const metrics=['weight','fat'].map((key,k)=>{
    return `<section><strong>${reading(key)}<sup>${k?'%':unit}</sup></strong>
      <span>${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>${records(key)}</section>`
  }).join('')
  root.innerHTML=`<div class="poster">${chartHeader()}
    <article>${metrics}</article>
    <footer><div>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>
    </footer></div>`
  const area=root.querySelector('article')
  const w=area.clientWidth,h=area.clientHeight,pad=phone?22:w*.045
  const targets=[]
  const series=['weight','fat'].map((key,k)=>{
    const rows=data.map((row,i)=>({i,x:pad+datePosition(row.date)*(w-pad*2),v:row[key]})).filter(p=>p.v!==null)
    const [low,high]=valueRange(key)
    const start=silk?(phone?.45:.4)+k*.23:.32+k*.16
    const y=v=>h*(start+(silk?.24:.19)*(high-v)/(high-low))
    targets.push([pad+datePosition(goal.date)*(w-pad*2),y(goal[key])])
    return rows.map(({x,v,i})=>({x,i,y:y(v)}))
  })
  let art=''
  if(silk){
    const [a,b]=series
    const lower=a.map(p=>{
      const j=b.findIndex(q=>q.x>=p.x)
      if(b[j].x===p.x) return b[j].y
    return b[j-1].y+(b[j].y-b[j-1].y)*(p.x-b[j-1].x)/(b[j].x-b[j-1].x)
    })
    for(let j=1;j<54;j++){
      const t=j/54
      const line=a.map(({x,y})=>[x,y])
      line.forEach(([x,y],i)=>line[i][1]=y*(1-t)+lower[i]*t+h*.105*Math.sin(t*Math.PI)*Math.sin(x/w*11+t*4))
      art+=`<path d="${curve(line)}" stroke="color-mix(in srgb,var(--pink),var(--sky) ${t*100}%)" stroke-width=".85" opacity=".66"/>`
    }
  }else{
    art=[[9,13,22],[86,23,14],[75,83,21],[16,79,12],[90,74,12],[23,26,10]].map(([x,y,r])=>`<path transform="translate(${x*w/100} ${y*h/100}) scale(${r/(phone?32:20)})" d="M0-21Q3-3 18 0Q3 3 0 21Q-3 3-18 0Q-3-3 0-21Z" fill="var(--yellow)" stroke="var(--ink)" stroke-width="3"/>`).join('')
  }
  series.forEach((points,k)=>{
    const d=curve(points.map(p=>[p.x,p.y]))
    const color=silk?(k?'var(--sky)':'var(--pink)'):(k?'var(--green)':'var(--mauve)')
    if(!silk)art+=`<path d="${d}" stroke="var(--ink)" stroke-width="12"/>`
    art+=`<path d="${d}" stroke="${color}" stroke-width="${silk?2:7}"/>`
    art+=goalMark(`M${points.at(-1).x} ${points.at(-1).y}L${targets[k]}`,targets[k],silk?color:'var(--ink)')
    art+=points.map(({x,y,i})=>`<circle data-index="${i}" cx="${x}" cy="${y}" r="${i===data.length-1?8:phone?2:silk?3:4.5}" stroke="${silk?color:'var(--ink)'}" stroke-width="2" fill="${silk?'var(--crust)':'var(--rosewater)'}"/>`).join('')
  })
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}" fill="none" stroke-linecap="round">${art}</svg>`)
}
