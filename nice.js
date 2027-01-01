function buildNice(scene){
  const storm=new Image(),sun=new Image()
  storm.src='nice-storm.webp'
  sun.src='nice.webp'
  const canvas=document.createElement('canvas')
  scene.replaceChildren(storm,sun,canvas)

  // Keep the bend in the beach in view even on narrow screens.
  const w=scene.clientWidth,h=scene.clientHeight
  const scale=Math.max(w/1672,h/941)
  const left=Math.min(1672-w/scale,1140-w/scale*.49)
  const top=(941-h/scale)*.4
  for(const image of [storm,sun]){
    Object.assign(image.style,{
      width:1672*scale+'px',height:941*scale+'px',
      left:-left*scale+'px',top:-top*scale+'px'
    })
  }

  const ctx=canvas.getContext('2d')
  let seed=420
  function random(){return (seed=seed*16807%2147483647)/2147483647}
  const glints=[]
  for(let i=0;i<1600;i++){
    const y=463+random()*478
    const x=random()*Math.min(1090,540+(y-463)*6,940+(941-y)*.67)
    if(x>=left && x<=left+w/scale) glints.push({x,y,speed:1.8+random()*2.2})
  }
  const shore=[1159,1153,1130,1157,1169,1157,1152,1144,1132,1115,1096,1082,1065,1054,1036,1015,995]
  const foam=Array.from({length:440},()=>{
    const j=random()*16,k=Math.floor(j)
    const x=shore[k]+(shore[k+1]-shore[k])*(j-k)
    return {x:x-8*random(),y:558+j*24,width:random()*6}
  })
  const drops=Array.from({length:850},()=>({x:random()*1900,y:random()*970}))
  const wake=Array.from({length:110},()=>{
    const distance=random()*100
    return {distance,offset:(random()-.5)*(2+distance*.15)}
  })

  function boat(x,y,size,opacity,time){
    if(x+14<left || x-130>left+w/scale || !opacity) return
    ctx.save()
    ctx.translate(x,y+Math.sin(time*2)*.35)
    ctx.scale(size,size)
    ctx.fillStyle='#efffff'
    for(const {distance,offset} of wake){
      ctx.globalAlpha=opacity*(1-distance/100)*.75
      ctx.fillRect(-distance-7,offset+Math.sin(time*3+distance)*.6,3,.85)
    }
    ctx.globalAlpha=opacity
    ctx.fillStyle='#103149'
    ctx.fillRect(-9,0,17,1.7)
    ctx.fillStyle='#fff9e6'
    ctx.beginPath()
    ctx.moveTo(-10,-2)
    ctx.lineTo(12,-3)
    ctx.lineTo(7,0)
    ctx.lineTo(-9,0)
    ctx.fill()
    ctx.fillRect(-5,-5,9,3)
    ctx.fillStyle='#38556a'
    ctx.fillRect(-4,-4.5,7,1.6)
    ctx.restore()
  }

  function water(time,light){
    ctx.fillStyle='#fffde8'
    for(const {x,y,speed} of glints){
      const glint=Math.sin(x+time*speed)
      if(glint<.65) continue
      ctx.globalAlpha=light*.76*glint**8
      ctx.fillRect(x+2*Math.sin(y+time),y,3,1)
    }
    ctx.fillStyle='#ecffff'
    ctx.globalAlpha=.22+.2*light
    for(const {x,y,width} of foam){
      ctx.fillRect(x+5*Math.sin(time*1.6+y*.055),y,width,1.5)
    }
    const near=(870+time*10)%1070-65
    const far=(303+time*5)%920-60
    boat(near,698,1.14,light*Math.min(1,(1005-near)/70),time)
    boat(far,544,.59,light*Math.min(1,(860-far)/70),time)
  }

  function rain(time,amount){
    ctx.globalAlpha=amount*.22
    ctx.strokeStyle='#dfedff'
    ctx.lineWidth=.9
    ctx.beginPath()
    for(const drop of drops){
      const y=(drop.y+time*635)%970-20,x=drop.x-y*.21
      ctx.moveTo(x,y)
      ctx.lineTo(x-3,y+14)
    }
    ctx.stroke()
  }

  let lastFrame,waterOnly
  scene.update=(time,light,changed)=>{
    const frame=Math.floor(time*25)
    if(!changed && lastFrame===frame) return
    lastFrame=frame
    const rainfall=Math.max(0,1-light/.48)
    if(changed){
      // Let the sky clear before the beach fills and swimmers return.
      const crowd=Math.max(0,Math.min(1,(light-.51)/.22))
      sun.style.maskImage=`linear-gradient(rgb(0 0 0 / ${light}) 46%,rgb(0 0 0 / ${crowd}) 65%)`
    }
    // Limit repaints to the bay once the rain stops.
    if(waterOnly!==(rainfall===0)){
      waterOnly=rainfall===0
      const start=waterOnly?450:top
      const width=waterOnly?Math.min(w,(1200-left)*scale):w
      const height=h-(start-top)*scale
      const ratio=Math.min(1,1/scale)
      canvas.width=Math.ceil(width*ratio)
      canvas.height=Math.ceil(height*ratio)
      canvas.style.width=width+'px'
      canvas.style.height=height+'px'
      canvas.style.top=h-height+'px'
      ctx.scale(scale*ratio,scale*ratio)
      ctx.translate(-left,-start)
    }
    ctx.clearRect(0,0,1672,941)
    water(time,Math.max(0,(light-.47)/.53))
    if(rainfall) rain(time,rainfall)
  }
}

window.niceView=(view,root,data,range,unit)=>{
  const scene=root.querySelector('.nice-scene') || document.createElement('div')
  scene.className='nice-scene'
  scene.setAttribute('aria-hidden','true')
  renderHorizon(view,root,data,unit,scene)
  const size=[scene.clientWidth,scene.clientHeight].join()
  if(scene.size!==size){
    buildNice(scene)
    scene.size=size
  }
  transitionProgress(root.firstElementChild,scene.update)
}
