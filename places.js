window.placesView = (view,root,data,range,unit)=>{
  const small=innerWidth<720
  const labels=['weight','fat'].map((key,k)=>`<section><span>${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>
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
  let lines='',pins=''
  for(const [k,key] of ['weight','fat'].entries()){
    const rows=data.map((row,i)=>({i,v:row[key],x:pad+(w-pad*2)*datePosition(row.date)})).filter(p=>p.v!==null)
    const [lo,hi]=valueRange(key)
    const y=v=>h*((small?.39:.365)+k*.23+(.235*(hi-v)/(hi-lo||1)))
    const points=rows.map(p=>[p.x,y(p.v)])
    const target=[pad+(w-pad*2)*datePosition(goal.date),y(goal[key])]
    const color=k?'var(--p2)':'var(--p1)'
    const d='M'+points.join('L')
    const halo='#251933'
    lines+=`<path d="${d}" stroke="${halo}" stroke-width="6" fill="none"/><path d="${d}" stroke="${color}" stroke-width="3" fill="none"/>`
    pins+=goalMark(`M${points.at(-1)}L${target}`,target,color,{halo})
    pins+=points.map(([x,y],j)=>`<circle data-index="${rows[j].i}" cx="${x}" cy="${y}" r="${j===rows.length-1?8:small?2:3.6}" fill="#2c213b" stroke="${color}" stroke-width="2"/>`).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}">${skyline()}<g stroke-linejoin="round">${lines}</g>${pins}</svg>`)
}
