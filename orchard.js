{
  const {clamp,mix,randomizer,gradient,shape,oval}=sceneTools

  function growTree(seed,depth){
    const random=randomizer(seed),limbs=[],buds=[]
    ;(function branch(x,y,len,angle,width,level){
      const bend=(random()-.5)*.3
      const x2=x+Math.cos(angle+bend)*len,y2=y+Math.sin(angle+bend)*len
      const cx=x+Math.cos(angle)*len*.55,cy=y+Math.sin(angle)*len*.55
      limbs.push([x,y,cx,cy,x2,y2,width])
      if(level<=2)for(let i=0;i<(level?4:7);i++){
        const u=random()
        buds.push({x:x+(x2-x)*u+(random()-.5)*11,y:y+(y2-y)*u+(random()-.5)*11,r:2.4+random()*3.4,at:random(),hue:random()})
      }
      if(!level)return
      const count=level===depth?3:random()<.35?3:2
      for(let i=0;i<count;i++){
        const spread=(i-(count-1)/2)*(level===depth?.72:.8)+(random()-.5)*.3
        // Pull limbs back toward the horizontal so the crown spreads like an orchard tree.
        let next=angle+spread
        if(Math.sin(next)>-.12)next=Math.cos(next)>0?-.15:-Math.PI+.15
        branch(x2,y2,len*(.7+random()*.14),next,width*.64,level-1)
      }
    })(0,0,34,-Math.PI/2+(random()-.5)*.16,9,depth)
    return{limbs,buds:buds.sort((a,b)=>a.hue-b.hue)}
  }
  const trees=[11,29,47,83].map(s=>growTree(s,5)),smallTrees=[7,19,31].map(s=>growTree(s,3))

  window.paintOrchard=(ctx,t,{top})=>{
    const random=randomizer(62)
    const snowed=clamp(1-t*2.1)
    ctx.fillStyle=gradient(ctx,top,330,[0,mix(t,'aab4c6','b9c3d6','c3d3ea','a9d6f1','8fd0f2')],[.65,mix(t,'c8ced9','dcd6de','f3dde0','e3eef4','d3eff8')],[1,mix(t,'dde0e6','f0dfda','ffe5d4','fff0df','fff6e6')])
    ctx.fillRect(0,top,720,480-top)
    const glow=ctx.createRadialGradient(170,300-110*t,4,170,300-110*t,170)
    glow.addColorStop(0,'rgba(255,247,214,'+(.25+.7*t)+')');glow.addColorStop(1,'rgba(255,240,205,0)')
    ctx.fillStyle=glow;ctx.fillRect(0,top,720,400-top)
    for(let i=0;i<9;i++){
      const x=random()*760-20,y=top+(250-top)*(.52+random()*.44)
      ctx.globalAlpha=.16+.34*t
      for(let j=0;j<6;j++)oval(ctx,x+j*13,y-random()*5,12+random()*22,2+random()*4,'#fffafa')
    }
    ctx.globalAlpha=1
    shape(ctx,mix(t,'b4bdcc','b9b9cd','b7bdd6','9fc0d3','93c3cd'),'M0 312Q70 268 150 292T300 280Q380 252 470 290T640 274Q690 268 720 286V400H0Z')
    shape(ctx,mix(t,'c9d0db','bcbdc6','a9b8b4','8fbf9d','84c48f'),'M0 326Q120 296 260 318T520 310Q640 296 720 318V420H0Z')
    // Far rows of trees read as soft tufts.
    for(let i=0;i<64;i++){
      const x=i*11.6+random()*6,y=321+Math.sin(i*.5)*5+random()*5,size=4+random()*4
      ctx.globalAlpha=.75
      oval(ctx,x,y-size,size*1.25,size,mix(t,'9ba3b1','a89eab','cfa9b8','f3b4c9','fac0d2'))
    }
    ctx.globalAlpha=1
    ctx.fillStyle=gradient(ctx,325,480,[0,mix(t,'b9b59c','aaa983','9dbc79','93cc77','96d37b')],[1,mix(t,'8f8a70','86865a','6b9a50','5aa84f','55ae52')])
    ctx.beginPath();ctx.moveTo(0,340);ctx.quadraticCurveTo(180,318,360,334);ctx.quadraticCurveTo(560,350,720,328);ctx.lineTo(720,480);ctx.lineTo(0,480);ctx.fill()
    shape(ctx,mix(t,'aeb0b4','a89b88','c4ab86','dcc497','e6cfa2'),'M250 480Q330 410 352 338L366 338Q392 410 470 480Z')
    // Snow retreats patch by patch instead of fading as one sheet.
    ctx.save();ctx.beginPath();ctx.moveTo(0,340);ctx.quadraticCurveTo(180,318,360,334);ctx.quadraticCurveTo(560,350,720,328);ctx.lineTo(720,480);ctx.lineTo(0,480);ctx.clip()
    ctx.globalAlpha=clamp(1-t*7);ctx.fillStyle='#eef2f8';ctx.fillRect(0,300,720,180);ctx.globalAlpha=1
    for(let i=0;i<150;i++){
      const y=330+random()*150,x=random()*720,depth=(y-320)/150,last=.14+random()*.46,size=clamp((last-t)/.2)
      const a=(22+random()*50)*(.4+depth)*size
      if(a>1){oval(ctx,x,y+2,a,a*.2,'#a9b6cc66');oval(ctx,x,y,a,a*.19,'#f3f6fb')}
    }
    ctx.restore()
    for(let i=0;i<240;i++){
      const y=345+random()*135,x=random()*720,at=.45+random()*.4,g=clamp((t-at)/.15),near=(y-330)/150
      if(Math.abs(x-360)<20+near*95)continue
      if(g)oval(ctx,x,y,(.8+near*1.5)*g,(.7+near)*g,['#fff8ec','#ffc3d6','#ffe58c'][i%3])
    }
    const bark=mix(t,'50495a','594a55','644b4f','6b4b49','6e4c45')
    function tree(shape,x,y,scale,flip,offset){
      ctx.globalAlpha=.2;oval(ctx,x+8*scale,y+1,58*scale,7*scale,'#3d4660');ctx.globalAlpha=1
      ctx.save();ctx.translate(x,y);ctx.scale(scale*flip,scale);ctx.lineCap='round'
      for(const [x1,y1,cx,cy,x2,y2,width] of shape.limbs){
        ctx.strokeStyle=bark;ctx.lineWidth=Math.max(.8,width)
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(cx,cy,x2,y2);ctx.stroke()
        if(snowed>0&&Math.abs(x2-x1)>Math.abs(y2-y1)*.45){
          ctx.globalAlpha=Math.min(1,snowed*1.8);ctx.strokeStyle='#f8faff';ctx.lineWidth=Math.max(1,width*.55)
          const lift=width*.4+.4
          ctx.beginPath();ctx.moveTo(x1,y1-lift);ctx.quadraticCurveTo(cx,cy-lift,x2,y2-lift);ctx.stroke();ctx.globalAlpha=1
        }
      }
      for(const b of shape.buds){
        const g=clamp((t-.32-offset-b.at*.45)/.18)
        if(!g)continue
        const color=g<.45?'#d9608c':b.hue<.24?'#e58bad':b.hue<.58?'#f6aec7':b.hue<.88?'#fccfdd':'#fff2f5'
        oval(ctx,b.x,b.y,b.r*(.3+.9*g),b.r*(.3+.8*g),color)
      }
      ctx.restore()
    }
    const place=[[312,347,.2],[410,347,.2],[288,356,.29],[436,356,.29],[250,369,.4],[476,370,.4]]
    place.forEach(([x,y,s],i)=>tree(smallTrees[i%3],x,y,s*1.35,i%2?1:-1,.05))
    tree(trees[2],188,394,.62,1,.03);tree(trees[3],545,394,.62,-1,.02)
    tree(trees[0],80,436,.98,1,0);tree(trees[1],652,438,1,-1,0)
  }

  window.paintOrchardAir=(ctx,t,{top},time)=>{
    const random=randomizer(17)
    const snow=clamp((.36-t)*4),petals=clamp((t-.55)*3)
    const height=490-top
    for(let i=0;i<90;i++){
      const x=random()*720,y=random(),speed=.6+random(),phase=random()*2*Math.PI,size=1+random()*1.7
      if(snow){
        ctx.globalAlpha=snow*.9
        oval(ctx,x+Math.sin(time*.7+phase)*12,top-5+(y*height+time*24*speed)%height,size,size,'#ffffff')
      }
      if(petals && i<56){
        ctx.globalAlpha=petals*.95
        const drift=(x+time*17*speed)%760-20+Math.sin(time+phase)*14
        oval(ctx,drift,265+(y*225+time*13*speed)%225,size*1.7,size*.85,i%3?'#fbb6cd':'#fff0f4',time*speed+phase)
      }
    }
    ctx.globalAlpha=1
  }
}
