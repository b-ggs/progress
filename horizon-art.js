window.paintHorizon=(ctx,city,t,time)=>{
  const {width:w,height:h}=ctx.canvas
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

  const night=Math.max(0,1-2*t)
  for(let i=0;i<144;i++){
    ctx.globalAlpha=night*(.75+.25*Math.sin(time*(1+i%4*.3)+i*13))
    disc(random()*720,top+random()*(130-top),random()*.95,'#fffae9')
  }
  ctx.globalAlpha=night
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
    const x=(random()*820+30+time*(3+i%4*.9))%850-120,y=48+random()*80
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
            if(light<.44){
              if(light<.08)ctx.globalAlpha=sceneTools.clamp(1.2+Math.sin(time*(.45+light*6)+u*7+v)*1.1)
              rect(u,v,2.6,2,light<.12?warm:cool)
              ctx.globalAlpha=1
            }
          }
        }
        x+=size+1
      }
    }

    rect(0,195,720,53,tone('373f79','817cb6','e8a7aa','92c4dd','78d3db'))
    for(let i=0;i<650;i++){
      const x=random()*720,y=196+random()*52
      const wave=Math.sin(time*(.9+i%5*.2)+y*3+x*.08)
      const length=random()*16*(1+.25*wave)
      const reflection=random()*66-Math.abs(x-sunX)+wave*5
      const water=random()<.52?'#ffffff60':'#424d843a'
      rect(x+wave*2,y,length,1,water)
      if(reflection>0 && t>.35){
        ctx.globalAlpha=Math.min(1,(t-.35)*10,reflection/12)
        rect(x+wave*2,y,length,1,'#fff6bbcc')
        ctx.globalAlpha=1
      }
    }
    const ferry=left-24+(time*16+width*.27)%(width+90)
    ctx.save()
    ctx.translate(ferry,224+Math.sin(time*2)*.8)
    ctx.scale(1,sx/sy)
    for(let i=0;i<6;i++){
      const age=(time*.55+i/6)%1
      ctx.globalAlpha=.8*(1-age)
      rect(-14-age*42,age*5,7+age*12,1,'#fff8dc')
    }
    ctx.globalAlpha=1
    rect(-10,-9,20,5,snow)
    rect(-4,-12,9,3,dark)
    for(let x=-8;x<10;x+=4)rect(x,-8,2.5,2,warm)
    path(dark,'M-15 -5H17L11 0H-13Z')
    ctx.restore()
    path(dark,'M0 197H720',5)
    ctx.save()
    ctx.translate(right,0)
    rect(-270,187,270,4,dark)
    for(let i=0;i<8;i++){
      const distance=(time*(i%2?15:18)+i*101)%270
      const x=i%2?-distance:distance-270
      ctx.globalAlpha=Math.min(1,distance/12,(270-distance)/12)
      rect(x,185,5,2,i%2?'#ff937a':'#fff5be')
    }
    ctx.globalAlpha=1
    for(const x of [-184,-65])rect(x,146,4,51,dark)
    path(dark,'M-244 193 Q-204 186 -182 146 Q-123 234 -63 146 Q-45 186 0 193',1.5)
    ctx.restore()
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
      for(let i=0;i<8;i++){
        const age=(time*.16+i/8+scale)%1
        const drift=age*(20+7*Math.sin(time*.8+age*5+x))
        ctx.globalAlpha=.32*Math.sin(age*Math.PI)
        sceneTools.oval(ctx,32.5+drift,-18-age*34,2+age*6,3+age*4,'#fffaf1')
      }
      ctx.globalAlpha=1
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
      ctx.transform(1,0,.032*Math.sin(time*1.1-x*.04),1,0,0)
      rect(-2,0,4,9,pine)
      path(pine,'M0 -82L10 -48L5 -51L16 -28L9 -31L22 0H-22L-10 -31L-16 -27L-5 -51L-10 -48Z')
      ctx.restore()
    }
    ctx.globalAlpha=t
    for(let i=0;i<190;i++){
      const x=random()*429,y=210+random()*38
      disc(x+1.8*Math.sin(time*1.6-x*.06+y*.12),y,random()*1.6,i%3?'#fff9f0':'#ff9682')
    }

    for(let i=0;night && i<36;i++){
      const x=random()*720+8*Math.sin(time*.6+i)
      const y=181+random()*62+5*Math.cos(time*.9+i*7)
      ctx.globalAlpha=night*(.5+.5*Math.sin(time*1.8+i*5))
      disc(x,y,3,'#ffdf7233')
      disc(x,y,1.2,'#fff3a6')
    }
  }

  if(city)cityscape()
  else valley()

  const visibility=city?sceneTools.clamp((t-.36)/.14):1
  if(visibility){
    ctx.globalAlpha=.85*visibility
    const flock=left-16+(time*18+width*.55)%(width+106)
    for(const [dx,dy] of [[0,0],[-18,-6],[-27,8],[-43,-10],[-58,12]]){
      const x=flock+dx,y=61+dy+9*Math.sin(x*.025)+2*Math.sin(time*2+dx)
      const wing=3*Math.sin(time*6+dx)+1
      path(dark,`M${x-6} ${y-wing}q3 -1 6 ${wing}q3 ${-wing-1} 6 ${-wing}`,1.4)
    }
  }

  ctx.restore()
}
