window.weatherView=(view,root,data,range,unit)=>{
  const polar=view==='aurora', desert=view==='desert', phone=innerWidth<720
  const figures=['weight','fat'].map((key,k)=>`<section><strong>${reading(key)}<small>${k?'%':unit}</small></strong>
      <span>${k?'Body fat':'Weight'}　${change(key)}${k?'%':' '+unit}</span>${records(key)}</section>`).join('')
  const backdrop=root.querySelector(".wx canvas")
  root.innerHTML=`<div class="wx"><canvas></canvas>
    ${chartHeader()}
    <article>${figures}</article>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
  </div>`
  const canvas=root.querySelector('canvas'),area=root.querySelector('article')
  const w=canvas.width=root.clientWidth,h=canvas.height=root.clientHeight,ctx=canvas.getContext('2d')
  let seed=12
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  function disc(x,y,r,color){
    ctx.fillStyle=color
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
  }
  function gradient(y1,y2,...colors){
    const paint=ctx.createLinearGradient(0,y1,0,y2)
    colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color))
    return paint
  }
  function fill(color){
    ctx.fillStyle=color
    ctx.fillRect(0,0,w,h)
  }
  function lights(){
    fill(gradient(0,h,'#150f2c','#272146','#543868','#1b1838','#131432'))
    for(let i=0;i<w*.45;i++)disc(rnd()*w,rnd()*h*.63,rnd()*.99,'#ffeffbcc')
    ctx.globalCompositeOperation='screen'
    for(let j=0;j<3;j++){
      const color=['#a571f2','#fa76bb','#57edca'][j]
      for(let x=-h*.3;x<w;x++){
        const t=x/w
        const y=h*(.34+.08*j+.11*Math.sin(t*6+j)+.042*Math.sin(t*13+2*j)+.02*Math.cos(21*t))
        const strength=.42+.22*Math.sin(t*9+j)+rnd()*.2
        ctx.globalAlpha=strength
        ctx.strokeStyle=gradient(y-h*.4,y,color+'00',color+'16',color+'44',color+'d5',color+'00')
        ctx.beginPath();ctx.moveTo(x+h*.19,y-h*.4);ctx.lineTo(x,y);ctx.stroke()
      }
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
    for(let j=0;j<3;j++){
      const ridge=['#675385','#382952','#181428'][j]
      ctx.fillStyle=ridge
      ctx.beginPath();ctx.moveTo(0,h)
      for(let x=0;x<=w;x+=2){
        const t=x/w
        ctx.lineTo(x,h*(.54+.054*j+.034*Math.sin(14*t+j)+.013*Math.cos(37*t)+rnd()*.008))
      }
      ctx.lineTo(w,h);ctx.fill()
    }
    ctx.fillStyle=gradient(.66*h,.87*h,'#74639a','#2b2147','#141224')
    ctx.fillRect(0,.66*h,w,.34*h)
    for(let i=0;i<w*2;i++){
      ctx.fillStyle=i%2?'#f5c2e72b':'#10142866'
      ctx.fillRect(rnd()*w,h*(.66+.15*rnd()**3),rnd()*42,1)
    }
  }
  function canyon(){
    fill(gradient(0,h,'#ed90a7','#ffd4ae','#f8b67e'))
    disc(w*.5,h*(phone?.46:.36),Math.min(w*.135,h*.18),'#fff3bf')
    ctx.save();ctx.scale(w/1000,h/700)
    for(const [color,d] of [
      ['#df7786','M0 300H120L180 400L290 410L314 369H360L398 455L581 445L625 365L632 317H673L680 387L705 408L740 369H777L810 400L1000 345V700H0Z'],
      ['#b44867','M0 250L40 237H92L99 315L121 326L138 390L229 454L398 487L573 492L758 445L808 367L829 365L847 290L920 282L931 390L1000 330V700H0Z'],
      ['#903751','M0 257L40 248L45 340L65 398L105 421L146 462L360 514L681 518L807 470L845 442L872 316L900 300L914 406L1000 334V700H0Z'],
      ['#582943','M0 420Q280 540 479 537T1000 430V700H0Z'],
      ['#321c36','M0 510Q275 581 496 574T1000 516V700H0Z']
    ]){ctx.fillStyle=color;ctx.fill(new Path2D(d))}
    ctx.restore()
    function cactus(x,y,s){
      ctx.save();ctx.translate(x*w,y*h);ctx.scale(s,s);ctx.strokeStyle='#321c36'
      ctx.lineCap='round';ctx.lineWidth=12
      ctx.stroke(new Path2D('M0 3V-159M0-64Q-32-64-32-90V-114M0-92Q26-92 26-118V-134'))
      ctx.restore()
    }
    cactus(.11,.78,phone?.45:.84);cactus(.157,.79,.29);cactus(.91,.79,phone?.35:.58)
    for(let i=0;i<w*h*.14;i++){
      ctx.fillStyle=i%2?'#ffebc825':'#65253f19'
      ctx.fillRect(w*rnd(),h*rnd(),1.2,1.2)
    }
  }
  function drizzle(){
    fill(gradient(0,h,'#271832','#392946','#1e1c36','#1f1124'))
    ctx.globalCompositeOperation='screen'
    ctx.filter='blur(8px)'
    for(let i=0;i<80;i++){
      const x=rnd()*w,y=h*(.2+.66*rnd())
      const color=['#ff89ac','#78bfea','#ffc297','#ba7ee9'][i%4]
      const r=6+rnd()*Math.min(56,w*.077)
      disc(x,y,r,color+(i%5?'4a':'ac'))
      ctx.fillStyle=color+'29';ctx.fillRect(x-r*.4,y,r*.8,r*4)
    }
    ctx.filter='none';ctx.globalCompositeOperation='source-over'
    fill('#1c0d2855')
    for(let i=0;i<w*.85;i++){
      const x=rnd()*w,y=rnd()*h,r=.7+5*rnd()**5
      ctx.save();ctx.translate(x,y);ctx.rotate(.14);ctx.scale(1,1+rnd()*.9)
      if(r>4){
        ctx.fillStyle=gradient(-50,0,'#180b2200','#170f2f70')
        ctx.fillRect(-r*.6,-50,1.2*r,50)
      }
      disc(0,0,r,gradient(-r,r,'#0a0617bb','#25103738','#faedff99'))
      disc(-r*.32,-r*.45,r*.17,'#fff6')
      ctx.restore()
    }
  }
  if(backdrop?.dataset.view===view && backdrop.width===w && backdrop.height===h){
    canvas.replaceWith(backdrop)
  }else if(polar)lights()
  else if(desert)canyon()
  else drizzle()
  canvas.dataset.view=view
  const height=area.clientHeight,pad=w*.055
  let svg=''
  for(const [k,key] of ['weight','fat'].entries()){
    const ids=data.map((_,i)=>i).filter(i=>data[i][key]!==null)
    const [low,high]=valueRange(key),span=high-low
    const y0=polar?.055:desert?.34:.31
    const place=row=>[pad+datePosition(row.date)*(w-2*pad),height*(y0+.185*k+.212*(high-row[key])/span)]
    const points=ids.map(i=>place(data[i])), target=place(goal)
    const color=k?'var(--wxB)':'var(--wxA)'
    svg+=`<path d="${curve(points,desert)}" stroke="${color}" stroke-width="2.5" fill="none"/>`
    svg+=goalMark(`M${points.at(-1)}L${target}`,target,color,desert?{halo:'var(--wxDot)'}:{})
    svg+=points.map(([x,y],j)=>`<g data-index="${ids[j]}" transform="translate(${x} ${y})"><circle r="7" fill="transparent"/><circle r="${j===ids.length-1?6:phone?2:3.4}" stroke="${color}" stroke-width="1.6" fill="${j===ids.length-1?color:'var(--wxDot)'}"/></g>`).join('')
  }
  area.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${height}">${svg}</svg>`)
}
