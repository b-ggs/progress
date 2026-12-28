{
  const {clamp,mix,randomizer,gradient,shape,oval}=sceneTools

  window.paintLighthouse=(ctx,t,{left,top},time)=>{
    const random=randomizer(91),storm=1-t,rough=Math.pow(storm,1.25)
    ctx.fillStyle=gradient(ctx,top,335,[0,mix(t,'131a2c','26334d','465b7e','9fc8e2','7fcaf0')],[.62,mix(t,'26314a','43516c','7f8ca3','cde4ea','bfe8f6')],[1,mix(t,'3c4a63','6f7789','f3bd8a','ffe6bd','fff5dc')])
    ctx.fillRect(0,top,720,480-top)
    const sunX=210+left*.6,sunY=322-128*t,sun=ctx.createRadialGradient(sunX,sunY,2,sunX,sunY,190),shine=clamp((t-.22)*2)
    sun.addColorStop(0,'rgba(255,244,200,'+shine+')');sun.addColorStop(.35,'rgba(255,214,140,'+shine*.4+')');sun.addColorStop(1,'rgba(255,220,160,0)')
    ctx.fillStyle=sun;ctx.fillRect(0,top,720,340-top)
    ctx.globalAlpha=shine;oval(ctx,sunX,sunY,17,17,'#fffbe2');ctx.globalAlpha=1
    // The storm ceiling breaks up and lifts out of frame.
    for(let i=0;i<46;i++){
      const x=random()*800-40,y=top+random()*(235-top),leave=.25+random()*.6,a=clamp((leave-t)/.22),drift=Math.sin(time*.08+i)*10
      const shade=mix(t*1.4,i%2?'1b2338':'2d3850',i%2?'36445f':'55637f','7e8ba3')
      if(!a)continue
      ctx.globalAlpha=a*.5
      for(let j=0;j<5;j++)oval(ctx,x+j*24+drift,y-t*(70-top*.3)+Math.sin(j*2+i)*7,34+(i*7+j*13)%26,11+(i*5+j*7)%12,shade)
    }
    for(let i=0;i<8;i++){
      const x=random()*720,y=262+random()*46
      ctx.globalAlpha=clamp((t-.55)*2)*.75
      for(let j=0;j<5;j++)oval(ctx,x+j*12+Math.sin(time*.05+i)*14,y-(j%3)*3,14+j%3*7,3+j%2*2,'#fffaf2')
    }
    ctx.globalAlpha=1

    const horizon=332
    ctx.fillStyle=gradient(ctx,horizon,480,[0,mix(t,'33445a','4f6277','9a94a0','8fcfdc','84d8e6')],[1,mix(t,'0e1a2b','1c3148','2f5878','2b92b4','25a3c4')])
    ctx.fillRect(0,horizon,720,148)
    if(shine)for(let i=0;i<230;i++){
      const y=horizon+1+random()*140,spread=8+(y-horizon)*.55,x=sunX+(random()+random()-1)*spread
      ctx.globalAlpha=shine*(.35+.5*Math.abs(Math.sin(time*1.4+i)))
      ctx.fillStyle='#fff4c4';ctx.fillRect(x,y,3+random()*10,1.2)
    }
    ctx.globalAlpha=1
    function wave(i){
      const base=horizon+7+i*i*2.1+i*8,amp=(3+i*4.4)*rough+.35,length=44+i*27,phase=time*(.35+.5*rough)*(1+i*.06)+i*1.9
      const at=x=>{const a=x/length+phase,s=Math.sin(a);return base-amp*(1.25*Math.pow((s+1)/2,1.8)*2-1)-amp*.3*Math.sin(x/(length*.37)-phase*1.3)}
      ctx.globalAlpha=i>3?clamp(rough*1.5):.25+.7*rough
      ctx.fillStyle=mix(t,['4a5f76','3f546c','33485f','293d54','1f3248','15263a'][i],['64798c','56708a','47637f','395673','2c4966','203c58'][i],'5f8ba3','4db3c9')
      ctx.beginPath();ctx.moveTo(0,480)
      for(let x=0;x<=724;x+=4)ctx.lineTo(x,at(x))
      ctx.lineTo(720,480);ctx.fill()
      ctx.lineCap='butt'
      for(let x=0;x<720;x+=4){
        const crest=(Math.sin(x/length+phase)+1)/2
        if(crest>.8&&rough>.12){
          ctx.globalAlpha=rough*(crest-.8)*4.4;ctx.strokeStyle='#eaf4fa';ctx.lineWidth=1+i*.6*rough
          ctx.beginPath();ctx.moveTo(x,at(x));ctx.lineTo(x+4,at(x+4));ctx.stroke()
        }
      }
      ctx.globalAlpha=1
    }
    for(let i=0;i<4;i++)wave(i)
    const boats=clamp((t-.58)*3.4)
    if(boats)for(const [x,y,s,c] of [[92,340,.55,'#fff'],[330,346,.8,'#fff6e8'],[392,337,.4,'#fff'],[282,372,1.35,'#ff8f6b']]){
      ctx.globalAlpha=boats;ctx.save();ctx.translate(x+left*.35+Math.sin(time*.12+x)*7,y);ctx.scale(s,s);ctx.rotate(Math.sin(time*.8+x)*.03)
      shape(ctx,'#ffffff',' M1 -34L1 -4H20Z');shape(ctx,c,'M-1 -30L-1 -4H-14Z');shape(ctx,'#2f4d68','M-16 -2H20L14 5H-11Z')
      ctx.globalAlpha=boats*.25;ctx.fillStyle='#fff';ctx.fillRect(-14,7,30,2);ctx.restore()
    }
    ctx.globalAlpha=1


    // Keep the lantern clear of the date labels.
    ctx.save()
    ctx.translate(0,16)
    const lampX=566,lampY=279,beam=clamp(1.05-t*1.7)
    if(beam){
      const turn=time*.55+2.6
      for(const side of [0,Math.PI]){
        const c=Math.cos(turn+side),reach=620*c,width=16+44*Math.abs(c)
        const g=ctx.createLinearGradient(lampX,0,lampX+(Math.abs(reach)<1?1:reach),0)
        g.addColorStop(0,'rgba(255,240,180,'+.8*beam+')');g.addColorStop(1,'rgba(255,240,190,0)')
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(lampX,lampY-3);ctx.lineTo(lampX+reach,lampY-width-6);ctx.lineTo(lampX+reach,lampY+width-6);ctx.lineTo(lampX,lampY+3);ctx.fill()
      }
    }
    // Headland, keeper's cottage, and tower.
    shape(ctx,mix(t,'1c2636','2b3647','4e5361','7d7f7c','8b8a80'),'M428 480L442 446L463 432L476 407L498 398L512 380L540 372L600 368L648 374L690 368L720 372V480Z')
    shape(ctx,mix(t,'2a3648','3d4b5c','6a6a71','a19d91','b1aa99'),'M476 407L498 398L512 380L540 372L532 396L508 410L500 436L474 452L463 432Z M590 404L622 392L648 420L628 448L604 436Z')
    shape(ctx,mix(t,'26362f','3a4a3f','5e7350','7fb35f','8cc766'),'M508 384L516 376L542 367Q600 360 650 368T720 364V392Q690 384 660 394T600 388T548 389Q524 384 508 384Z')
    const wall=mix(t,'8b97ab','b2b6c0','f4d9c0','fff8ec','fffdf6'),red=mix(t,'6d2c3c','94414a','cf5b50','e5604f','ea6350'),shade='#1c2a4a2e'
    const window=mix(t,'ffd98a','ffdf9a','ffe6ae','7fa9bb','6f9fb5')
    shape(ctx,wall,'M612 350H662V370H612Z');shape(ctx,red,'M606 351L620 335H654L668 351Z');shape(ctx,wall,'M647 328H653V338H647Z')
    for(const x of [620,646])shape(ctx,window,`M${x} 355h8v8h-8Z`)
    shape(ctx,mix(t,'2b3444','5b4a48'),'M633 356h7v14h-7Z')
    shape(ctx,wall,'M554 291H578L584 372H548Z')
    shape(ctx,red,'M552.8 307H579.2L580.5 325H551.5Z M550.2 343H581.8L583.2 361H548.9Z')
    shape(ctx,shade,'M569 291H578L584 372H571Z')
    shape(ctx,window,'M563 314h5v7h-5Z M563 332h5v7h-5Z')
    shape(ctx,mix(t,'2b3448','455066','4a5265'),'M549 287H583V291H549Z M556 271H558V287H556Z M574 271H576V287H574Z')
    shape(ctx,mix(t,'fff0b4','fff0b4','fff3cf','d5edf4'),'M558 271H574V287H558Z')
    shape(ctx,red,'M553 272Q566 254 579 272Z');shape(ctx,red,'M565 254H567V264H565Z')
    if(beam){const g=ctx.createRadialGradient(lampX,lampY,1,lampX,lampY,46);g.addColorStop(0,'rgba(255,248,214,'+beam+')');g.addColorStop(1,'rgba(255,226,150,0)');ctx.fillStyle=g;ctx.fillRect(500,220,132,120)}

    ctx.restore()

    for(let i=4;i<6;i++)wave(i)
    if(rough>.2)for(let i=0;i<60;i++){
      const burst=(time*.45+(i%3)*.33)%1,x=425+random()*75,lift=random()*random()*85
      ctx.globalAlpha=(rough-.2)*(1-burst);oval(ctx,x-burst*30*random(),462-(x-425)*.55-Math.sin(burst*Math.PI)*lift,1+random()*2.4,1+random()*2,'#eef7fc')
    }
    const rain=clamp((.42-t)*3.2)
    if(rain){
      const height=500-top
      ctx.strokeStyle='#c8d8ec';ctx.lineWidth=.8;ctx.globalAlpha=rain*.38;ctx.beginPath()
      for(let i=0;i<190;i++){const x=random()*840,y=(random()*height+time*430)%height,length=9+random()*10
        ctx.moveTo(x-y*.24,top+y)
        ctx.lineTo(x-y*.24-length*.24,top+y+length)}
      ctx.stroke()
    }
    const gulls=clamp((t-.5)*3)
    ctx.globalAlpha=gulls;ctx.strokeStyle='#40566e';ctx.lineWidth=1.4
    for(const [x,y,s] of [[470,290,1],[494,302,.7],[446,308,.6]]){
      const f=Math.sin(time*2.4+x)*1.8*s,gx=x+Math.sin(time*.25+x)*12
      ctx.beginPath();ctx.moveTo(gx-8*s,y-3*s+f);ctx.quadraticCurveTo(gx-3*s,y-5*s,gx,y);ctx.quadraticCurveTo(gx+3*s,y-5*s,gx+8*s,y-3*s+f);ctx.stroke()
    }
    ctx.globalAlpha=1
  }

}
