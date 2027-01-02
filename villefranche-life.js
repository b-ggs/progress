{
  const {randomizer,mix,clamp}=sceneTools

  function water(layer,width,phone){
    const random=randomizer(73)
    let light='',dark=''
    for(let i=0;i<width/3;i++){
      const x=Math.round(random()*(width+60)-30)
      const y=Math.round(random()**3*(phone?266:178))
      const mark='M'+x+' '+y+'l'+Math.round(6+random()*50)+' 1'
      if(i%3) light+=mark
      else dark+=mark
    }
    const top=phone?748:668
    const make=(name,color,path)=>{
      const band=layer(top-2,phone?272:184)
      band.classList.add(name)
      band.innerHTML=`<path transform="translate(0 ${top})" fill="none" stroke-width="1.5" stroke-linecap="round" stroke="${color}" d="${path}"/>`
      return band
    }
    return {glints:make('glints','#fff9ea',light),ripples:make('ripples','#246680',dark)}
  }

  function beachScene(width,phone,bathers){
    const y=phone?751:667
    const length=Math.min(width*.53,682)
    const start=width-length
    let art='<g transform="translate(0 '+y+')"><g class="beach">'
    const r=randomizer(171)
    const depth=t=>49*t*t+4*t
    let edge='M'+start+' -5'
    for(let i=0;i<=100;i++){
      const t=i/100
      edge+='L'+(start+t*length)+' '+(depth(t)-4+Math.sin(t*54)*1.15+r()*2)
    }
    art+='<path d="'+edge+'V-15H'+start+'Z" fill="var(--sand)"/><path d="'+edge+'" fill="none" stroke="var(--foam)" stroke-width="3.4" opacity=".82"/>'
    for(let i=0;i<length*.94;i++){
      const t=r(),x=start+length*t,h=r()*(depth(t)+6)-10
      art+='<ellipse cx="'+x+'" cy="'+h+'" rx="'+(.6+r()*1.7)+'" ry=".75" fill="'+['var(--foam)','var(--stone)','var(--wall)','var(--capstone)'][i%4]+'"/>'
    }
    const wall=start+length*.34
    art+='<path d="M'+wall+' -10L'+width+' -48V6Z" fill="var(--wall)" stroke="var(--mortar)"/>'
    for(let i=0;i<120;i++){
      const t=r()
      art+='<path d="M'+(wall+t*(width-wall))+' '+(-10+t*(r()*46-34))+'l4 -1 2 2 -6 1Z" fill="'+(i%2?'var(--stone)':'var(--capstone)')+'"/>'
    }
    art+='<path d="M'+wall+' -11L'+width+' -49" stroke="var(--rail)" stroke-width="4"/><path d="M'+wall+' -10L'+width+' -48" stroke="var(--railing)" stroke-width="3" stroke-dasharray="1 5"/>'
    for(let i=0;i<length/6;i++){
      const t=.10+r()*.90,x=start+t*length
      art+='<path d="M'+x+' '+(-9+14*t*t+r()*5)+'l-4 -5 7 -4 5 7Z" fill="'+['var(--mortar)','var(--wall)','var(--capstone)'][i%3]+'"/>'
    }
    art+='<g class="holiday">'
    function umbrella(t,c){
      const x=start+t*length,h=depth(t)*.45
      art+='<g transform="translate('+x+' '+h+') scale('+(t*.85+.22)+')"><ellipse cx="4" rx="20" ry="3.4" fill="#725a45" opacity=".4"/><path d="M0 0V-23" stroke="#55453e" stroke-width="1.8"/><path d="M-22 -17Q0 -39 22 -17Z" fill="'+c+'"/><path d="M-14 -17Q-9 -26 0 -28Q-4 -25 -5 -17H5Q4 -25 0 -28Q9 -26 14 -17Z" fill="#fff8e0"/></g>'
    }
    umbrella(.41,'#d55035')
    umbrella(.59,'#38878a')
    umbrella(.79,'#c93926')
    umbrella(.98,'#f59d24')
    if(!phone){
      umbrella(.52,'#da613e')
      umbrella(.89,'#19669a')
    }
    for(let j=0;j<length/13;j++){
      const t=.22+r()*.78,x=start+length*t,h=depth(t)*(.28+.52*r())-3
      const skin=['#a65336','#e89769','#663b30'][j%3]
      art+='<g transform="translate('+x+' '+h+') scale('+(t*.6+.21)+')"><ellipse rx="7" ry="1.4" fill="#836854" opacity=".52"/><path d="M-3 0L0 -8L3 0M0 -7V-14" stroke="'+skin+'" stroke-width="3"/><circle cy="-17" r="3" fill="'+skin+'"/><path d="M-3 -8h6v4h-6Z" fill="'+['#ca3f29','#17416c','#faf6eb'][j%3]+'"/></g>'
    }
    art+='</g></g>'

    function friends(at,water,scale,arrival,people){
      for(const [offset,dy,facing,torso,skin,hair,suit,pose] of people){
        const x=width*at+offset*scale, y=water+dy
        const k=scale*(1+dy*.008)
        bathers.push({x,y,arrival,pose})
        const top=-torso
        art+='<g class="bather" transform="translate('+x+' '+y+')"><g transform="scale('+k*facing+' '+k+')">'
        art+='<ellipse rx="16" ry="3" cy="2" fill="#146b73" opacity=".43"/><path d="M-6 2l2 5 7 1 4 -6M-4 11h7" stroke="'+skin+'" stroke-width="2.6" opacity=".34"/>'
        art+='<g transform="translate(0 '+top+')"><path d="M-6 '+torso+'L-8 2Q-8 0 -3 -1L-2 -5H2L3 -1Q9 0 8 3L6 '+torso+'Z" fill="'+skin+'"/>'
        if(suit)art+='<path d="M-7 1L0 6L7 1L6 '+torso+'H-6Z" fill="'+suit+'"/>'
        art+='<path d="M-7 2L-12 '+(torso*.62)+'L-8 '+(torso-1)+'" fill="none" stroke="'+skin+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
        art+='<path class="gesture" fill="none" stroke="'+skin+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
        art+='<g transform="translate(1 -8)"><path d="M-5 -1Q-4 -7 2 -5Q5 -5 5 -1L6.3 1H5Q5 5 2 5L-3 4Z" fill="'+skin+'"/><path d="M-4 4Q-9 -5 -2 -6Q4 -8 5 -3L.5 -2L-2 2Z" fill="'+hair+'"/>'
        if(pose===2)art+='<circle cx="-5" cy="-5" r="3.7" fill="'+hair+'"/>'
        if(pose===1)art+='<path d="M-6 -2Q-4 -9 3 -6L6 -3L10 -2Z" fill="#fff3db"/>'
        art+='</g></g><path d="M-18 1Q-12 -1 -4 0T15 0M-7 5h11" stroke="#fffef1" stroke-width="1.7" fill="none"/></g></g>'
      }
    }
    friends(.65,43,1,.56,[
      [-21,0,1,15,'#af5936','#382623',null,1],
      [9,-5,-1,12,'#e3996e','#483022','#a22f29',2],
      [26,8,-1,9,'#925036','#2e2420',null,0]
    ])
    friends(.865,60,1.12,.7,[
      [-16,3,1,19,'#db8656','#342526',null,0],
      [15,-3,-1,16,'#854631','#281f24','#17475d',1]
    ])
    friends(.46,24,.7,.78,[
      [-13,2,1,9,'#894629','#25262f','#f4c651',2],
      [13,0,-1,10,'#d7885d','#4b3224',null,0]
    ])
    if(!phone)friends(.555,49,.87,.81,[
      [-17,-3,1,10,'#c57545','#413027',null,1],
      [9,3,-1,11,'#975133','#2f2423','#a23222',2]
    ])
    return art+'</g>'
  }

  function roadsideTrees(width){
    const random=randomizer(923)
    let art=''
    for(let x=28;x<width+28;x+=100+160*random()){
      const y=452-32*x/width+5*Math.sin(x/104)
      const height=12+random()*30
      art+='<g transform="translate('+x+' '+y+')"><path d="M-4 29L-1 -15L4 29" fill="#594431"/>'
      for(let i=0;i<19;i++){
        const u=random()*52-26,v=21-random()*height+Math.abs(u)*.38
        art+='<g transform="translate('+u+' '+v+') scale('+(.48+random()*.58)+')">'
        art+='<path d="M-17 2Q-20 -6 -12 -7Q-9 -15 -4 -10Q3 -17 9 -9Q22 -7 17 3Q10 10 -4 8Q-11 11 -17 2" fill="var(--tree'+i%4+')"/>'
        art+='<path d="M-17 1Q-20 -6 -12 -7Q-9 -15 -4 -10Q3 -17 9 -9L-4 -5L-8 -1Z" fill="var(--tree4)"/></g>'
      }
      art+='</g>'
    }
    return art
  }

  function storm(scene,width,height,phone){
    const random=randomizer(614)
    const cloud=document.createElement('canvas')
    cloud.width=width
    cloud.height=phone?610:530
    const fog=cloud.getContext('2d')
    const sky=fog.createLinearGradient(0,0,0,cloud.height)
    sky.addColorStop(0,'#070f1d')
    sky.addColorStop(.48,'#233346')
    sky.addColorStop(.72,'#516577')
    sky.addColorStop(1,'#51657700')
    fog.fillStyle=sky
    fog.fillRect(0,0,width,cloud.height)
    fog.scale(1,.32)
    for(let i=0;i<3;i++){
      for(let x=-100;x<width+200;x+=30+random()*80){
        const y=(cloud.height-105-i*67+32*Math.sin(x/124+i)+random()*35)/.32
        const radius=90+random()*175
        const mist=fog.createRadialGradient(x,y,0,x,y,radius)
        const color=['#718393','#32475a','#101f31'][i]
        mist.addColorStop(0,color+'ad')
        mist.addColorStop(1,color+'00')
        fog.fillStyle=mist
        fog.fillRect(x-radius,y-radius,radius*2,radius*2)
      }
    }

    fog.resetTransform()
    fog.globalCompositeOperation='destination-in'
    const fade=fog.createLinearGradient(0,cloud.height-70,0,cloud.height)
    fade.addColorStop(0,'#000')
    fade.addColorStop(1,'transparent')
    fog.fillStyle=fade
    fog.fillRect(0,0,width,cloud.height)

    const shade=document.createElement('canvas')
    const rain=document.createElement('canvas')
    scene.append(shade,rain)
    for(const canvas of [shade,rain]){
      canvas.width=width
      canvas.height=height
    }
    const backdrop=shade.getContext('2d')
    const ctx=rain.getContext('2d')
    const drops=Array.from({length:width},()=>({
      x:random()*width,y:random()*height,speed:.45+random()*.85
    }))
    const shore=phone?751:667
    const beach=Math.min(width*.53,682)
    const waves=Array.from({length:Math.ceil(width/6)},()=>{
      const x=random()*width
      const t=clamp(1-(width-x)/beach)
      const depth=random()**1.6
      return {x,y:shore+7+52*t*t+depth*114,phase:random()*6.28,
        size:(.4+random())*(.6+depth),foam:random()}
    }).sort((a,b)=>a.y-b.y)
    const crest=new Path2D('M-.65 -.19L-.27 -.62L-.24 -.55L.08 -1.1L.23 -1.03L.32 -.73L.14 -.84L.06 -.64L.03 -.72Z')
    let previous
    return (severity,time)=>{
      if(previous!==severity){
        previous=severity
        shade.hidden=rain.hidden=!severity
        if(!severity)return
        backdrop.clearRect(0,0,width,height)
        backdrop.globalAlpha=.68*severity
        backdrop.fillStyle='#030d19'
        backdrop.fillRect(0,0,width,height)
        backdrop.globalAlpha=clamp(severity*3.6)
        backdrop.drawImage(cloud,0,0,width,cloud.height*(.62+.31*severity))
      }
      if(!severity)return
      ctx.clearRect(0,0,width,height)
      for(const {x,y,size,phase,foam} of waves){
        const swell=.66+.34*Math.sin(time*2.6+phase)
        const h=size*(3+severity*(24-7*severity))*swell
        const w=size*(35+foam*39)
        ctx.globalAlpha=clamp(severity*4.5)*clamp(1-(y-shore-48)/85)
        ctx.save()
        ctx.translate(x+9*Math.sin(time*1.5+phase),y)
        ctx.scale(w,h)
        ctx.fillStyle='#081828'
        ctx.beginPath()
        ctx.moveTo(-1,0)
        ctx.quadraticCurveTo(-.36,-.18,.14,-1)
        ctx.quadraticCurveTo(.32,-.21,1,0)
        ctx.fill()
        ctx.fillStyle='#395469'
        ctx.beginPath()
        ctx.moveTo(-.86,0)
        ctx.lineTo(.14,-1)
        ctx.lineTo(-.13,-.2)
        ctx.fill()
        ctx.globalAlpha*=clamp((severity+swell-foam-.54)*2)*.82
        ctx.fillStyle='#bfdae3'
        ctx.fill(crest)
        ctx.restore()
      }
      ctx.globalAlpha=.1*clamp(severity*5)+.16*severity
      ctx.strokeStyle='#bbd7e5'
      ctx.lineWidth=1
      ctx.beginPath()
      const wind=.56
      for(const drop of drops){
        const travel=time*drop.speed*710
        const y=(drop.y+travel)%(height+48)-48
        const x=(drop.x+travel*wind)%(width+40)-40
        const length=drop.speed*(8+severity*28)
        ctx.moveTo(x,y)
        ctx.lineTo(x+wind*length,y+length)
      }
      ctx.stroke()
    }
  }

  function wade(bathers,time){
    bathers.forEach(({node,arm,x,y,pose},i)=>{
      if(node.style.opacity==='0')return
      const phase=time*(.53+i*.023)+i*2.7
      const sway=Math.sin(phase)*(pose===0?4.5:1.9)
      node.setAttribute('transform','translate('+(x+sway)+' '+(y+1.1*Math.sin(phase*3.1))+')')
      const lift=pose===1?Math.max(0,Math.sin(phase*1.7))**3:0
      arm.setAttribute('d','M7 2L10 7L'+(pose===0?6:15)+' '+(pose===0?10:6-lift*11))
    })
  }

  // Use explicit SVG colors because some mobile browsers skip filters on groups.
  const palette={
    sand:['64778b','ecdbbe'],
    foam:['92a5b7','fff9e9'],
    wall:['475c71','b5a691'],
    mortar:['293a50','716659'],
    stone:['36495b','877c72'],
    capstone:['6f8092','e7d7be'],
    rail:['8c9ba8','fff3d4'],
    railing:['223245','524945'],
    body:['8b9ba7','fff8df'],
    stripe:['38566a','04b4c1'],
    accent:['637589','ffac21'],
    sign:['c6d4da','ffda65'],
    glass:['42576b','719aab'],
    lamp:['b5c6cc','fff6ae'],
    tail:['5a4851','b22e23'],
    wheel:['6d7d8a','bbbfc1']
  }
  const shades=['1b2c40','293e4f','17293b','2b4156','455468']
  const leaves=['174333','235439','0c4437','426831','85933b']

  window.villefrancheLife=(scene,road,width,height,phone)=>{
    // Bound each moving layer to its own strip of the illustration.
    function layer(top,size){
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
      svg.setAttribute('viewBox',`0 ${top} ${width} ${size}`)
      svg.setAttribute('preserveAspectRatio','none')
      svg.style.top=100*top/height+'%'
      svg.style.height=100*size/height+'%'
      scene.append(svg)
      return svg
    }
    const svg=layer(phone?444:364,150)
    const bathers=[]
    svg.innerHTML=`<g transform="translate(0 ${phone?80:0})">
      <path d="${road}" fill="none"/>
      <g class="coach">
        <ellipse rx="46" ry="3" fill="#142136" opacity=".38"/>
        <path d="M-44 -5V-21L-40 -32H41Q45 -32 45 -27V-5Z" fill="var(--body)" stroke="#1a3141" stroke-width="1.5"/>
        <path d="M-44 -13H45V-5H-44Z" fill="var(--stripe)"/><path d="M0 -5L23 -14H43L29 -5Z" fill="var(--accent)"/>
        <path d="M-43 -15V-22L-40 -30H43V-15Z" fill="#10283a"/>
        <path d="M-41 -16L-38 -28H-32V-16ZM8 -28h33v11H8Z" fill="var(--glass)"/>
        <path d="M14 -29v13m9 0v-13m9 0v13M-30 -29v23" stroke="#142637" stroke-width="2"/>
        <text x="-28" y="-19.5" font-family="monospace" font-weight="bold" font-size="7" fill="var(--sign)">600 NICE</text>
        <path d="M-44 -10h5" stroke="var(--lamp)" stroke-width="3"/><path d="M42 -11h3" stroke="var(--tail)" stroke-width="4"/>
        ${[-28,28].map(x=>'<circle cx="'+x+'" cy="-5" r="5.8" fill="#16202d"/><circle cx="'+x+'" cy="-5" r="2.6" fill="var(--wheel)"/>').join('')}
      </g>
      <g class="nearby">${roadsideTrees(width)}</g>
    </g>`
    const {glints,ripples}=water(layer,width,phone)
    const beach=layer(phone?700:616,142)
    beach.innerHTML=beachScene(width,phone,bathers)
    const weather=storm(scene,width,height,phone)
    const track=svg.querySelector('path')
    const bus=svg.querySelector('.coach')
    const trees=svg.querySelector('.nearby')
    const holiday=beach.querySelector('.holiday')
    beach.querySelectorAll('.bather').forEach((node,i)=>{
      bathers[i].node=node
      bathers[i].arm=node.querySelector('.gesture')
    })
    const length=track.getTotalLength()
    const busScale=.42
    const halfWheelbase=28*busScale
    let light
    return (p,time)=>{
      const severity=sceneTools.severity(p)
      weather(severity,time)
      if(light!==p){
        light=p
        bus.style.opacity=clamp((.9-severity)*4)
        ripples.style.opacity=.18+.14*p
        for(const [name,colors] of Object.entries(palette)){
          scene.style.setProperty('--'+name,mix(p,...colors))
        }
        leaves.forEach((color,i)=>trees.style.setProperty('--tree'+i,mix(p,shades[i],color)))
        holiday.style.opacity=clamp((p-.55)*2.5)
        for(const {node,arrival} of bathers) node.style.opacity=clamp((p-arrival)*5.5)
      }
      // Take the grade between the wheel positions so the coach follows the road.
      const distance=length-(length*.48+time*44)%length
      const point=track.getPointAtLength(distance)
      const front=track.getPointAtLength(distance-halfWheelbase)
      const back=track.getPointAtLength(distance+halfWheelbase)
      const angle=Math.atan2(back.y-front.y,back.x-front.x)*180/Math.PI
      bus.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle}) scale(${busScale})`)
      glints.style.transform='translateX('+12*Math.sin(time*.63)+'px)'
      ripples.style.transform='translateX('+9*Math.cos(time*.46)+'px)'
      glints.style.opacity=(.2+.16*p)*(.8+.2*Math.sin(time*1.4))
      wade(bathers,time)
    }
  }
}
