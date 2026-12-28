window.paintHorizon=(canvas,city,t)=>{
  const ratio=Math.min(devicePixelRatio,2)
  const w=Math.round(canvas.clientWidth*ratio)
  const h=Math.round(canvas.clientHeight*ratio)
  if(canvas.width!==w) canvas.width=w
  if(canvas.height!==h) canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.save()

  // Crop the sides on tall screens, keeping the sun and the main peak in view.
  const width=Math.max(520,Math.min(720,w/h*600))
  const left=(720-width)/2,right=720-left
  const sx=w/width,sy=Math.min(h*.46/248,sx*1.85)
  const top=248-h/sy
  ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy)

  let seed=62
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  function tone(...colors){
    const position=t*(colors.length-1)
    const i=Math.min(colors.length-2,Math.floor(position))
    const channels=[0,2,4].map(offset=>{
      const start=parseInt(colors[i].slice(offset,offset+2),16)
      const end=parseInt(colors[i+1].slice(offset,offset+2),16)
      return Math.round(start+(end-start)*(position-i))
    })
    return 'rgb('+channels.join(',')+')'
  }
  function rect(x,y,width,height,color){
    ctx.fillStyle=color
    ctx.fillRect(x,y,width,height)
  }
  function disc(x,y,r,color){
    const radius=r*Math.sqrt(sx*sy)
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,y,radius/sx,radius/sy,0,0,2*Math.PI)
    ctx.fill()
  }
  function path(color,d,stroke=0){
    if(stroke){
      ctx.lineWidth=stroke
      ctx.strokeStyle=color
      ctx.stroke(new Path2D(d))
    }else{
      ctx.fillStyle=color
      ctx.fill(new Path2D(d))
    }
  }

  const sky=ctx.createLinearGradient(0,top,0,166)
  sky.addColorStop(0,tone('252859','696eb1','9499df','87c5ec','76cdef'))
  sky.addColorStop(.76,tone('4d528f','c899cf','ffb6ae','ffddd0','b8ebf2'))
  sky.addColorStop(1,tone('928ac6','f6acb0','ffbd88','ffe4aa','fff6d9'))
  rect(0,top,720,248-top,sky)

  ctx.globalAlpha=Math.max(0,1-2*t)
  for(let i=0;i<144;i++)disc(random()*720,top+random()*(130-top),random()*.95,'#fffae9')
  disc(570,42+t*170,13,'#fff6cf')
  ctx.globalAlpha=1

  const sunX=429+100*t,sunY=248-205*t
  const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,160)
  glow.addColorStop(0,'#fff5c4ed')
  glow.addColorStop(.42,'#ffd47977')
  glow.addColorStop(1,'#ffdd9900')
  rect(0,top,720,248-top,glow)
  disc(sunX,sunY,22,'#fffedf')
  ctx.globalAlpha=.08+t*.64
  ctx.fillStyle='#fffaf1'
  for(let i=0;i<13;i++){
    const x=random()*820-90,y=48+random()*80
    for(let j=0;j<7;j++){
      ctx.beginPath()
      ctx.ellipse(x+j*12,y-random()*5,10+random()*24,1+random()*3,0,0,2*Math.PI)
      ctx.fill()
    }
  }
  ctx.globalAlpha=1

  const far=tone('565991','9486bd','d799a5','abb7da','a4cfde')
  const mid=tone('393e74','605c95','977fa2','819dc2','78abc4')
  const dark=tone('1c254b','343965','514e7c','516f93','467891')
  const snow=tone('a5b2e2','ffbfb9','ffe5bf','fff9e7','fffff5')

  function cityscape(){
    path(far,'M260 168 Q355 145 386 106 L404 105 Q439 143 524 165Z')
    path(snow,'M365 126L386 106L404 105L425 125L406 116L408 123L393 114L386 120L383 116Z')
    const warm=tone('ffd88d','fff2b8','fff1c8')
    const cool=tone('bbceff','ffc4ab','a1cfda')
    for(const [layer,color] of [far,mid,dark].entries()){
      for(let x=-5;x<720;){
        const size=9+random()*22
        const y=155+layer*18-random()*(30+48*((x-430)/430)**2)
        rect(x,y,size,202-y,color)
        rect(x+size*.22,y-4,size*.42,5,color)
        rect(x,y,size*.24,202-y,'#2f38662b')
        if(random()<.4)rect(x+5,y-13,1,14,color)
        for(let u=x+3;u<x+size-2;u+=5){
          for(let v=y+4;v<197;v+=6){
            const light=random()
            if(light<.44)rect(u,v,2.6,2,light<.12?warm:cool)
          }
        }
        x+=size+1
      }
    }

    rect(0,195,720,53,tone('373f79','817cb6','e8a7aa','92c4dd','78d3db'))
    for(let i=0;i<650;i++){
      const x=random()*720,y=196+random()*52,length=random()*16
      const reflection=random()*66-Math.abs(x-sunX)
      const water=random()<.52?'#ffffff60':'#424d843a'
      rect(x,y,length,1,water)
      if(reflection>0 && t>.35){
        ctx.globalAlpha=Math.min(1,(t-.35)*10,reflection/12)
        rect(x,y,length,1,'#fff6bbcc')
        ctx.globalAlpha=1
      }
    }
    path(dark,'M0 197H720',5)
    ctx.translate(right,0)
    rect(-270,187,270,4,dark)
    for(const x of [-184,-65])rect(x,146,4,51,dark)
    path(dark,'M-244 193 Q-204 186 -182 146 Q-123 234 -63 146 Q-45 186 0 193',1.5)
  }

  function valley(){
    path(far,'M0 132L86 62L144 123L263 87L361 147L460 162L585 87L603 93L672 44L720 88V220H0Z')
    path(snow,'M610 89L672 44L720 88L683 69L684 81L658 63Z')
    path(mid,'M0 177L116 97L141 102L212 25L237 67L252 73L298 124L325 111L424 175V218H0Z')
    path(far,'M212 25L237 67L252 73L298 124L325 111L424 175L274 152L229 93L241 130L207 84Z')
    path(snow,'M106 104L116 97L141 102L212 25L237 67L252 73L288 113L244 82L253 99L223 72L211 42L200 84L195 68L168 105L174 86L139 113Z')
    path(snow,'M299 124L325 111L361 134L326 121L321 128L315 123Z')

    const pine=tone('1d2e52','374469','51617e','42777e','34796e')
    path(pine,'M0 133Q87 130 215 173T490 166L720 94V248H0Z')
    for(let i=0;i<190;i++){
      const x=random()*720,y=175-66*((x-351)/370)**2+random()*20
      path(pine,`M${x} ${y}l4 23h-8Z`)
    }
    path(tone('435384','696f99','88a29b','80c2a2','84d5ae'),'M0 181Q290 229 720 131V248H0Z')
    path(tone('304468','565d88','849677','afd98b','c5e88e'),'M0 157Q260 174 585 248H0Z')
    path(tone('8494c0','ffc692','fff0c1'),'M460 248Q382 224 457 213Q518 203 425 190Q541 201 465 216Q410 227 497 248Z')

    const roof=tone('714e74','df7877','ef8263')
    const windows=tone('ffce83','fff8c6','546a80')
    const shift=left*.45
    for(const [x,y,scale] of [[530-shift,190+shift*.2,.7],[590-shift,172+shift*.2,.48],[292,201,1]]){
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(scale,scale*sx/sy)
      ctx.translate(0,-24)
      rect(0,0,43,24,snow)
      rect(28,0,16,24,dark)
      rect(30,-18,5,15,dark)
      path(roof,'M-5 2L13 -14H32L50 2Z')
      for(const u of [4,16,32])rect(u,6,6,8,windows)
      ctx.restore()
    }
    for(let i=0;i<26;i++){
      const x=random()<.55?left+random()*width*.17:right-width*.11+random()*90
      const y=190+random()*80,scale=.3+random()
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(scale,scale*Math.sqrt(sx/sy))
      rect(-2,0,4,9,pine)
      path(pine,'M0 -82L10 -48L5 -51L16 -28L9 -31L22 0H-22L-10 -31L-16 -27L-5 -51L-10 -48Z')
      ctx.restore()
    }
    ctx.globalAlpha=t
    for(let i=0;i<190;i++)disc(random()*429,210+random()*38,random()*1.6,i%3?'#fff9f0':'#ff9682')
  }

  if(city)cityscape()
  else valley()
  ctx.restore()
}
