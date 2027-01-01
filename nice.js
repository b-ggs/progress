function buildNice(scene){
  const photo=new Image()
  photo.src='nice.webp'
  const canvas=document.createElement('canvas')
  scene.replaceChildren(photo,canvas)
  const c=canvas.getContext('2d')
  const w=scene.clientWidth,h=scene.clientHeight
  const scale=Math.max(w/1672,h/941)
  const left=Math.min(1672-w/scale,1140-w/scale*.49)
  const top=(941-h/scale)*.4
  Object.assign(photo.style,{
    width:1672*scale+'px',height:941*scale+'px',
    left:-left*scale+'px',top:-top*scale+'px'
  })
  canvas.width=w
  canvas.height=h
  c.scale(scale,scale)
  c.translate(-left,-top)
  const cloud=document.createElement('canvas')
  let seed=57
  function random(){return (seed=seed*16807%2147483647)/2147483647}
  cloud.width=1024;cloud.height=260
  const sky=cloud.getContext('2d')
  for(let n=4;n<=512;n*=2){
   let layer=document.createElement('canvas')
   layer.width=n;layer.height=n/2
   let l=layer.getContext('2d')
   for(let x=0;x<n;x++)for(let y=0;y<n/2;y++){
   let v=random()*255;l.fillStyle='rgb('+[v,v,v]+')';l.fillRect(x,y,1,1)}
   sky.globalAlpha=n===4?1:.46*(4/n)**.5
   sky.drawImage(layer,0,0,1024,260)
  }
  let pixels=sky.getImageData(0,0,1024,260)
  for(let i=0;i<pixels.data.length;i+=4){
   let v=pixels.data[i],y=Math.floor(i/4096)/260
   pixels.data.set([v*.62,v*.68+9,v*.72+18,Math.max(0,Math.min(255,(1-y)*640-70))],i)
  }
  sky.putImageData(pixels,0,0)
  let lastFrame
  scene.update=(t,p,changed)=>{
    const frame=Math.floor(t*25)
    if(!changed && lastFrame===frame) return
    lastFrame=frame
    if(changed) photo.style.filter=`saturate(${.09+.96*p}) brightness(${.51+.49*p})`
    c.clearRect(0,0,1672,941)
    c.globalAlpha=(1-p)**1.5
    c.drawImage(cloud,-440+360*Math.sin(t*.019),0,2552,480)
    seed=420
    const {sin}=Math
    for(let i=0;i<1800;i++){
    let y=463+random()*478,x=random()*Math.min(1090,540+(y-463)*6,940+(941-y)*.67),s=(y-430)/500
    c.globalAlpha=(.11+.65*p)*Math.max(0,sin(i+t*(1.8+random()*2.2)))**8
    c.fillStyle='#fffde8';c.fillRect(x+s*2*sin(y+t),y,1+random()*5*s,.45+s*.8)
    }
    let edge=[1159,1153,1130,1157,1169,1157,1152,1144,1132,1115,1096,1082,1065,1054,1036,1015,995]
    for(let i=0;i<660;i++){
    let j=random()*15.98,k=Math.floor(j),y=558+j*24,x=edge[k]+(edge[k+1]-edge[k])*(j-k)
    c.globalAlpha=(.18+.36*p)*random()
    c.fillStyle='#ecffff';c.fillRect(x-8*random()+4*sin(t*1.6+y*.055),y,random()*6,1.5)
    }
    function launch(x,y,s,end){
    let visibility=p*Math.min(1,(end-x)/70)
    c.save();c.translate(x,y+sin(t*2)*.35);c.scale(s,s)
    for(let i=0;i<220;i++){
    let a=random()*100
    c.globalAlpha=visibility*(1-a/100)*random()*.85;c.fillStyle='#efffff'
    c.fillRect(-a-7,random()*2+(i%2?1:-1)*(.8+a*.073)*random()+sin(t*3+a)*.6,3,.85)
    }
    c.globalAlpha=visibility;c.fillStyle='#103149';c.fillRect(-9,0,17,1.7)
    c.fillStyle='#fff9e6';c.beginPath();c.moveTo(-10,-2);c.lineTo(12,-3);c.lineTo(7,0);c.lineTo(-9,0);c.fill()
    c.fillRect(-5,-5,9,3);c.fillStyle='#38556a';c.fillRect(-4,-4.5,7,1.6);c.restore()
    }
    launch((870+t*10)%1070-65,698,1.14,1005)
    launch((303+t*5)%920-60,544,.59,860)
    c.globalAlpha=1
    if(p<.45){
    c.strokeStyle='rgba(225,242,255,'+(.45-p)*.29+')';c.lineWidth=.8;c.beginPath()
    for(let i=0;i<1150;i++){
    let y=(random()*970+t*635)%970-20,x=random()*1900-y*.21
    c.moveTo(x,y);c.lineTo(x-3,y+14)}
    c.stroke()
    }
   }
}

window.niceView=(view,root,data,range,unit)=>{
  const scene=root.querySelector('.bay') || document.createElement('div')
  scene.className='bay'
  scene.setAttribute('aria-hidden','true')
  renderHorizon(view,root,data,unit,scene)
  const size=[scene.clientWidth,scene.clientHeight].join()
  if(scene.size!==size){
    buildNice(scene)
    scene.size=size
  }
  transitionProgress(root.firstElementChild,scene.update)
}
