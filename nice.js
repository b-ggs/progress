// Reuse small groups from the busy beach at the same distance from the camera.
function niceBeach(source,background,summer){
  const beach=document.createElement('canvas')
  beach.width=360
  beach.height=390
  const ctx=beach.getContext('2d')
  const sprite=document.createElement('canvas')
  sprite.width=48
  sprite.height=32
  const brush=sprite.getContext('2d')
  const edge=brush.createRadialGradient(0,0,0,0,0,1)
  edge.addColorStop(.36,'black')
  edge.addColorStop(1,'transparent')
  brush.translate(24,16)
  brush.scale(24,16)
  function group(sx,sy,x,y,size,image=source){
    brush.globalCompositeOperation='source-over'
    brush.drawImage(image,sx-24,sy-16,48,32,-1,-1,2,2)
    brush.globalCompositeOperation='destination-in'
    brush.fillStyle=edge
    brush.fillRect(-1,-1,2,2)
    ctx.drawImage(sprite,x-990-24*size,y-552-16*size,48*size,32*size)
  }
  if(!summer){
    // Leave a few walkers, with stretches of open beach between them.
    group(1211,615,1186,617,1,background)
    group(1210,747,1158,750,1.42,background)
    group(1140,881,1065,882,1.6,background)
    group(1179,715,1206,600,.47)
  }
  group(1206,748,1202,672,.64)
  group(1171,751,1227,755,.83)
  group(1148,809,1150,810,.92)
  group(1161,880,1193,876,1)
  group(1110,873,1069,919,1)
  if(summer){
    group(1224,723,1177,585,.42)
    group(1190,780,1213,709,.65)
    group(1156,755,1161,766,.78)
    group(1247,812,1255,788,.9)
    group(1195,829,1202,818,.96)
    group(1124,849,1102,865,1)
    group(1198,893,1148,903,1)
    group(1148,924,1220,928,1)
  }
  return beach
}

