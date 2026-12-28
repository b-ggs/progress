window.placesView = (view,root,data,range,unit)=>{
  const city=view==='skyline', snow=view==='snow', metro=view==='metro', small=innerWidth<720
  const labels=['weight','fat'].map((key,k)=>`<section><span>${metro?`<b>${k?'F':'W'}</b>`:''}${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>
      <strong>${reading(key)}<small>${k?'%':unit}</small></strong>${records(key)}</section>`).join('')
  root.innerHTML=`<div class="places">
    ${chartHeader()}
    <article>${labels}</article>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </div>`
  const area=root.querySelector('.places article')
  const w=area.clientWidth,h=area.clientHeight,pad=w*.052
  let seed=527
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  function skyline(){
    const rect=(x,y,width,height,color)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`
    let art=repeat(w/5,()=>rect(random()*w,random()*h*.54,2,2,'#f6caebad'))
    art+=`<circle cx="${w*.52}" cy="${h*.46}" r="${Math.min(h*.125,w*.12)}" fill="#ffdbb4"/>`
    for(let i=0;i<3;i++){
      const tone=['#905588','#512e60','#251933'][i]
      for(let x=-15;x<w;){
        const width=Math.floor(16+random()*w*.043)+i*6
        const y=Math.floor(h*(.72+.115*i-random()*.255+.095*Math.sin(Math.PI*x/w)))
        art+=rect(x,y,width,h-y,tone)+rect(x+5,y-7,width*.5,8,tone)
        if(random()<.4)art+=rect(x+10,y-28,2,28,tone)+rect(x+9,y-28,4,3,'#ff9fa3')
        if(i>0){
          art+=rect(x,y,width*.24,h-y,'#150e212a')
          for(let wy=y+6;wy<h;wy+=10){
            for(let wx=x+4;wx<x+width-5;wx+=7){
              if(random()<.34)art+=rect(wx,wy,4,5,random()<.2?'#facfc8':'#bb93d483')
            }
          }
        }
        x+=width-1
      }
    }
    return `<g shape-rendering="crispEdges">${art}</g>`
  }
  function winter(){
    let art=`<circle cx="${w*.51}" cy="${h*.45}" r="${Math.min(w*.115,h*.16)}" fill="#fff6d6"/>`
    for(const [i,color] of ['#c6b6d4','#958aaa','#64658c','#3a385a'].entries()){
      const level=x=>h*(.62+i*.12+Math.sin(x/w*5+i*2.7)*.065+Math.sin(x/w*15+i)*.024)
      art+=`<polygon points="0,${h} ${repeat(151,j=>`${w*j/150},${level(w*j/150)} `)}${w},${h}" fill="${color}"/>`
      const spacing=7+i*6
      art+=repeat(w/spacing+2,j=>{
        const x=j*spacing,y=level(x)+8
        const tall=(random()*.68+.32)*(35+36*i)*(1+.6*Math.cos(x/w*7))
        return `<g transform="translate(${x} ${y}) scale(${tall/100})"><path fill="${color}" d="M0-100 11-69 6-71 16-45 10-49 20-20 13-23 25 0H-22L-13-24-18-19-9-53-14-46-6-72-10-69Z"/><path fill="#fef7ff99" d="M0-99 -10-69 -6-72 -14-46 -5-59 -1-83Z"/></g>`
      })
    }
    return art+repeat(w/2,()=>`<circle cx="${random()*w}" cy="${random()*h}" r="${random()*1.7+.5}" fill="#fff9" />`)
  }
  function transit(){
    return `<g fill="none" stroke-width="${small?5:10}" stroke="#d4c0cc">
      <path d="M${w*.11} 0v${h*.46}l${w*.18} ${w*.18}V${h} M${w*.8} 0v${h*.26}l${-w*.16} ${w*.16}V${h}"/>
      <path stroke="#b6ced7" stroke-width="${small?16:26}" d="M${-pad} ${h*.68}H${w*.36}L${w*.53} ${h*.68-w*.17}H${w}"/>
      </g>`
  }
  let lines='',pins=''
  for(const [k,key] of ['weight','fat'].entries()){
    const rows=data.map((row,i)=>({i,v:row[key],x:pad+(w-pad*2)*datePosition(row.date)})).filter(p=>p.v!==null)
    const [lo,hi]=valueRange(key)
    const y=v=>h*((small?.39:.365)+k*(metro?.24:.23)+(.235*(hi-v)/(hi-lo||1)))
    const points=rows.map(p=>[p.x,y(p.v)])
    const target=[pad+(w-pad*2)*datePosition(goal.date),y(goal[key])]
    const color=k?'var(--p2)':'var(--p1)'
    let d='M'+points[0]
    points.slice(1).forEach(([x,y],j)=>{
      const [oldX,oldY]=points[j]
      const diag=Math.min(Math.abs(y-oldY),x-oldX)
      d+=metro?`H${x-diag}L${x} ${oldY+Math.sign(y-oldY)*diag}V${y}`:`L${x} ${y}`
    })
    const halo=city?'#251933':snow?'#fff9f4':'#ffeefa'
    const sw=metro?(small?6:10):3
    lines+=`<path d="${d}" stroke="${halo}" stroke-width="${sw+3}" fill="none"/><path d="${d}" stroke="${color}" stroke-width="${sw}" fill="none"/>`
    pins+=goalMark(`M${points.at(-1)}L${target}`,target,color,{halo})
    pins+=points.map(([x,y],j)=>`<circle data-index="${rows[j].i}" cx="${x}" cy="${y}" r="${j===rows.length-1?8:small?2:metro?5:3.6}" fill="${city?'#2c213b':'#fff6fc'}" stroke="${color}" stroke-width="2"/>`).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${city?skyline():snow?winter():transit()}<g stroke-linejoin="round">${lines}</g>${pins}</svg>`)
}
