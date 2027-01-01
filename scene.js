// Scenes are drawn on a 720 by 480 grid whose lower half sits below the chart.
window.sceneTools={
  clamp:value=>Math.max(0,Math.min(1,value)),
  // How far a sceneProgress() score falls below .18, from 0 there to 1 at the all-time high.
  // The cube root undoes the curve in sceneProgress() so the worst check-ins spread out evenly.
  severity:progress=>sceneTools.clamp(1-Math.cbrt(progress/.18)),
  randomizer(seed){
    return ()=>(seed=seed*16807%2147483647)/2147483647
  },
  mix(t,...colors){
    const position=sceneTools.clamp(t)*(colors.length-1)
    const i=Math.min(colors.length-2,Math.floor(position))
    const channels=[0,2,4].map(offset=>{
      const start=parseInt(colors[i].slice(offset,offset+2),16)
      const end=parseInt(colors[i+1].slice(offset,offset+2),16)
      return Math.round(start+(end-start)*(position-i))
    })
    return 'rgb('+channels.join(',')+')'
  },
  gradient(ctx,top,bottom,...stops){
    const gradient=ctx.createLinearGradient(0,top,0,bottom)
    for(const [offset,color] of stops) gradient.addColorStop(offset,color)
    return gradient
  },
  shape(ctx,color,d){
    ctx.fillStyle=color
    ctx.fill(new Path2D(d))
  },
  oval(ctx,x,y,rx,ry,color,rotation=0){
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,y,rx,ry,rotation,0,2*Math.PI)
    ctx.fill()
  },
  // Place the grid in the canvas and return the parts of it that are visible.
  frame(ctx,focus){
    const {width:w,height:h}=ctx.canvas
    const width=Math.max(320,Math.min(720,480*w/h))
    const sx=w/width
    // Wide screens share the difference between cropping and stretching.
    const sy=sx/Math.max(1,Math.sqrt(480*w/h/720))
    const height=h/sy
    const left=(720-width)*focus
    const bottom=480-Math.max(0,480-height)*.45
    const top=bottom-height
    ctx.setTransform(sx,0,0,sy,-left*sx,-top*sy)
    return {left,top}
  }
}