function buildNice(scene){
  const stages=[
    [0,'nice-storm.webp'],
    [.19,'nice-overcast.webp'],
    [.40,'nice-breaks.webp'],
    [.62,'nice-warm.webp'],
    [.86,'nice.webp']
  ]
  const photos=stages.map(([,src])=>{
    const image=new Image()
    image.src=src
    return image
  })
  const canvas=document.createElement('canvas')
  scene.replaceChildren(...photos,canvas)

  // Keep the bend in the beach in view even on narrow screens.
  const w=scene.clientWidth,h=scene.clientHeight
  const scale=Math.max(w/1672,h/941)
  const left=Math.min(1672-w/scale,1140-w/scale*.49)
  const top=(941-h/scale)*.4
  for(const image of photos){
    Object.assign(image.style,{
      width:1672*scale+'px',height:941*scale+'px',
      left:-left*scale+'px',top:-top*scale+'px'
    })
  }

  const groups=[]
  Promise.all(photos.slice(2).map(image=>image.decode())).then(()=>{
    if(!canvas.isConnected) return
    for(const i of [2,3]){
      const beach=niceBeach(photos[4],photos[i],i===3)
      Object.assign(beach.style,{
        width:beach.width*scale+'px',height:beach.height*scale+'px',
        left:(990-left)*scale+'px',top:(552-top)*scale+'px',
        opacity:photos[i].style.opacity,filter:photos[i].style.filter
      })
      photos[i].after(beach)
      groups[i]=beach
    }
  })

  const ctx=canvas.getContext('2d')
  let seed=420
  function random(){return (seed=seed*16807%2147483647)/2147483647}
  const glints=[]
  for(let i=0;i<1600;i++){
    const y=463+random()*478
    const x=random()*Math.min(1090,540+(y-463)*6,845+(941-y)*.87)
    if(x>=left && x<=left+w/scale) glints.push({x,y,speed:1.8+random()*2.2})
  }
  // Sample the waterline every 24 pixels along the foreground beach.
  const shores=[
    [1181,1170,1166,1180,1172,1160,1154,1135,1116,1134,1111,1082,1057,1028,990,968,940],
    [1148,1157,1147,1153,1160,1150,1134,1116,1090,1073,1053,1031,1002,969,934,902,861],
    [1158,1156,1149,1160,1165,1154,1142,1124,1103,1077,1056,1031,1015,991,966,942,918],
    [1159,1158,1150,1164,1164,1152,1140,1125,1108,1093,1073,1054,1037,1015,989,965,945],
    [1159,1153,1130,1157,1169,1157,1152,1144,1132,1115,1096,1082,1065,1054,1036,1015,995]
  ]
  const foam=Array.from({length:440},()=>{
    const j=random()*16,k=Math.floor(j)
    const offset=8*random()
    const xs=shores.map(shore=>shore[k]+(shore[k+1]-shore[k])*(j-k)-offset)
    return {xs,y:558+j*24,width:random()*6}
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

  function swimmers(time,light){
    for(const [x,y,start] of [[1084,728,.48],[1027,827,.54],[1099,664,.61],[981,854,.66],[1043,793,.7]]){
      if(light<=start) continue
      const stroke=time*3+y
      const head=x+15*Math.sin(time*.12+y)
      const surface=y+Math.sin(stroke)*.6
      ctx.globalAlpha=Math.min(1,(light-start)*12)
      ctx.fillStyle='#452f28'
      ctx.fillRect(head-1,surface-3,2,2)
      ctx.fillStyle='#dfa784'
      ctx.fillRect(head-2,surface-1,4,1.5)
      ctx.fillStyle='#def6f8'
      ctx.fillRect(head-4,surface+1,5+Math.sin(stroke)*3,.8)
    }
  }

  function water(time,light){
    ctx.fillStyle=light<.4?'#c9e4f4':'#fffde8'
    for(const {x,y,speed} of glints){
      const phase=x*.04+y*.24-time*speed
      const glint=Math.sin(phase)
      if(glint<.45) continue
      const depth=(y-420)/520
      ctx.globalAlpha=(.16+.6*light)*glint**6
      ctx.fillRect(x+4*Math.cos(phase),y+depth*Math.sin(phase),2+depth*7,.6+depth*.6)
    }
    ctx.fillStyle='#ecffff'
    for(const {xs,y,width} of foam){
      const wave=time*1.6+y*.055
      ctx.globalAlpha=.26+.13*Math.sin(wave)
      let x=xs[0]
      for(let i=1;i<xs.length;i++) x+=(xs[i]-x)*opacity[i]
      ctx.fillRect(x+5*Math.sin(wave),y,width,1.5)
    }
    swimmers(time,light)
    const boats=Math.max(0,(light-.4)/.6)
    const near=(870+time*10)%1070-65
    const far=(303+time*5)%920-60
    boat(near,698,1.14,boats*Math.min(1,(1005-near)/70),time)
    boat(far,544,.59,boats*Math.min(1,(860-far)/70),time)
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

  // Chart renders detach the images, so keep fade progress outside CSS transitions.
  const opacity=photos.map(()=>0)
  let lastFrame,waterOnly,lastTime
  scene.update=(time,light,changed)=>{
    const frame=Math.floor(time*25)
    if(!changed && lastFrame===frame) return
    lastFrame=frame
    const rainfall=Math.max(0,1-light/.29)
    const elapsed=Math.max(0,Math.min(.05,time-(lastTime??time)))
    const step=lastTime===undefined || reducedMotion.matches?1:elapsed/.55
    lastTime=time
    const stage=stages.findLastIndex(([start])=>light>=start)
    for(const [i,image] of photos.entries()){
      const target=i<=stage?1:0
      if(opacity[i]!==target || !image.style.opacity){
        opacity[i]+=Math.max(-step,Math.min(step,target-opacity[i]))
        const a=opacity[i]
        image.style.opacity=a*a*(3-2*a)
        if(groups[i]) groups[i].style.opacity=image.style.opacity
      }
      if(changed && (i===stage || opacity[i]>0 && opacity[i]<1)){
        image.style.filter=`brightness(${.84+.16*light}) saturate(${.66+.34*light})`
        if(groups[i]) groups[i].style.filter=image.style.filter
      }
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
    water(time,light)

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
