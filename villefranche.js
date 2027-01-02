function villefrancheLayer(scene,art,width,height,phone){
  // Give the readings and chart extra room without stretching the hillside.
  if(phone){
    const bands=[[0,140,0,220],[140,560,220,560],[700,200,780,310]]
    art='<defs><g id="vista">'+art+'</g></defs>'+bands.map(([y,h,top,height])=>
      `<svg y="${top}" width="${width}" height="${height+1}" viewBox="0 ${y} ${width} ${h}" preserveAspectRatio="none"><use href="#vista"/></svg>`
    ).join('')
  }
  const canvas=document.createElement('canvas')
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(scene.clientWidth*ratio)
  canvas.height=Math.round(scene.clientHeight*ratio)
  const source=`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${art}</svg>`
  const image=new Image()
  const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}))
  image.onerror=()=>URL.revokeObjectURL(url)
  image.onload=()=>{
    URL.revokeObjectURL(url)
    if(canvas.isConnected) canvas.getContext('2d').drawImage(image,0,0)
  }
  image.src=url
  return canvas
}

// The score is cubed, so following it directly left most of the change to the last few pounds.
// Pace the look by pounds of fat lost since a score of .18, eased so 25% body fat stays gloomy.
function villefrancheLook(score){
  if(score<=.18)return score
  const start=Math.cbrt(.18)
  const lost=(Math.cbrt(score)-start)/(1-start)
  return .18+.82*lost*(.8+.2*lost)
}

function buildVillefranche(scene,width,height,phone){
  // Crossfade two fixed illustrations so scrubbing doesn't redraw thousands of trees.
  const winter=villefrancheArt(0,width)
  const summer=villefrancheArt(1,width)
  const dark=villefrancheLayer(scene,winter.art,width,height,phone)
  const bright=villefrancheLayer(scene,summer.art,width,height,phone)
  scene.replaceChildren(dark,bright)
  let shutters
  const update=villefrancheLife(scene,winter.road,width,height,phone)
  let lastFrame
  scene.update=(time,score,changed)=>{
    const light=villefrancheLook(score)
    const frame=Math.floor(time*30)
    if(!changed && frame===lastFrame) return
    lastFrame=frame
    if(changed){
      bright.style.opacity=light
      const closed=sceneTools.clamp((sceneTools.severity(light)-.22)*2)
      if(closed && !shutters){
        shutters=villefrancheLayer(scene,villefrancheShutters(width),width,height,phone)
        bright.after(shutters)
      }
      if(shutters) shutters.style.opacity=closed
      const horizon=scene.parentElement
      horizon.classList.toggle('winter',light<.41)
      horizon.classList.toggle('dawn',light>=.41 && light<.65)
    }
    update(light,time)
  }
}

window.villefrancheView=(view,root,data,range,unit)=>{
  const scene=root.querySelector('.bay') || document.createElement('div')
  scene.className='bay'
  scene.setAttribute('aria-hidden','true')
  renderHorizon(view,root,data,unit,scene)
  const phone=scene.clientWidth<700
  const height=phone?1090:960
  const width=Math.round(height*scene.clientWidth/scene.clientHeight)
  const size=[scene.clientWidth,scene.clientHeight,devicePixelRatio].join()
  if(scene.size!==size){
    buildVillefranche(scene,width,height,phone)
    scene.size=size
  }
  transitionProgress(root.firstElementChild,scene.update)
}
