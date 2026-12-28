window.craftView = (view,root,data,range,unit)=>{
  const stitch=view==='stitch', deco=view==='tile', chalk=view==='chalk'
  const mobile=innerWidth<700
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')

  function digits(value){
    if(deco) return value
    const letters=['M29 7C13-4 3 21 4 43S14 74 27 60S45 4 28 6','M8 25L30 5L19 66M4 67L34 65','M5 22Q14 1 27 6C51 15 16 49 3 66L38 62','M7 15C29-4 51 13 20 33C50 29 34 77 3 62','M30 4L3 45L39 42M31 20L25 68','M39 5L13 7L7 34Q40 14 34 48Q26 77 2 61','M38 8C15-5-6 60 13 65C34 73 46 17 7 38','M5 10L38 6Q20 38 13 68M9 33L35 30','M18 33C48 12 32 0 18 8C-12 26 51 40 27 61C8 77-10 53 18 33','M35 29C5 53-1 14 22 6C50-3 28 56 5 67']
    const bitmap=['6999996','2622227','691248f','e16119e','99f1111','f8e1196','688e996','f112244','6996996','6997116']
    if(value==='—') return '<b>—</b>'
    const text=Array.from(value,(char,i)=>{
      const offset=i*(chalk?45:27)-(value.indexOf('.')<i?(chalk?28:17):0)
      if(chalk) return `<path transform="translate(${offset} ${i%2?1:0})" d="${char==='.'?'M6 64l1 -2':char==='~'?'M5 41Q13 27 21 36T38 32':letters[+char]}" stroke="currentColor" stroke-width="${char==='.'?8:4.5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      const bits=char==='.'?'0000008':char==='~'?'0005a00':bitmap[+char]
      return `<g transform="translate(${offset} 1)">${repeat(28,j=>{
        if(!(parseInt(bits[Math.floor(j/4)],16)&(8>>(j%4))))return ''
        return repeat(4,k=>`<use href="#small-x" x="${j%4*5+k%2*2.5}" y="${Math.floor(j/4)*5+Math.floor(k/2)*2.5}"/>`)
      })}</g>`
    }).join('')
    return `<svg aria-label="${value}" viewBox="0 0 ${value.length*(chalk?45:27)-(chalk?28:23)} ${chalk?74:37}">${text}</svg>`
  }
  function ribbon(){
    const flower=['....p.p....','...ppppp...','..pppyppp..','...ppppp...','....pmp....','.ss..m..ss.','..ss.m.ss..','...ssmss...','.....m.....']
    const color={p:'var(--pink)',s:'var(--teal)',y:'var(--yellow)',m:'var(--green)'}
    const petals=flower.map((row,y)=>Array.from(row,(c,x)=>c==='.'?'':`<use href="#small-x" x="${x*3}" y="${y*3}" color="${color[c]}"/>`).join('')).join('')
    return `<svg class="cr-ribbon"><defs><path id="small-x" d="M.1.1L2.2 2.2M2.2.1L.1 2.2" stroke="currentColor" stroke-width=".78" stroke-linecap="round"/><pattern id="ribbon" width="76" height="34" patternUnits="userSpaceOnUse"><g transform="translate(0 3)">${petals}${repeat(16,i=>`<use href="#small-x" color="var(--mauve)" x="${32+i*2.7}" y="${12+Math.abs(i%8-4)*3-6}"/>`)}</g></pattern></defs><rect width="100%" height="100%" fill="url(#ribbon)"/></svg>`
  }
  function fans(){
    const rays=repeat(15,i=>`<path transform="rotate(${(i-7)*10})" d="M0 0L-9-98 Q0-111 9-98Z" stroke="#dcb377" stroke-width=".9" fill="${['#543455','#754570','#9b597a','#925d85'][i%4]}"/>`)
    const motif=`<g id="fan">${rays}<path d="M-46-13Q-40-48 0-65Q40-48 46-13L0 0Z" fill="#32223b" stroke="#edc389"/>${repeat(7,i=>`<path d="M0 0L0 -${60-Math.abs(i-3)*5}" stroke="#e7af82" transform="rotate(${(i-3)*16})"/>`)}</g>`
    return `<svg class="cr-fans"><defs>${motif}<pattern id="fans" width="184" height="126" patternUnits="userSpaceOnUse">${repeat(4,row=>repeat(3,col=>`<use href="#fan" x="${col*184-92*(row%2)}" y="${row*63}"/>`))}</pattern></defs><rect width="100%" height="100%" fill="url(#fans)"/></svg>`
  }
  const captions=['weight','fat'].map((key,i)=>`<div class="cr-metric"><div class="cr-digits">${digits(reading(key))}<sup>${i?'%':unit}</sup></div>
      <span>${i?'Body fat':'Weight'}　${change(key)}${i?'%':' '+unit}</span>${records(key)}</div>`).join('')
  root.innerHTML=`<div class="craft">${chartHeader()}
    ${stitch?ribbon():deco?fans():''}
    <div class="cr-plot">${captions}</div>
    <div class="cr-time">${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</div>
    ${stitch?'<svg class="cr-ribbon"><rect width="100%" height="100%" fill="url(#ribbon)"/></svg>':''}</div>`
  const plot=root.querySelector('.cr-plot'),w=plot.clientWidth,h=plot.clientHeight
  let art='',pins=''
  if(chalk){
    const sketch=`<path d="M0 12L0 -12M-12 0L12 0M-6-6L6 6M-6 6L6-6" stroke="var(--yellow)" stroke-width="2"/>`
    art=repeat(7,i=>`<g transform="translate(${w*[.04,.39,.6,.94,.88,.11,.79][i]} ${h*[.13,.06,.92,.83,.94,.26,.11][i]}) scale(${mobile?.48:.88}) rotate(${i*15})">${sketch}</g>`)
    art+=`<g fill="none" stroke="var(--yellow)" stroke-width="2.7" transform="translate(${w*.76} ${h*.19}) scale(${mobile?.5:1.2}) rotate(-12)"><path d="M-65 0h130M-65 5h130M-60-22v46h16v-46zM60-24v47H44v-47zM-73-13v29h12v-29zm146 0v29H61v-29zM-35-12l-12-21m25 13-1-23M30 17l5 22M48 31l12 12"/></g>`
  }
  for(const [k,key] of ['weight','fat'].entries()){
    const rows=data.map((r,i)=>({...r,i})).filter(r=>r[key]!=null)
    const [low,high]=valueRange(key)
    const color=k?'var(--cb)':'var(--ca)'
    const top = deco ? .44 : chalk ? .32 : .42
    const place=r=>[10+datePosition(r.date)*(w-20),h*(top+k*(chalk?.15:.21)+(high-r[key])/(high-low)*(chalk?.18:.27))]
    const pts=rows.map(place), target=place(goal)
    const path=deco?'M'+pts.join('L'):curve(pts)
    art+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="${chalk?3:2.5}" stroke-linecap="round" ${stitch?'stroke-dasharray="4 4"':''}/>`
    if(chalk)art+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="1" transform="translate(1 -3)" opacity=".6"/>`
    pins+=goalMark(`M${pts.at(-1)}L${target}`,target,color)
    pins+=pts.map(([x,y],i)=>`<g data-index="${rows[i].i}" transform="translate(${x} ${y})" style="color:${color}"><circle r="7" fill="transparent"/>${stitch?'<path d="M-3-3L3 3M3-3L-3 3" stroke="currentColor" stroke-width="2"/>':deco?'<rect x="-3" y="-3" width="6" height="6" transform="rotate(45)" fill="currentColor"/>':'<circle r="3.6" fill="currentColor"/>'}${i===rows.length-1?'<circle r="9" stroke="currentColor" fill="none"/>':''}</g>`).join('')
  }
  plot.insertAdjacentHTML('afterbegin',`<svg class="cr-chart" width="${w}" height="${h}">${art}${pins}</svg>`)
}
