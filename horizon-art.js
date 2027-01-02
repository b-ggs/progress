// The look at each score was packed into a few pounds of fat loss around dusk and dawn.
// Each pair is [pounds lost since a score of .18, pounds at which that look used to appear],
// spaced so every pound changes the scene by about the same amount. The looks meet again
// at 10.2 lb (a score of .42).
const horizonPacing=[[0,0],[1,2.8],[1.5,3.8],[2,4.2],[3,5],[4,5.8],[5.8,6.9],[8,8.7],[10.16,10.16],[12,10.9],[14,11.9],[15,12.3],[15.5,12.5],[16,13],[24,24]]
function pacedScore(score){
  if(score<=.18 || score>=1)return score
  const start=Math.cbrt(.18),perPound=(1-start)/24
  const pounds=(Math.cbrt(score)-start)/perPound
  const i=horizonPacing.findIndex(([at])=>at>=pounds)
  const [from,fromLook]=horizonPacing[i-1],[to,toLook]=horizonPacing[i]
  const look=fromLook+(toLook-fromLook)*(pounds-from)/(to-from)
  return (start+look*perPound)**3
}

window.paintHorizon=(ctx,city,score,time)=>{
  const t=pacedScore(score)
  const {width:w,height:h}=ctx.canvas
  ctx.save()

  // Crop the sides on tall screens, keeping the sun and the main peak in view.
  const width=Math.max(city?332:520,Math.min(720,w/h*600))
  const left=(720-width)*(city?.61:.5),right=left+width
  const sx=w/width,sy=Math.min(h*(city?.52:.46)/248,sx*1.85)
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
  if(city){
    sky.addColorStop(0,tone('101c2e','304057','838bd1','6cafdf','60c9e6'))
    sky.addColorStop(.7,tone('29394b','526475','edb7c5','b8dfee','aee9f1'))
    sky.addColorStop(1,tone('435569','859099','ffd1a3','ffedc3','fff3d6'))
  }else{
    sky.addColorStop(0,tone('191e29','333b48','9499df','87c5ec','76cdef'))
    sky.addColorStop(.76,tone('343b48','5b636f','ffb6ae','ffddd0','b8ebf2'))
    sky.addColorStop(1,tone('4b535f','7b828a','ffbd88','ffe4aa','fff6d9'))
  }
  rect(0,top,720,248-top,sky)

  // Rain and heavy cloud hold through 25% body fat, then clear toward the goal.
  const storm=sceneTools.clamp((.42-t)/.12)
  const severity=sceneTools.severity(t)
  const snowfall=city?0:sceneTools.clamp(severity*4)
  const night=Math.max(0,1-2*t)*(1-storm)
  for(let i=0;i<144;i++){
    ctx.globalAlpha=night*(.75+.25*Math.sin(time*(1+i%4*.3)+i*13))
    disc(random()*720,top+random()*(130-top),random()*.95,'#fffae9')
  }
  ctx.globalAlpha=night
  disc(570,42+t*170,13,'#fff6cf')
  ctx.globalAlpha=1

  const sunX=429+100*t,sunY=248-205*t+(city?20*t**3:0)
  const glow=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,160)
  glow.addColorStop(0,'#fff5c4ed')
  glow.addColorStop(.42,'#ffd47977')
  glow.addColorStop(1,'#ffdd9900')
  ctx.globalAlpha=1-storm
  rect(0,top,720,248-top,glow)
  disc(sunX,sunY,22,'#fffedf')
  ctx.globalAlpha=(.08+t*.64)*(1-storm)
  ctx.fillStyle='#fffaf1'
  for(let i=0;i<13;i++){
    const x=(random()*820+30+time*(3+i%4*.9))%850-120,y=city?82+random()*57:48+random()*80
    for(let j=0;j<7;j++){
      ctx.beginPath()
      ctx.ellipse(x+j*12,y-random()*5,10+random()*24,1+random()*(city?1:3),0,0,2*Math.PI)
      ctx.fill()
    }
  }
  ctx.globalAlpha=1
  if(storm)stormClouds()

  const far=tone('3a424f','565f6b','d799a5','abb7da','a4cfde')
  const mid=tone('2a313c','414a56','977fa2','819dc2','78abc4')
  const dark=tone('151a22','252c37','514e7c','516f93','467891')
  const snow=tone('6d7682','8b939c','ffe5bf','fff9e7','fffff5')

  function stormClouds(){
    const random=sceneTools.randomizer(city?105:317)
    const light=tone('3b4350','626b77','d7a5ac'),shade=tone('232935','3d4551','a58aa8')
    for(let i=0;i<30;i++){
      const y=top+(i+random())/30*(118-top)
      const x=(random()*1180+time*(3+i%4*1.6))%1180-300
      ctx.globalAlpha=storm*(.3+.25*random())
      ctx.fillStyle=i%3?shade:light
      ctx.beginPath()
      for(let j=0;j<5;j++){
        const puffX=x+j*38,puffY=y-random()*12,radius=(34+random()*40)*(city?1.6:1)
        ctx.moveTo(puffX+radius,puffY)
        ctx.ellipse(puffX,puffY,radius,(9+random()*13)*(city?.56:1),0,0,2*Math.PI)
      }
      ctx.fill()
    }
    ctx.globalAlpha=1
  }

  function rain(){
    const random=sceneTools.randomizer(91)
    const height=248-top
    ctx.beginPath()
    for(let i=0;i<210;i++){
      const speed=230+random()*130,length=8+random()*9
      const y=top+(random()*height+time*speed)%height
      const x=random()*760-(y-top)*.18%40
      ctx.moveTo(x,y)
      ctx.lineTo(x-length*.18,y+length)
    }
    ctx.globalAlpha=.34*storm*(1-snowfall)
    ctx.lineWidth=.7
    ctx.strokeStyle='#cfd9e4'
    ctx.stroke()
  }

  function squall(){
    const random=sceneTools.randomizer(502)
    const height=248-top
    ctx.lineCap=city?'butt':'round'
    for(let layer=0;layer<3;layer++){
      ctx.beginPath()
      for(let i=0;i<420-layer*90;i++){
        const speed=(1+layer*.4)*(.7+random()*.6)
        const x=(random()*800+time*speed*(city?-148:110))%800
        const y=top+(random()*height+time*speed*(city?360:62))%height
        const start=(x+800)%800-40
        const length=city?16*speed:severity*severity*6*speed
        ctx.moveTo(start,y)
        ctx.lineTo(start+(city?-.41:1)*length,y+(city?length:length*.56+.4))
      }
      ctx.lineWidth=city?.55+layer*.18:1+layer*.72
      ctx.globalAlpha=city?severity*.36:snowfall*(.16+layer*.1)
      ctx.strokeStyle='#dbe7ef'
      ctx.stroke()
    }
  }

  function cityscape(){
    path(far,'M260 168 Q355 145 386 106 L404 105 Q439 143 524 165Z')
    path(snow,'M365 126L386 106L404 105L425 125L406 116L408 123L393 114L386 120L383 116Z')
    if(severity){
      ctx.globalAlpha=sceneTools.clamp(severity*1.8)
      rect(0,top,720,166-top,sceneTools.gradient(ctx,top,166,[0,'#101723'],[.72,'#252e3c'],[1,'#444e5a']))
      ctx.globalAlpha=1
    }
    const warm=tone('c9a468','fff2b8','fff1c8')
    const cool=tone('5d6876','ffc4ab','a1cfda')
    const span=Math.min(1,width/480)
    for(const [layer,color] of [far,mid,dark].entries()){
      for(let x=-5;x<720;){
        const size=9+random()*22
        const y=155+layer*18-random()*(30+48*((x-430)/430)**2)
        const block=Math.floor((x+5)/72)
        const outage=sceneTools.clamp((severity-(block*7+layer*3)%10*.087)/.14)
        rect(x,y,size,202-y,color)
        rect(x+size*.22,y-4,size*.42,5,color)
        rect(x,y,size*.24,202-y,'#2f38662b')
        if(random()<.4)rect(x+5,y-13,1,14,color)
        if(outage){
          ctx.globalAlpha=outage*(.63+layer*.12)
          rect(x,y,size,202-y,'#060b13')
          rect(x+size*.22,y-4,size*.42,4,'#060b13')
          ctx.globalAlpha=1
        }
        for(let u=x+3;u<x+size-2;u+=5){
          for(let v=y+4;v<197;v+=6){
            const light=random()
            if(light<.44){
              if(light<.08)ctx.globalAlpha=sceneTools.clamp(1.2+Math.sin(time*(.45+light*6)+u*7+v)*1.1)
              if(light>.006)ctx.globalAlpha*=1-outage
              rect(u,v,2.6,2,light<.12?warm:cool)
              ctx.globalAlpha=1
            }
          }
        }
        const haze=sceneTools.clamp(1.5-Math.abs((right-x)/span-105)/135)
        ctx.globalAlpha=haze*.68*(1-severity)
        rect(x,y,size,195-y,far)
        ctx.globalAlpha=1
        x+=size+1
      }
    }
    rect(0,195,720,53,tone('262d38','464f5b','e8a7aa','92c4dd','78d3db'))
    for(let i=0;i<650;i++){
      const x=random()*720,y=196+random()*52
      const wave=Math.sin(time*(.9+i%5*.2)+y*3+x*.08)
      const length=random()*16*(1+.25*wave)
      const reflection=random()*66-Math.abs(x-sunX)+wave*5
      const water=random()<.52?'#ffffff60':'#424d843a'
      rect(x+wave*2,y,length,1,water)
      if(severity && i%3===0){
        ctx.globalAlpha=severity
        const crest=x+wave*4
        const rise=severity*(2+wave)
        ctx.fillStyle=water
        ctx.beginPath()
        ctx.moveTo(crest,y)
        ctx.lineTo(crest+length*.65,y-rise)
        ctx.lineTo(crest+length,y+1)
        ctx.fill()
        ctx.globalAlpha=1
      }
      if(reflection>0 && t>.35){
        ctx.globalAlpha=Math.min(1,(t-.35)*10,reflection/12)
        rect(x+wave*2,y,length,1,'#fff6bbcc')
        ctx.globalAlpha=1
      }
    }
    const ferry=left-24+(time*16+width*.27)%(width+90)
    ctx.save()
    ctx.translate(ferry,224+Math.sin(time*2)*.8)
    const scale=1+1.3*(1-span)
    ctx.scale(scale,scale*sx/sy)
    if(severity)ctx.rotate(severity*.14*Math.sin(time*3))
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
    ctx.scale(span,1)
    const steel=tone('0b1421','182433','3a365e','335075','28627c')
    path(steel,'M-306 197L-270 186V197Z')
    rect(-270,186,270,5,steel)
    rect(-270,186,270,1,cool)
    for(let i=0;i<8;i++){
      const distance=(time*(i%2?15:18)+i*101)%270
      const x=i%2?-distance:distance-270
      ctx.globalAlpha=Math.min(1,distance/12,(270-distance)/12)
      rect(x,185,5,2,i%2?'#ff937a':'#fff5be')
    }
    ctx.globalAlpha=1
    for(const x of [-184,-65]){
      rect(x,135,5,62,steel)
      rect(x,135,1,51,cool)
    }
    path(steel,'M-270 187 Q-209 179 -182 139 Q-123 216 -63 139 Q-45 179 0 187',1.8)
    for(let i=1;i<12;i++){
      const u=i/12,y=139+154*u*(1-u)
      rect(-182+119*u,y,1,186-y,steel)
    }
    ctx.restore()
  }

  function valley(){
    path(far,'M0 132L86 62L144 123L263 87L361 147L460 162L585 87L603 93L672 44L720 88V220H0Z')
    path(snow,'M610 89L672 44L720 88L683 69L684 81L658 63Z')
    path(mid,'M0 177L116 97L141 102L212 25L237 67L252 73L298 124L325 111L424 175V218H0Z')
    path(far,'M212 25L237 67L252 73L298 124L325 111L424 175L274 152L229 93L241 130L207 84Z')
    path(snow,'M106 104L116 97L141 102L212 25L237 67L252 73L288 113L244 82L253 99L223 72L211 42L200 84L195 68L168 105L174 86L139 113Z')
    path(snow,'M299 124L325 111L361 134L326 121L321 128L315 123Z')

    const cover=sceneTools.clamp((severity-.06)*1.65)
    if(severity){
      ctx.globalAlpha=sceneTools.clamp(severity*1.25)
      rect(0,top,720,220-top,sceneTools.gradient(ctx,top,220,[0,'#192331'],[.59,'#384555'],[.82,'#8795a3'],[1,'#bdcad4']))
      ctx.globalAlpha=1
    }
    ctx.globalAlpha=.46*(1-severity)
    rect(0,88,720,119,sceneTools.gradient(ctx,88,207,[0,'transparent'],[.6,snow],[1,'transparent']))
    ctx.globalAlpha=1
    const pine=tone('141c22','26323a','51617e','42777e','34796e')
    path(pine,'M0 133Q87 130 215 173T490 166L720 94V248H0Z')
    if(cover){
      ctx.globalAlpha=cover*.8
      path('#8d9fb0','M0 133Q87 130 215 173T490 166L720 94V248H0Z')
      ctx.globalAlpha=1
    }
    for(let i=0;i<190;i++){
      const x=random()*720,y=175-66*((x-351)/370)**2+random()*20
      path(pine,`M${x} ${y}l4 23h-8Z`)
    }
    if(severity){
      ctx.globalAlpha=severity*.78
      rect(0,90,720,130,sceneTools.gradient(ctx,90,205,[0,'#b1bfce00'],[1,'#b1bfce']))
      ctx.globalAlpha=1
    }
    const pasture=sceneTools.gradient(ctx,156,248,
      [0,tone('2b353c','434f54','88a29b','80c2a2','8eb987')],
      [1,tone('172731','26363b','57736a','569e80','42886b')])
    path(pasture,'M0 181Q290 229 720 131V248H0Z')
    const meadow=sceneTools.gradient(ctx,165,248,
      [0,tone('212b31','37444a','849677','afc67b','aac875')],
      [1,tone('111e25','1f3032','53645b','568956','5b995c')])
    path(meadow,'M0 157Q260 174 585 248H0Z')
    path(tone('545d66','757b80','ffc692','ffdba9','fff0c1'),'M460 248Q382 224 457 213Q518 203 425 190Q541 201 465 216Q410 227 497 248Z')

    if(cover){
      ctx.globalAlpha=cover
      path('#a5b6c6','M0 181Q290 229 720 131V248H0Z')
      path('#8497aa','M0 157Q260 174 585 248H0Z')
      path('#5b7084','M460 248Q382 224 457 213Q518 203 425 190Q541 201 465 216Q410 227 497 248Z')
      ctx.globalAlpha=1
    }

    const roof=tone('3f3a42','6b5459','df7877','e77d6d','ef8263')
    const windows=tone('c79a5c','fff8c6','546a80')
    const shift=left*.45
    for(const [x,y,scale] of [[530-shift,190+shift*.2,.7],[590-shift,172+shift*.2,.48],[292,201,1]]){
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(scale,scale*sx/sy)
      ctx.globalAlpha=.18+.24*(1-storm)
      const shadow=(x-sunX)*.18
      path('#122845',`M0 0H44L${44+shadow} 7L${shadow} 7Z`)
      ctx.globalAlpha=1
      ctx.translate(0,-24)
      rect(0,0,43,24,snow)
      rect(28,0,16,24,dark)
      rect(30,-18,5,15,dark)
      const outage=sceneTools.clamp((severity-scale*.93+.15)/.15)
      for(let i=0;i<8;i++){
        const age=(time*.16+i/8+scale)%1
        const drift=age*(20+7*Math.sin(time*.8+age*5+x))
        ctx.globalAlpha=.32*Math.sin(age*Math.PI)*(1-outage)
        sceneTools.oval(ctx,32.5+drift,-18-age*34,2+age*6,3+age*4,'#fffaf1')
      }
      ctx.globalAlpha=1
      rect(0,2,44,3,'#38293c3b')
      path(roof,'M-5 2L13 -14H32L50 2Z')
      path('#39233947','M13 -14H32L50 2H31Z')
      if(cover){
        ctx.globalAlpha=cover
        path('#d0dce5','M-6 2L12 -16H33L51 2L34 0L28 2L13 -2Z')
        ctx.globalAlpha=1
      }
      for(const u of [4,16,32]){
        rect(u,6,6,8,windows)
        if(outage){
          ctx.globalAlpha=outage
          rect(u,6,6,8,'#172432')
          ctx.globalAlpha=1
        }
      }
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
      if(cover){
        ctx.globalAlpha=cover
        path('#b7c7d5','M0 -82L9 -51L0 -61L-9 -51ZM-5 -51L0 -55L5 -51L15 -30L0 -41L-15 -30ZM-10 -31L0 -35L9 -31L21 -2L0 -18L-21 -2Z')
      }
      ctx.restore()
    }
    if(severity){
      ctx.globalAlpha=severity*.58
      rect(0,115,720,133,sceneTools.gradient(ctx,115,248,[0,'#adbdcd00'],[.55,'#adbdcd'],[1,'#43586c']))
      ctx.globalAlpha=1
    }
    ctx.globalAlpha=t*(1-storm)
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

  const visibility=city?sceneTools.clamp((t-.36)/.14):1-storm
  if(visibility){
    ctx.globalAlpha=.85*visibility
    const flock=left-16+(time*18+width*(city?.24:.55))%(width+106)
    for(const [dx,dy] of [[0,0],[-18,-6],[-27,8],[-43,-10],[-58,12]]){
      const x=flock+dx,y=61+dy+9*Math.sin(x*.025)+2*Math.sin(time*2+dx)
      const wing=3*Math.sin(time*6+dx)+1
      path(dark,`M${x-6} ${y-wing}q3 -1 6 ${wing}q3 ${-wing-1} 6 ${-wing}`,1.4)
    }
  }
  if(storm && snowfall<1)rain()
  if(severity)squall()

  ctx.restore()
}
