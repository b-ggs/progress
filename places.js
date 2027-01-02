window.placesView = (view,root,data,range,unit)=>{
  const small=innerWidth<720
  const labels=['weight','fat'].map((key,k)=>`<section><span>${readingLabel(key)}　${change(key)}${k?'%':' '+unit}</span>
      <strong>${reading(key)}<small>${k?'%':unit}</small></strong>${records(key)}</section>`).join('')
  root.innerHTML=`<div class="places">
    ${chartHeader()}
    <article>${labels}</article>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </div>`
  const area=root.querySelector('.places article')
  const w=area.clientWidth,h=area.clientHeight,pad=w*.052
  const narrow=w<h || (small && h>450)
  const radius=narrow?Math.min(h*.047,w*.095):Math.min(h*.095,w*.09)
  let seed=527
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  function skyline(){
    const rect=(x,y,width,height,color,role='')=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" class="${role}"/>`
    const haze=sceneTools.randomizer(731)
    function smog(color){
      const step=Math.ceil(w/44)
      let y=0
      const edge=repeat(44,()=>{
        y=Math.max(-6,Math.min(6,y+Math.floor(haze()*5)-2))
        return `v${y*5}h${step}v${-y*5}`
      })
      return `<path fill="${color}" d="M0 0${edge.repeat(2)}v-${h}H0Z"/>`
    }
    let art=`<g class="stars">${repeat(w/5,()=>rect(random()*w,random()*h*.54,2,2,'#f6caebad'))}</g>
      <circle class="moon" cx="${w*.5}" r="${radius}" fill="#ffdbb4"/>
      <g class="clouds">${repeat(10,i=>{
        const width=36+w*(.06+.12*Math.abs(Math.sin(78*i+5)))
        return `<g fill="${i%2?'#714477':'#ffb8af'}">
          <rect width="${width}" height="4"/>
          <rect width="${width*.56}" height="4" x="${width*.13}" y="-4"/>
          <rect width="${width*.31}" height="2" x="${width*1.05}" y="2"/>
        </g>`
      })}</g>
      <g class="smog" opacity="0">${smog('#514459')}${smog('#423c50')}${smog('#201e30')}</g>
      <g class="plane" fill="#ffedcf">
        <path d="M-18 -5h3v2h2v2h4v-6h2v3h2v3h5v2h3v2h-20v-4h-1zM-12 3h6v2h-3v2h-3z"/>
        <rect class="flash" x="-18" y="-6" width="3" height="3" fill="#ff798f"/>
        ${repeat(12,i=>`<rect x="${-23-i*5}" y="1" width="5" height="2" opacity="${.6-i*.05}"/>`)}
      </g>`
    for(let i=0;i<3;i++){
      const tone=['#905588','#512e60','#251933'][i]
      for(let x=-15;x<w;){
        const width=Math.floor(16+random()*w*.043)+i*6
        const y=Math.min(h,Math.floor(h*(.72+.115*i-random()*.255+.095*Math.sin(Math.PI*x/w))))
        art+=rect(x,y,width,h-y,tone)+rect(x+5,y-7,width*.5,8,tone)
        if(random()<.4)art+=rect(x+10,y-28,2,28,tone)+rect(x+9,y-28,4,3,'#ff9fa3','beacon')
        if(i>0){
          art+=rect(x,y,width*.24,h-y,'#150e212a')
          for(let wy=y+6;wy<h;wy+=10){
            for(let wx=x+4;wx<x+width-5;wx+=7){
              if(random()<.34)art+=rect(wx,wy,4,5,random()<.2?'#facfc8':'#bb93d483','window')
            }
          }
        }
        x+=width-1
      }
    }
    art+=rect(0,0,w,h,'#080918','blackout')
    return `<g shape-rendering="crispEdges">${art}</g>`
  }
  let lines='',pins=''
  for(const [k,key] of ['weight','fat'].entries()){
    const rows=data.map((row,i)=>({i,v:row[key],x:pad+(w-pad*2)*datePosition(row.date)})).filter(p=>p.v!==null)
    const [lo,hi]=valueRange(key)
    const y=v=>h*((narrow?.415:.39)+k*.23+(.235*(hi-v)/(hi-lo||1)))
    const points=rows.map(p=>[p.x,y(p.v)])
    const target=[pad+(w-pad*2)*datePosition(goal.date),y(goal[key])]
    const color=k?'var(--p2)':'var(--p1)'
    const d='M'+points.join('L')
    const halo='#251933'
    lines+=`<path d="${d}" stroke="${halo}" stroke-width="6" fill="none"/><path d="${d}" stroke="${color}" stroke-width="3" fill="none"/>`
    pins+=goalMark(`M${points.at(-1)}L${target}`,target,color,{halo})
    pins+=points.map(([x,y],j)=>`<g data-index="${rows[j].i}" transform="translate(${x} ${y})" style="color:${color}">
      <circle r="${small?2:3.6}" fill="#2c213b" stroke="currentColor" stroke-width="2"/></g>`).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg class="sky" width="${w}" height="${h}">${skyline()}</svg><svg width="${w}" height="${h}"><g stroke-linejoin="round">${lines}</g>${pins}</svg>`)
  const stars=area.querySelectorAll('.stars rect'),beacons=area.querySelectorAll('.beacon')
  const moon=area.querySelector('.moon'),clouds=area.querySelector('.clouds')
  const plane=area.querySelector('.plane'),flash=plane.querySelector('.flash')
  const windows=area.querySelectorAll('.window')
  const districts=Array.from(windows,el=>Math.floor(el.x.baseVal.value/w*7))
  const smog=area.querySelector('.smog'),banks=Array.from(smog.children)
  const blackout=area.querySelector('.blackout')
  const bands=Array.from(clouds.children)
  let lastTick,lastPaint
  const sky=area.querySelector('.sky')
  const places=area.parentElement
  transitionProgress(area,(t,score,changed)=>{
    if(!changed && t-lastPaint<.032) return
    lastPaint=t
    const p=sceneTools.evenPace(score)
    const severity=sceneTools.severity(p)
    const {clamp}=sceneTools
    const tick=Math.floor(t*5)
    if(changed){
      places.style.background=sceneTools.mix((1+p-severity)/2,'111012','181819','281938')
      places.style.setProperty('--chroma',.36+.64*Math.sqrt(p))
      sky.style.filter=`saturate(${.09+1.04*p}) brightness(${.81+.21*p})`
      moon.setAttribute('cy',h*(narrow?.302-.019*p:.21-.078*p))
      clouds.style.opacity=(.62-.39*p)*(1-clamp(severity*1.6))
      plane.style.opacity=1-clamp(severity*5)
      moon.style.opacity=(.28+.72*p)*(1-clamp((severity-.2)*2.6))
      smog.style.display=severity?'':'none'
      smog.style.opacity=clamp(severity*3.5)
      blackout.style.display=smog.style.display
      blackout.style.opacity=.48*severity
    }
    if(changed || tick!==lastTick){
      // Stagger changes so only a few windows switch at a time.
      const step=changed?1:79
      for(let i=tick%step;i<windows.length;i+=step){
        const cycle=Math.floor((tick+78-i%79)/79)
        const value=Math.sin(i*16.78+cycle*87.34)*6437
        const power=1-clamp((severity-districts[i]*.12)*4)
        const roll=value-Math.floor(value)
        // Where a window comes in the order they light up, from 0 at a score of .18 to 1 at the best.
        // Each fades up over a few pounds instead of flicking on as the score passes it.
        const order=(roll-.254)/.656
        const lit=p<=.18 || order<0 || order>=1 ? roll<.11+.8*p : clamp(((p-.18)/.82-.88*order)/.12)
        windows[i].style.opacity=power*(lit+(1-lit)*.055)
      }
      lastTick=tick
    }
    if(severity>0){
      const period=Math.ceil(w/44)*44
      banks.forEach((bank,i)=>{
        const x=Math.floor(t*(6+i*2))%period-period
        const y=Math.round(h*(.42+.42*severity-i*(.09+.14*severity)))
        bank.setAttribute('transform',`translate(${x} ${y})`)
      })
    }
    stars.forEach((el,i)=>el.style.opacity=(.46+.42*Math.sin(i*49+t*(1+i%7*.31)))*(.38+.8*p))
    beacons.forEach((el,i)=>{
      const pulse=.18+.82*(.5+.5*Math.sin(3*t+4*i))**5
      el.style.opacity=i%5?pulse*(1-clamp(severity*2)):pulse*(1-severity)+.56*severity
    })
    if(severity>=.625) return
    for(const [i,cloud] of bands.entries()){
      const x=((i*.618+.38+t*(.024+.005*(i%3)))%1*1.45-.39)*w
      const y=(.315+.017*i+.009*Math.sin(i*13))*h
      cloud.setAttribute('transform',`translate(${Math.round(x)} ${Math.round(y)})`)
    }
    if(severity>=.2) return
    const u=(.42+t*.06)%1
    plane.setAttribute('transform',`translate(${Math.round(u*(w+100)-15)} ${Math.round(h*(narrow?.382-.025*u:.35-.023*u))}) rotate(-3)`)
    flash.style.opacity=Math.sin(6*t)>.56?1:0
  })
}
