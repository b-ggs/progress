{
  const {clamp,randomizer,mix,gradient,oval,shape}=sceneTools
  const {sin,cos,floor,abs}=Math
  const ink='#060919'
  const beacons=[]

  function palette(t){
    const power=clamp((t-.06)*1.32)
    return {
      power,
      lit:mix(power,'30363e','68ffec'),
      pale:mix(power,'57606a','ffface'),
      accent:mix(power,'4b3c41','b979ff'),
      middle:mix(power,'1b2229','1c1649')
    }
  }

  function glow(ctx,x,y,r,color,alpha,stretch=1){
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(1,stretch)
    ctx.globalAlpha*=alpha
    const light=ctx.createRadialGradient(0,0,0,0,0,r)
    light.addColorStop(0,color)
    light.addColorStop(1,'transparent')
    ctx.fillStyle=light
    ctx.fillRect(-r,-r,r*2,r*2)
    ctx.restore()
  }

  function line(ctx,d,color,width){
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke(new Path2D(d))
  }

  window.paintHaloCity=(ctx,t,{top})=>{
    const {power,lit,pale,accent,middle}=palette(t)
    function rect(x,y,w,h,color){
      ctx.fillStyle=color
      ctx.fillRect(x,y,w,h)
    }
    rect(0,top,720,480-top,gradient(ctx,top,448,[0,ink],[.54,mix(power,'10161a','131730')],
      [.67,middle],[.89,mix(t,'53606a','8155eb')],[1,lit]))
    glow(ctx,360,388,418,lit,.15+.73*t,.37)

    function towers(layer){
      const random=randomizer(728+layer*997)
      const size=[13,24,42,59][layer]
      const color=[middle,middle,'#0d0b24',ink][layer]
      const alpha=[.43,.76,1,1][layer]
      for(let x=-10;x<720;){
        const width=floor(size*(.58+random()))
        const edge=abs(x+width/2-360)/360
        let y=floor([376,398,439,495][layer]-random()*[44,65,84,74][layer]-edge**3*[26,43,62,26][layer])
        // Leave room for the rings when they are fully lowered.
        if(layer===2&&x<435&&x+width>285)y=Math.max(y,409+floor(8*sin(x)))
        const neon=random()<.5?lit:accent
        const pole=x+width*.42,tip=y-8-random()*22
        ctx.globalAlpha=alpha
        rect(x,y,width,490-y,color)
        rect(x+width*.15,y-5,width*.56,6,color)
        rect(pole,tip,1,y-tip,color)
        rect(x,y,width*.24,490-y,'#00000048')
        ctx.globalAlpha=alpha*.47
        rect(x,y,width,.8,neon)
        ctx.globalAlpha=alpha
        if(layer>0){
          rect(x+width*.75,y+4,1,12+random()*22,neon)
          beacons.push([pole,tip])
        }
        for(let row=y+6;row<478;row+=layer+3){
          for(let col=x+2;col<x+width-3;col+=layer+3){
            const value=random()
            if(value>=.004+t*.43)continue
            ctx.globalAlpha=alpha*(value<.07?1:.65)
            rect(col,row,1+layer,layer?1.5:1,value<.07?pale:neon)
          }
        }
        ctx.globalAlpha=1
        if(layer>=2&&x%13<13*t){
          rect(x+3,y+5,3,18,neon)
          rect(x+3,y+5,1,18,pale)
          for(let j=0;j<4;j++)rect(x+1,y+8+j*4,8,1,color)
          if(width>37){
            rect(x+width-14,y-11,9,12,color)
            rect(x+width-13,y-10,7,1,neon)
          }
        }
        x+=width+floor(random()*5)-1
      }
    }
    beacons.length=0
    towers(0)
    towers(1)
    for(const side of [-1,1]){
      const x=360+side*223
      line(ctx,'M360 322 Q'+(360+side*24)+' 391 '+x+' 418',ink,2)
      line(ctx,'M360 326 Q'+(360+side*24)+' 395 '+x+' 422',lit,1)
    }
    glow(ctx,360,339,108,lit,.32+.45*t)
    shape(ctx,ink,'M315 480L348 370L353 316L360 271L367 316L372 370L405 480Z')
    rect(359,285,2,174,lit)
    rect(355,325,1,130,accent)
    for(let i=0;i<17;i++)rect(353,i*6+321,14,2,ink)
    towers(2)
    towers(3)
    line(ctx,'M0 391 Q360 477 720 382',ink,2)
    line(ctx,'M0 409 Q360 495 720 400',ink,3)
  }

  window.paintHalo=(ctx,t,{top},time)=>{
    const {lit,pale,accent,power}=palette(t)
    const random=randomizer(821)
    const storm=(1-power)**2
    ctx.fillStyle=pale
    for(let i=0;i<140;i++){
      const x=random()*720,y=top+random()*(340-top)
      ctx.globalAlpha=(.15+.15*sin(time+i))*(y<255?.5:1)
      ctx.fillRect(x,y,1.2,1.2)
    }
    ctx.globalAlpha=1
    ctx.fillStyle='#ffdec815'
    for(let i=0;i<38;i++){
      const x=(random()*860+time*(2+random()*6))%860-120
      ctx.fillRect(x,274+random()*114,random()*120,.3+random()*1.6)
    }
    for(const [x,y] of beacons){
      if(sin(time*3+x)<=.35)continue
      oval(ctx,x,y,1,1,'#ff634d')
      glow(ctx,x,y,6,'#ff3629',.62)
    }
    for(let i=0;i<9*power;i++){
      const x=(i*147+time*(12+i*3))%770-25,y=310+(i*43)%96
      ctx.fillStyle=lit
      ctx.globalAlpha=.33
      ctx.fillRect(x,y,17,1)
      ctx.globalAlpha=1
      ctx.fillStyle=pale
      ctx.fillRect(x+14,y-1,5,2)
      glow(ctx,x+17,y,7,lit,.5)
    }

    // Integrate the speed so scrubbing the weight never jumps the lights around the rings.
    const canvas=ctx.canvas
    const elapsed=Math.min(.05,Math.max(0,time-(canvas.haloTime??time)))
    canvas.haloTime=time
    canvas.haloPhase=(canvas.haloPhase??0)+elapsed*(.05+power)
    for(let i=0;i<3;i++){
      const y=393-28*t-i*(6+27*t)+3*sin(time+i)
      const radius=(44+i*21)*(.68+.32*t)
      ctx.save()
      ctx.translate(360,y)
      ctx.rotate(-.13+.07*sin(time*.47+i))
      for(const [offset,width,color] of [[3,8,ink],[5,1,accent],[0,3,lit],[-1,1,pale]]){
        ctx.beginPath()
        ctx.ellipse(0,offset,radius,radius*.19,0,0,2*Math.PI)
        ctx.lineWidth=width
        ctx.strokeStyle=color
        ctx.stroke()
      }
      for(let j=0;j<12;j++){
        const angle=Math.PI*j/6+canvas.haloPhase*(i===1?-.67:.57)
        const x=radius*cos(angle),y=radius*.19*sin(angle)
        ctx.fillStyle=ink
        ctx.fillRect(x-3,y-2,6,7)
        ctx.fillStyle=pale
        ctx.fillRect(x-2,y,4,2)
        if(j%3===0)glow(ctx,x,y,13,lit,.9)
      }
      ctx.restore()
    }
    ctx.fillStyle=lit
    for(let i=0;i<65*power;i++){
      const u=(time*.22+i*.618)%1
      ctx.fillRect(360+sin(78*i)*u*78,411-u*(85+t*48),1,3)
    }
    for(let i=0;i<17;i++){
      const u=(i/17+time*.032)%1,x=720*u,y=391+172*u*(1-u)-9*u*u
      ctx.fillStyle=ink
      ctx.fillRect(x,y,1,6)
      ctx.fillStyle=lit
      ctx.fillRect(x-2,y+5,5,3)
      glow(ctx,x,y+6,8,lit,.48)
    }
    if(storm<.001)return
    ctx.save()
    ctx.globalAlpha=storm*.22
    ctx.fillStyle='#070c12'
    ctx.fillRect(0,top,720,480-top)
    ctx.globalAlpha=storm
    for(let i=0;i<21;i++){
      const x=(random()*1050+time*(9+random()*15))%1050-165
      glow(ctx,x,290+random()*171,170,'#97a3a7',.13,.14)
    }
    ctx.beginPath()
    for(let i=0;i<320;i++){
      const y=top+(random()*(500-top)+240*time)%(500-top)
      const x=random()*900-.34*y
      ctx.moveTo(x,y)
      ctx.lineTo(x-3,y+9)
    }
    ctx.strokeStyle='#adbbc43d'
    ctx.lineWidth=.68
    ctx.stroke()
    ctx.restore()
  }
}
