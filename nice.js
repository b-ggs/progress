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
  // Each photo shows alone after this many pounds of fat lost since a score of .18,
  // out of the 24 down to the all-time low, and blends with its neighbors in between.
  const stages=[
    [0,'nice-storm.webp'],
    [6,'nice-overcast.webp'],
    [11,'nice-breaks.webp'],
    [19,'nice-warm.webp'],
    [24,'nice.webp']
  ]
  const today=Math.cbrt(.18)
  const photos=stages.map(([,src])=>{
    const image=new Image()
    image.src=src
    return image
  })
  const crowd=document.createElement('canvas')
  const canvas=document.createElement('canvas')
  scene.replaceChildren(...photos,crowd,canvas)

  // Keep the bend in the beach in view even on narrow screens.
  const w=scene.clientWidth,h=scene.clientHeight
  // Reserve more of the sky for the plot on short and narrow screens.
  const visibleHeight=h<560?774:w<700?842:941
  const scale=Math.max(w/1672,h/visibleHeight)
  const left=Math.min(1672-w/scale,1140-w/scale*.49)
  const top=(visibleHeight-h/scale)*.33
  for(const image of photos){
    Object.assign(image.style,{
      width:1672*scale+'px',height:941*scale+'px',
      left:-left*scale+'px',top:-top*scale+'px'
    })
  }
  // Browsers paint each photo on whole screen pixels. Give the canvas that same box,
  // or its copy of the beach lands a fraction of a pixel off the photo beneath it.
  const snap=value=>Math.round(value*devicePixelRatio)/devicePixelRatio
  const box=photos[0].getBoundingClientRect(),origin=scene.getBoundingClientRect()
  crowd.width=1672
  crowd.height=941
  Object.assign(crowd.style,{
    left:snap(box.left)-origin.left+'px',width:snap(box.right)-snap(box.left)+'px',
    top:snap(box.top)-origin.top+'px',height:snap(box.bottom)-snap(box.top)+'px'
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
    ctx.fillStyle=sceneTools.mix(opacity[2],'c9e4f4','fffde8')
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

  const gust=sceneTools.randomizer(712)
  const squall=Array.from({length:2300},()=>({x:gust()*1720,y:gust()*990}))
  const spray=Array.from({length:650},()=>({row:Math.floor(gust()*383),phase:gust(),size:gust()}))
  const surf=document.createElement('canvas')
  surf.width=560
  surf.height=383
  const wash=surf.getContext('2d')
  const fronts=new Float32Array(surf.height)
  const lamps=[
    [1211,523,555,7],[1290,561,604,9],[1364,618,710,12],
    [1621,756,870,13],[1408,789,941,17]
  ]

  function surge(time,strength){
    if(!strength || !photos[0].naturalWidth) return
    wash.clearRect(0,0,surf.width,surf.height)
    // Stretch the photographed wash in scanlines, keeping the offshore edge fixed.
    for(let row=0;row<383;row++){
      const j=row/24,k=Math.floor(j),depth=row/383
      const x=shores[0][k]+(shores[0][k+1]-shores[0][k])*(j-k)
      const wave=.78+.15*Math.sin(time*1.4+row*.036)+.07*Math.sin(time*2+row*.083)
      const reach=strength*depth*(170+100*depth)*wave
      fronts[row]=x+reach
      const width=65+depth*85
      wash.drawImage(photos[0],x-width,558+row,width+14,1,x-width-770,row,width+14+reach,1)
    }
    ctx.globalAlpha=.84*Math.min(1,strength*5)
    ctx.drawImage(surf,770,558)
    ctx.fillStyle='#d3e3ed'
    for(const {row,phase,size} of spray){
      const t=(phase+time*.85)%1,depth=row/383
      ctx.globalAlpha=strength*(1-t)*.6
      ctx.fillRect(fronts[row]-size*30-t*depth*50,558+row-85*depth*t*(1-t),1+size*depth*3,1.3)
    }
  }

  function storm(time,severity){
    const {clamp,gradient}=sceneTools
    surge(time,clamp(severity*(2.1-.95*severity)))
    for(const [i,[x,y,end,r]] of lamps.entries()){
      ctx.globalAlpha=.94*clamp((severity-.08-i*.18)*6)
      const shade=ctx.createRadialGradient(0,0,0,0,0,1)
      shade.addColorStop(0,'#24282c')
      shade.addColorStop(.56,'#303338ed')
      shade.addColorStop(1,'#34383d00')
      ctx.save()
      ctx.translate(x,(end+y)/2)
      ctx.scale(r*1.7,(end-y)*.9+r)
      ctx.fillStyle=shade
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    // Sea spray veils the far side of the bay before the whole sky closes in.
    ctx.globalAlpha=severity*(1-severity)*3.4
    ctx.fillStyle=gradient(ctx,260,625,[0,'#56667900'],[.53,'#647688c9'],[1,'#31425500'])
    ctx.fillRect(0,260,1672,365)
    ctx.globalAlpha=severity**.6
    ctx.fillStyle=gradient(ctx,0,941,[0,'#020916ed'],[.32,'#061021d9'],[.48,'#0b162882'],[1,'#06102193'])
    ctx.fillRect(0,0,1672,941)
    const pulse=(time%9-5)/1.15
    if(!reducedMotion.matches && Math.abs(pulse)<1){
      ctx.globalAlpha=clamp((severity-.3)*2)*.38*(1-pulse*pulse)**2
      ctx.save()
      ctx.translate(1050+130*Math.sin(Math.floor(time/9)*7),250)
      ctx.scale(440,147)
      const glow=ctx.createRadialGradient(0,0,0,0,0,1)
      glow.addColorStop(0,'#c2d6ff')
      glow.addColorStop(1,'#9ebdff00')
      ctx.fillStyle=glow
      ctx.fillRect(-1,-1,2,2)
      ctx.restore()
    }
    ctx.globalAlpha=.17*severity*(2-severity)
    ctx.strokeStyle='#ccdcf4'
    ctx.lineWidth=.85
    ctx.beginPath()
    const wind=.21+severity*.75
    for(const drop of squall){
      const y=(drop.y+time*760)%990-35
      const x=(drop.x+1720-y*wind)%1720
      ctx.moveTo(x,y)
      ctx.lineTo(x-28*wind,y+28)
    }
    ctx.stroke()
  }

  function rain(time,amount,severity){
    ctx.globalAlpha=amount*.22
    ctx.strokeStyle='#dfedff'
    ctx.lineWidth=.9
    ctx.beginPath()
    for(const drop of drops){
      const y=(drop.y+time*635)%970-20
      let x=drop.x-y*(.21+severity*.75)
      if(severity && x<0) x+=1900
      ctx.moveTo(x,y)
      ctx.lineTo(x-3-severity*10.5,y+14)
    }
    ctx.stroke()
  }

  // The sand and promenade, where people and loungers sit in different places in each photo.
  const strand={x:900,y:558,width:560,height:383}
  function layer(width=strand.width,height=strand.height){
    const sheet=document.createElement('canvas')
    sheet.width=width
    sheet.height=height
    return sheet.getContext('2d')
  }
  const pen=crowd.getContext('2d')
  pen.translate(strand.x,strand.y)
  const arrivals=layer()
  // Each patch of beach crosses over at its own point in the blend, and neighbors close together.
  const turns=layer(11,8)
  const turn=sceneTools.randomizer(63)
  const order=Array.from({length:88},turn)
  const plates=[],retoned=[]

  const groups=[]
  Promise.all(photos.map(image=>image.decode())).then(()=>{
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
    const {x,y,width,height}=strand
    const tones=[]
    for(const [i,photo] of photos.entries()){
      const plate=layer()
      plate.drawImage(photo,-x,-y)
      if(groups[i]) plate.drawImage(groups[i],990-x,552-y)
      plates[i]=plate.canvas
      // Blur away the people to leave the color of the ground under them.
      const tone=layer()
      for(let size=1;size>1/16;size/=2){
        tone.drawImage(size<1?tone.canvas:plate.canvas,0,0,width*size,height*size,0,0,width*size/2,height*size/2)
      }
      tone.drawImage(tone.canvas,0,0,width/16,height/16,0,0,width,height)
      tones[i]=tone.canvas
    }
    // Move a photo's beach to its neighbor's light, keeping its own people: plate - tone + other.
    function retone(i,other){
      const half=layer()
      half.drawImage(tones[i],0,0)
      half.fillStyle='#00000080'
      half.fillRect(0,0,width,height)
      const moved=layer()
      moved.drawImage(plates[i],0,0)
      moved.globalAlpha=.5
      moved.drawImage(tones[other],0,0)
      moved.globalAlpha=1
      moved.globalCompositeOperation='difference'
      moved.drawImage(half.canvas,0,0)
      moved.globalCompositeOperation='lighter'
      moved.drawImage(moved.canvas,0,0)
      return moved.canvas
    }
    for(let i=0;i<4;i++) retoned[i]=[retone(i,i+1),retone(i+1,i)]
    people()
  })

  // A plain blend would leave everyone on the beach half transparent the whole way between two
  // photos. Cross each patch over in a shorter span instead, while its light keeps pace with
  // the rest of the photo so it never parts from the sand around it.
  let lost=0,brightness=1,saturation=1
  function people(){
    const {width,height}=strand
    pen.clearRect(0,0,width,height)
    const next=stages.findIndex(([at])=>lost<at)
    if(!retoned.length || lost<=0 || next<0) return
    const from=stages[next-1][0],to=stages[next][0]
    const t=(lost-from)/(to-from)
    const span=2.5/(to-from)
    turns.clearRect(0,0,11,8)
    for(const [i,at] of order.entries()){
      turns.globalAlpha=sceneTools.clamp((t-at*(1-span))/span)
      turns.fillRect(i%11,Math.floor(i/11),1,1)
    }
    const [leaving,arriving]=retoned[next-1]
    arrivals.globalCompositeOperation='copy'
    arrivals.globalAlpha=1
    arrivals.drawImage(turns.canvas,0,0,width,height)
    arrivals.globalCompositeOperation='source-in'
    arrivals.drawImage(arriving,0,0)
    arrivals.globalCompositeOperation='source-atop'
    arrivals.globalAlpha=t
    arrivals.drawImage(plates[next],0,0)

    pen.save()
    pen.beginPath()
    // Stay on sand that is dry in both photos, sliding the edge so it never jumps between pairs.
    for(let k=0;k<17;k++){
      const edge=i=>Math.max(...shores.slice(Math.max(0,i-1),i+2).map(shore=>shore[k]))
      pen.lineTo(edge(next-1)+(edge(next)-edge(next-1))*t+6-strand.x,k*24)
    }
    pen.lineTo(545,height)
    pen.lineTo(545,155)
    pen.lineTo(390,0)
    pen.clip()
    pen.drawImage(plates[next-1],0,0)
    pen.globalAlpha=t
    pen.drawImage(leaving,0,0)
    pen.globalAlpha=1
    pen.drawImage(arrivals.canvas,0,0)
    // A CSS filter on a canvas is redone every frame, so dim the beach like the photos here.
    pen.globalCompositeOperation='saturation'
    pen.globalAlpha=1-saturation
    pen.fillRect(0,0,width,height)
    pen.globalCompositeOperation='multiply'
    pen.globalAlpha=1
    pen.fillStyle=`hsl(0 0% ${brightness*100}%)`
    pen.fillRect(0,0,width,height)
    pen.restore()
  }

  // Chart renders detach the images, so keep the blend outside CSS transitions.
  const opacity=photos.map(()=>0)
  let lastFrame,waterOnly
  scene.update=(time,light,changed)=>{
    const frame=Math.floor(time*25)
    if(!changed && lastFrame===frame) return
    lastFrame=frame
    const rainfall=Math.max(0,1-light/.29)
    if(changed){
      // Dividing first lands on exactly 24 at a score of 1, leaving the best photo alone.
      lost=24*((Math.cbrt(light)-today)/(1-today))
      brightness=.84+.16*light
      saturation=.66+.34*light
      for(const [i,image] of photos.entries()){
        const from=stages[i-1]?.[0]
        opacity[i]=i?sceneTools.clamp((lost-from)/(stages[i][0]-from)):1
        image.style.opacity=opacity[i]
        image.style.filter=`brightness(${brightness}) saturate(${saturation})`
        if(groups[i]){
          groups[i].style.opacity=opacity[i]
          groups[i].style.filter=image.style.filter
        }
      }
      // Ease the beach layer in and out so a photo on its own is only ever the photo.
      crowd.style.opacity=sceneTools.clamp(Math.min(lost,24-lost))
      people()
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

    if(rainfall){
      const severity=sceneTools.severity(light)
      if(severity) storm(time,severity)
      rain(time,rainfall,severity)
    }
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
