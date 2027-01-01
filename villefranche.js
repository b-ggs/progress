function villefrancheLayer(art,width,phone){
  // Give the readings and chart extra room without stretching the hillside.
  if(phone){
    const bands=[[0,140,0,220],[140,560,220,560],[700,200,780,310]]
    art='<defs><g id="vista">'+art+'</g></defs>'+bands.map(([y,h,top,height])=>
      `<svg y="${top}" width="${width}" height="${height+1}" viewBox="0 ${y} ${width} ${h}" preserveAspectRatio="none"><use href="#vista"/></svg>`
    ).join('')
  }
  const source=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${phone?1090:900}" preserveAspectRatio="none">${art}</svg>`
  const image=new Image()
  const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}))
  image.onload=image.onerror=()=>URL.revokeObjectURL(url)
  image.src=url
  return image
}

function buildVillefranche(scene,width,phone){
  // Crossfade two fixed illustrations so scrubbing doesn't redraw thousands of trees.
  const winter=villefrancheArt(0,width)
  const summer=villefrancheArt(1,width)
  const bright=villefrancheLayer(summer.art,width,phone)
  const life=document.createElementNS('http://www.w3.org/2000/svg','svg')
  life.setAttribute('viewBox',`0 0 ${width} ${phone?1090:900}`)
  life.setAttribute('preserveAspectRatio','none')
  const update=villefrancheLife(life,winter.road,width,phone)
  scene.replaceChildren(villefrancheLayer(winter.art,width,phone),bright,life)
  scene.update=(time,light,changed)=>{
    if(changed){
      bright.style.opacity=light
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
  const height=phone?1090:900
  const width=Math.round(height*scene.clientWidth/scene.clientHeight)
  if(scene.width!==width || scene.height!==height){
    buildVillefranche(scene,width,phone)
    scene.width=width
    scene.height=height
  }
  transitionProgress(root.firstElementChild,scene.update)
}
