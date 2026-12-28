{
  const {clamp,randomizer,mix,gradient,oval,shape}=sceneTools
  const {sin,cos,PI}=Math
  const ink='#1a1016'
  const silhouette='#090f1b'
  const cloudTop=new Path2D('M-79 2Q-77 -4 -57 -4Q-53 -15 -36 -13Q-32 -22 -22 -20C-16 -44 18 -45 26 -24Q44 -27 49 -12Q71 -14 77 0Q36 4 -79 2Z')
  const cloudShade=new Path2D('M-65 1Q-52 -10 -31 -8Q-24 -24 -4 -17Q19 -28 31 -12Q52 -14 61 1Z')

  function paintDaySky(ctx,id,t,top,horizon){
    const beach=id==='barefoot'
    const marsh=id==='flyway'
    const daylight=.5*t+.5*clamp((t-.32)/.06)
    const zenith=marsh?mix(t,'090f18','182349'):
      mix(daylight,'15182b','344169','89b4fa',beach?'74c7ec':'b4befe',beach?'89dceb':'b4befe')
    const mid=marsh?mix(t,'1b2534','433650','60254a'):
      mix(daylight,'282838','534364','b4befe',beach?'b4befe':'cba6f7',beach?'f5c2e7':'f4cde9')
    const edge=marsh?mix(t,'384351','b77380','ff6360'):
      mix(daylight,'5a4551','f2cdcd',beach?'f5c2e7':'cba6f7')
    const light=marsh?mix(t,'525d69','e89384','ffb555'):
      mix(daylight,'705867','eba0ac',beach?'fab387':'f2cdcd')
    ctx.fillStyle=gradient(ctx,top,horizon,[0,zenith],[.68,mid],[.86,edge],[1,light])
    ctx.fillRect(0,top,720,480-top)
    return {mid,edge}
  }

  function stroke(ctx,color,width,d){
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke(new Path2D(d))
  }

  function glow(ctx,x,y,r,color,alpha){
    const light=ctx.createRadialGradient(x,y,0,x,y,r)
    light.addColorStop(0,color)
    light.addColorStop(1,color+'00')
    ctx.globalAlpha=alpha
    ctx.fillStyle=light
    ctx.fillRect(x-r,y-r,r*2,r*2)
    ctx.globalAlpha=1
  }

  function cloud(ctx,x,y,size,top,shade,height=1){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(size,size*height)
    ctx.fillStyle=top
    ctx.fill(cloudTop)
    ctx.fillStyle=shade
    ctx.fill(cloudShade)
    ctx.restore()
  }

  function ridge(ctx,width,base,height,color,phase){
    const random=randomizer(7481+phase)
    ctx.beginPath()
    ctx.moveTo(0,480)
    for(let x=0;x<=width+4;x+=4){
      const rise=sin(x*.021+phase)+.4*cos(x*.046-phase)+.22*sin(x*.098)+.13*random()
      ctx.lineTo(x,base+height*rise)
    }
    ctx.lineTo(width,480)
    ctx.fillStyle=color
    ctx.fill()
  }

  function birds(ctx,time,count,x,y,scale,color){
    for(let i=0;i<count;i++){
      const row=Math.ceil(i/2)
      const wing=sin(3.6*time+i)*3.7
      const size=scale*(1-.035*row)
      ctx.save()
      ctx.translate(x-row*14,y+(i%2?1:-1)*row*6+sin(i+time)*3)
      ctx.scale(size,size)
      stroke(ctx,color,1.25,'M-6 '+wing+'Q-2 -3 0 0Q2 -3 6 '+wing)
      ctx.restore()
    }
  }

  function sky(ctx,id,t,{left,top},time,horizon,sunX,sunY,radius){
    // Keep the shoreline in frame even when the shared grid crops its bottom edge.
    if(top>0){
      ctx.translate(0,top)
      ctx.scale(1,ctx.canvas.height/ctx.getTransform().d/480)
      top=0
    }
    const {mid,edge}=paintDaySky(ctx,id,t,top,horizon)
    const width=720-2*left
    ctx.translate(left,0)
    const random=randomizer(7481)
    const marsh=id==='flyway'
    const summit=id==='cloudbreak'
    for(let i=0;i<110;i++){
      const x=random()*width,y=top+random()*(266-top),r=random()
      ctx.globalAlpha=(.22+.2*sin(time+i))*(1-t)
      oval(ctx,x,y,r,r,marsh?'#ffeabb':'#f5e0dc')
    }
    ctx.globalAlpha=1
    ctx.save()
    ctx.beginPath()
    glow(ctx,sunX,sunY,marsh?150:125,marsh?'#ffc766':summit?'#b4befe':'#fab387',.7*t)
    glow(ctx,sunX,sunY,radius*2,marsh?'#ffdc91':'#f9e2af',t)
    const sun=marsh?mix(t,'626475','ffb571','fffbd1'):mix(t,'866c7d','fab387',summit?'f5e0dc':'f9e2af')
    oval(ctx,sunX,sunY,radius,radius,sun)
    ctx.restore()
    for(let i=0;i<18;i++){
      const x=(random()*(width+280)+time*(2+5*random()))%(width+280)-140
      const y=281+random()*79,size=.15+random()*.84
      ctx.globalAlpha=(.25+random()*.55)*(1-.62*t)
      cloud(ctx,x,y,size,mid,edge,.46)
    }
    ctx.globalAlpha=1
  }

  function weather(ctx,t,time,width,snow,color){
    if(t===1)return
    const random=randomizer(141)
    ctx.globalAlpha=(1-t)**2*.38
    ctx.beginPath()
    for(let i=0;i<230;i++){
      const y=263+(random()*226+time*(snow?26:158))%226
      const x=random()*(width+110)-y*.23
      if(snow)oval(ctx,x+sin(time+i)*6,y,1.4,1.4,color)
      else{
        ctx.moveTo(x,y)
        ctx.lineTo(x-2,y+7)
      }
    }
    if(!snow){
      ctx.strokeStyle=color
      ctx.lineWidth=.8
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }

  function reflections(ctx,t,time,width,sunX,top,bottom){
    const random=randomizer(889)
    const beach=top===367
    for(let i=0;i<(beach?700:880);i++){
      const depth=random()
      const x=random()*width+4*sin(depth*150+time*1.3)
      ctx.globalAlpha=.24+.18*sin(time*2+i)
      ctx.fillStyle=beach?(i%3?'#f5e0dc':'#352939'):(i%3?'#ffd9ac':'#142642')
      ctx.fillRect(x,top+depth*(bottom-top),random()*(7+depth*19),.45+depth*1.1)
    }
    for(let i=0;i<210;i++){
      const depth=random()
      const x=sunX+(random()-.5)*(18+85*depth)+sin(i+time*1.7)*4
      ctx.globalAlpha=t*(.53+.44*cos(time*2+i))
      ctx.fillStyle=beach?(i%3?'#f9e2af':'#fab387'):(i%3?'#fff7b4':'#ff9949')
      ctx.fillRect(x,top+depth*(bottom-top),random()*18+1,.6+depth*1.5)
    }
    ctx.globalAlpha=1
  }

  function palm(ctx,time,x,y,scale){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(scale,Math.abs(scale))
    shape(ctx,ink,'M-73 209Q9 95 -3 0L4 0Q25 86 -49 209Z')
    for(let i=0;i<10;i++){
      ctx.save()
      ctx.scale(.89,.43)
      ctx.rotate(-3.33+i*.427+.055*sin(time*1.7+i))
      ctx.scale(.71+.35*sin(i*4)**2,1)
      const sway=sin(time*1.6+i)*9
      stroke(ctx,ink,2,'M0 0Q55 -43 127 '+(18+sway))
      ctx.beginPath()
      for(let j=0;j<32;j++){
        const u=j/32,x=110*u+17*u*u,y=-86*u+(104+sway)*u*u
        const length=sin(u*PI)*26+4
        const tip=x+5+u*12,drop=y+length+sin(j*23+time)*4
        ctx.moveTo(x,y)
        ctx.lineTo(tip,drop)
        ctx.lineTo(tip-7,drop-length*.84)
      }
      ctx.fillStyle=ink
      ctx.fill()
      ctx.restore()
    }
    oval(ctx,3,5,7,7,ink)
    ctx.restore()
  }

  window.paintBarefoot=(ctx,t,frame,time)=>{
    const width=720-2*frame.left,sunX=width*.588
    sky(ctx,'barefoot',t,frame,time,367,sunX,391-t*74,32)
    ridge(ctx,width,379,12,mix(t,'352939','705867'),2)
    const water=mix(t,'211924','705867','74c7ec')
    const foam=mix(t,'9c7f92','debad4','f5e0dc')
    ctx.fillStyle=gradient(ctx,367,475,[0,mix(t,'5a4551','b4befe')],[.15,water],[.62,mix(t,'352939','94e2d5')],[1,water])
    ctx.fillRect(0,367,width,113)
    reflections(ctx,t,time,width,sunX,367,462)

    const shore=x=>434+10*sin(x/width*5+.8)+5*sin(x*.038+time*.7)+7*sin(time*1.19)
    function wave(base,phase,depth,color){
      ctx.beginPath()
      for(let x=-3;x<width+4;x+=3){
        const ripple=.55*sin(x*.061+time*1.4+phase)+.32*sin(x*.111-time)+.16*cos(x*.267+phase)
        ctx.lineTo(x,base(x)+depth*ripple)
      }
      ctx.lineTo(width,490)
      ctx.lineTo(0,490)
      ctx.fillStyle=color
      ctx.fill()
    }
    for(let i=0;i<5;i++){
      const u=(i/5+time*.119)%1
      const crest=x=>369+u*u*(shore(x)-372)
      const y=crest(width/2)
      ctx.globalAlpha=sin(PI*u)*.48
      wave(crest,i,u*7,gradient(ctx,y,y+18,[0,foam],[1,'#f5e0dc00']))
      wave(x=>crest(x)+.65+3*u,i,u*7,gradient(ctx,y,y+12,[0,water],[1,'#94e2d500']))
    }
    ctx.globalAlpha=1
    wave(shore,1,5,foam)
    const sand=gradient(ctx,425,480,[0,mix(t,'352939','f2cdcd')],[1,mix(t,'211924','fab387')])
    wave(x=>shore(x)+3+sin(x*.09+time),1,5,sand)
    const random=randomizer(951)
    for(let i=0;i<240;i++){
      const x=random()*width
      oval(ctx,x,shore(x)+random()*7,random()*3,.65,'#f5e0dc88')
    }
    for(let i=0;i<470;i++){
      const x=random()*width,y=436+random()*44,size=random()*1.3
      if(y>shore(x)+5)oval(ctx,x,y,size,.45,i%2?'#f5e0dc55':'#44313b30')
    }
    glow(ctx,sunX,439,67,'#f9e2af',t*.76)
    birds(ctx,time,Math.floor(7*t),width*.66+22*sin(time*.32),301,1,ink)
    palm(ctx,time,36,333,1)
    palm(ctx,time,width-9,352,-.75)
    weather(ctx,t,time,width,false,'#debad4')
  }

  window.paintCloudbreak=(ctx,t,frame,time)=>{
    const width=720-2*frame.left
    sky(ctx,'cloudbreak',t,frame,time,354,width*.585,413-t*113,34)
    ridge(ctx,width,358,27,mix(t,'352939','eba0ac'),1)
    ridge(ctx,width,382,25,mix(t,'211924','5a4551'),3)
    for(let layer=0;layer<6;layer++){
      const random=randomizer(40+layer)
      const top=mix(t,'705867',layer<3?'f5e0dc':'f5c2e7')
      const shade=mix(t,'352939',layer<3?'b4befe':'cba6f7')
      for(let i=0;i<17;i++){
        const x=(random()*(width+216)+time*(2+layer)*1.5)%(width+216)-108
        const y=363+layer*22+random()*21+22*(t-1)
        cloud(ctx,x,y,.49+random()*.86,top,shade)
      }
    }
    const x=width/2-44
    shape(ctx,ink,'M0 405L'+(x-61)+' 420l24 -12 39 -4 27 3 -8 13 -24 6 -18 31 -32 23H0Z')
    ctx.save()
    ctx.translate(x,405)
    oval(ctx,0,-33,4,4,ink)
    shape(ctx,mix(t,'5a4551','f38ba8'),'M-4 -29L4 -29L6 -12H-6Z')
    stroke(ctx,ink,3,'M-4 -14L-7 0M3 -14L6 0M3 -26L9 -16M-4 -26L-9 -15')
    stroke(ctx,'#fab387',3,'M0 -28Q-9 '+(-30+sin(time*3)*4)+' -18 -27T-38 '+(-30+sin(time*4)*4))
    ctx.restore()
    birds(ctx,time,6,width/2+108+26*sin(time*.44),333,.95,ink)
    weather(ctx,t,time,width,true,'#f5e0dc')
  }

  window.paintFlyway=(ctx,t,frame,time)=>{
    const width=720-2*frame.left
    sky(ctx,'flyway',t,frame,time,385,width*.413,413-t*80,64)
    ridge(ctx,width,381,8,mix(t,'222837','823153'),2)
    ridge(ctx,width,390,10,mix(t,'151f2d','4a2646'),4)
    ctx.fillStyle=gradient(ctx,385,480,[0,mix(t,'364658','ff9066')],[.49,mix(t,'253549','c74761')],[1,'#261d38'])
    ctx.fillRect(0,385,width,95)
    reflections(ctx,t,time,width,width*.413,385,480)
    for(let i=0;i<6;i++){
      if(t<=.1+i*.14)continue
      const x=((.47+i*.213)*(width+180)+time*(14+i*2))%(width+180)-90
      birds(ctx,time,7,x,303+i*11,.6+i*.11,silhouette)
    }
    ctx.save()
    ctx.translate(width/2+58,438)
    stroke(ctx,silhouette,1.5,'M-8 -18L-14 4M-2 -18L0 4')
    oval(ctx,-6,-23,15,6,silhouette,-.15)
    stroke(ctx,silhouette,3,'M-20 -25Q-26 -29 -15 -40Q-7 -54 -19 -54')
    oval(ctx,-19,-54,3,3,silhouette)
    shape(ctx,silhouette,'M-20 -56L-36 -53H-20ZM-10 -28L16 -23L0 -21Z')
    oval(ctx,-6,4,24,2,'#ffe49d6a')
    ctx.restore()
    const random=randomizer(909)
    ctx.beginPath()
    for(let i=0;i<210;i++){
      const x=random()*width,edge=2*x/width-1,height=edge*edge*90*random()+8
      const sway=sin(time*1.4+x*.023)*12
      ctx.moveTo(x,480)
      ctx.quadraticCurveTo(x-3,465,x+sway,480-height)
      if(i%3===0){
        ctx.moveTo(x+sway+2,480-height)
        ctx.ellipse(x+sway,480-height,2,8,.18,0,2*PI)
      }
    }
    ctx.strokeStyle=silhouette
    ctx.lineWidth=1.8
    ctx.stroke()
    weather(ctx,t,time,width,false,'#bcd7db')
  }
}
