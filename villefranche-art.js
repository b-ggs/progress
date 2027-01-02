// The hillside and waterfront share a baseline, with more coastline on wider screens.
;(()=>{
  const {randomizer,mix}=sceneTools
  let serial=0
  function hillside(p,w,id){
    const rnd=randomizer(441)
    const blend=(a,b)=>mix(p,a,b)
    let s=''
    const path=(color,d,opacity=1)=>s+=`<path fill="${color}" opacity="${opacity}" d="M${d}Z"/>`
    const rect=(color,x,y,w,h)=>s+=`<rect fill="${color}" x="${x}" y="${y}" width="${w}" height="${h}"/>`
    const group=t=>s+='<g transform="'+t+'">'
    const end=()=>s+='</g>'
    const ink=blend('101e30','082f4a'), dark=blend('1b2c40','00464b')
    const pine=blend('293e4f','07645a'), leaf=blend('435567','719738')
    const sun=blend('82909a','fff2cd'), tile=blend('495165','d64b25'), shadow=blend('3e4f65','996163')
    const sky=blend('172438','004793')
    const horizon=blend('9ba3ad','57d1e1')
    s+=`<defs><linearGradient id="${id}sky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="80" y2="285">
      <stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/>
    </linearGradient></defs>`
    rect('url(#'+id+'sky)',0,0,w,900)
    s+='<circle cx="'+(w-100)+'" cy="'+(300-64*p)+'" r="51" fill="#ffed9a" opacity="'+p+'"/><g>'

    for(let x=w-600;x>-600;x-=600) {
      group('translate('+x+' 0)')
      path('#fffad8','-30 199q46 -4 66 -10t50 0q36 -5 60 2l124 8',.45)
      path('#fffad8','315 228l81 -5q22 -12 45 -6q17 -12 47 -6l126 14',.65)
      path('#242e42','-80 176l254 1l100 16l325 15l105 66l-299 -27l-460 -7',.72*(1-p))
      end()
    }
    group('translate('+(w-600)+' 0)')
    for (const [x,y,z] of [[350,191,1],[380,179,.62],[396,202,.48]]) {
      group('translate('+x+' '+y+') scale('+z+')')
      path(ink,'-16 -5Q-4 -4 0 1Q5 -6 15 -5Q5 -3 0 5Q-6 -2 -16 -5',p)
      end()
    }
    end()

    end()
    group('translate('+(w-600)+' 0)')
    path(blend('526078','38839b'),'0 425L335 317L461 298L519 286L557 260L600 248V506H0')
    end()
    const ridge=x=>Math.round(196+84*x/w-8*Math.cos(x/76)+ (w>900?16*Math.sin(x/125):0))
    let crest='0 '+ridge(0)
    for(let x=20;x<w+21;x+=20) crest+='L'+x+' '+ridge(x)
    path(pine,crest+'V660H0')
    const sandstone=blend('47586e','ac9076'), limestone=blend('6a7989','f5d7ae')
    for(let x=-45;x<w;x+=27){
      const y=ridge(x)+18+rnd()*10
      group('translate('+x+' '+y+') scale('+(1+rnd()*.6)+' '+(.45+rnd()*.85)+')')
      path(shadow,'-7 0L18 4L34 19L40 97L-8 151L-22 130')
      path(sandstone,'-7 0L18 4L14 46L6 60L-10 114L-18 82')
      path(limestone,'-7 0L14 4L3 21L-1 45L-9 56L-5 27L-17 48')
      path(ink,'19 13L28 39L21 68L23 85L-11 130L-3 93L11 78')
      end()
    }
    rect(dark,0,351,w,300)
    function canopy(x,y,z,c,h){
      group('translate('+x+' '+y+') scale('+z+')')
      path(c,'-18 0Q-20 -7 -12 -8Q-8 -14 2 -12Q10 -13 12 -9Q19 -9 20 -2Q14 4 5 3L-4 6L-11 3Q-16 4 -18 0')
      path(h,'-18 0Q-20 -7 -12 -8Q-8 -14 2 -12Q10 -13 12 -9L3 -9L-3 -5L-9 -5L-10 -2',.88)
      end()
    }

    for(let x=0;x<w+16;x+=16)canopy(x,ridge(x)+rnd()*10,.5+rnd()*.7,dark,leaf)
    function villa(x,y,w,floors,floorHeight,paint,balcony=false) {
      const h=floors*floorHeight+5, side=Math.round(w*.22), step=w/Math.max(2,Math.round(w/floorHeight*1.24))
      group(`translate(${x+w+side} ${y}) scale(-1 1)`)
      rect(paint,0,0,w,h)
      path(shadow,w+' 0l'+side+' 4v'+h+'h-'+side)
      rect(shadow,0,0,w,3)
      path(tile,'-3 0L5 -7H'+(w-8)+'L'+(w+2)+' 0')
      path(shadow,(w-8)+' -7l'+side+' 3l11 9l-'+(side+1)+' -5')
      rect(sun,-2,-1,w+4,1.7)
      for(let i=0;i<floors;i++){
        const rowY=4+i*floorHeight
        for(let j=step/2;j<w-1;j+=step){
          rect(ink,j-step*.17,rowY,step*.34,floorHeight*.58)
          if(rnd()<.7)rect(dark,j-step*.34,rowY,step*.14,floorHeight*.58)
          rect(sun,j-step*.21,rowY+floorHeight*.58,step*.44,1)
        }
        rect(ink,w+side*.27,rowY+2,side*.3,floorHeight*.54)
        if(balcony){
          rect(shadow,0,rowY+floorHeight*.68,w,3)
          rect(sun,-2,rowY+floorHeight*.47,w+4,floorHeight*.2)
          rect(ink,-2,rowY+floorHeight*.32,w+4,.9)
        }
      }
      end()
    }
    const cream=blend('72808e','ffe5af'), yellow=blend('67788b','efa936'), rose=blend('596579','fa8056')

    const facades=[sun,rose,cream,yellow,cream]

    const greens=[dark,pine,blend('344357','3b6442'),blend('2a394e','244d37')]
    const tips=[leaf,blend('455468','96a453'),blend('43546b','628448'),blend('384d5f','48763f')]
    s+='<defs>'
    for(let c=0;c<greens.length;c++){
      s+='<g id="'+id+'tree'+c+'">'
      canopy(0,0,1,greens[c],tips[c])
      end()
    }
    s+='</defs>'
    function grove(x,y,radius,count,z,random=rnd){
      for(let i=0;i<count;i++){
        const u=x+(random()-.5)*radius,v=y+(random()-.5)*radius*.63
        const c=Math.floor(random()*4)
        const height=.95+random()*.69,size=z*(.45+random()*.65)
        s+='<use href="#'+id+'tree'+c+'" transform="translate('+u+' '+v+') scale('+size+' '+height*size+')"/>'
      }
    }
    for(let x=0;x<w+20;x+=13)grove(x,ridge(x)+3,18,4,.54)
    for(let x=21;x<w-80;x+=135+rnd()*120) villa(x,ridge(x)+2,29,1,8,sun)
    for(let x=0;x<w+10;x+=15){
      const y=ridge(x)
      const ledge=Math.max(0,1-((x-145)/147)**2,.57-((x-615)/89)**2,
        .81-((x-963)/181)**2,.42-((x-1680)/150)**2)
      const opening=ledge*Math.min(1,(w-x)/120)*(75+19*Math.sin(x/31)+rnd()*18)
      for(let h=13+opening;h<378-y;h+=24)grove(x,y+h,32,4,1)
      if(opening>45&&x%45===0)grove(x,y+19,19,3,.56)
    }
    for(let x=-8;x<w;x+=90+rnd()*86){
      const y=Math.max(294,ridge(x)+45)+rnd()*30
      villa(x,y,30+rnd()*40,2,9,rnd()>.45?cream:sun,true)
      grove(x-2,y+18,26,8,.67)
      grove(x+45,y+24,38,11,.6)
    }
    function stroke(d,c,width,offset=0,dash='none'){
      s+='<path transform="translate(0 '+offset+')" d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
    }

    const stone=blend('566172','c5b7a2'), mortar=blend('354457','908574')
    function terrace(d){
      stroke(d,mortar,15,8)
      stroke(d,stone,12,7)
      stroke(d,shadow,4)
      stroke(d,sun,2,2)
    }

    terrace('M-20 377L'+w*.35+' 355L'+w*.65+' 354L'+(w+20)+' 325')
    for(let x=-5;x<w+25;x+=15){
      grove(x,362+8*Math.sin(x/53),42,8,.92)
      if(Math.sin(x/27)>.1)grove(x,339,35,7,.85)
    }
    const undergrowth=randomizer(823)
    for(let x=5;x<w;x+=125+rnd()*81){
      let y=337+rnd()*29
      villa(x,y,49+rnd()*44,3,11,rnd()>.35?sun:cream,true)
      grove(x+2,y+29,47,8,.95)
    }
    const route=x=>452-32*x/w+5*Math.sin(x/104)
    for(let x=0;x<w+12;x+=15){
      for(let y=382+8*Math.sin(x/65);y<route(x);y+=19)grove(x,y,24,4,.94,undergrowth)
    }
    for(let x=-15;x<w;x+=68+rnd()*80){
      let y=372+rnd()*34
      const width=31+rnd()*31
      villa(x,y,width,3,13,facades[Math.floor(rnd()*5)],rnd()>.62)
      for(let u=x;u<=x+width*1.22;u+=12){
        grove(u,Math.min(y+44,route(u)-10),14,3,.94,undergrowth)
      }
      grove(x+51,y+30,32,9,.98)
      if(rnd()>.5){
        group('translate('+(x+49)+' '+(y+13)+')')
        path(ink,'0 0q-9 25 -5 63h11q4 -35 -6 -63')
        path(leaf,'0 1q-8 26 -5 48l4 -20')
        end()
      }
    }
    for(let x=0;x<w;x+=16)grove(x,route(x)-9,24,4,.65)
    // Haze cools the upper villas and cliffs, keeping the bus route in the foreground.
    s+=`<defs><linearGradient id="${id}haze" gradientUnits="userSpaceOnUse" x1="0" y1="135" x2="0" y2="446">
      <stop stop-color="${blend('6e8294','87c4da')}" stop-opacity="0"/>
      <stop offset=".3" stop-color="${blend('6e8294','87c4da')}" stop-opacity=".39"/>
      <stop offset="1" stop-color="${blend('435467','619eae')}" stop-opacity=".05"/>
    </linearGradient></defs>`
    rect('url(#'+id+'haze)',0,135,w,325)
    let road='M-60 '+route(-60)
    for(let x=-48;x<w+84;x+=12)road+='L'+x+' '+route(x)

    path(stone,road.slice(1)+'V615H-60')
    const masonry=[[],[]]
    for(let x=0;x<w;x+=9){
      for(let y=11;y<103;y+=6){
        const left=x+rnd()*5,top=route(x)+y+rnd()*3
        masonry[rnd()>.45?0:1].push(left+' '+top+'l5 -1 2 3 -6 1')
      }
    }
    path(mortar,masonry[0].join('ZM'),.48)
    path(sun,masonry[1].join('ZM'),.48)
    for(let x=75;x<w;x+=207){
      group('translate('+x+' '+(route(x)+4)+')')
      path(shadow,'0 0l-15 77 38 5L9 0',.7)
      path(mortar,'0 0l-15 77h-9L-4 0')
      end()
    }
    stroke(road,ink,8)
    stroke(road,shadow,7,7)
    stroke(road,sun,3,3)
    stroke(road,stone,4,7)
    stroke(road,ink,2,10,'2 11')
    terrace('M-20 521L'+w*.38+' 492L'+w*.6+' 495L'+(w+10)+' 528')

    for(let x=0;x<w+18;x+=12){
      const y=route(x)
      grove(x,y+40,32,7,1)
      // Keep the lane clear here. Trees that overhang it are drawn in front of the bus.
      if(Math.cos(x/38+.25)>.03)grove(x,y+26,20,9,.78)
    }
    for(let x=-8;x<w;x+=55+rnd()*53){
      const y=route(x)+9+rnd()*32
      villa(x,y,35+rnd()*38,3,14,facades[Math.floor(rnd()*5)],rnd()>.64)
      grove(x+46,y+39,36,9,.85)
    }
    for(let x=0;x<w;x+=14)grove(x,514+14*Math.sin(x/73),34,6,.99)
    terrace('M-20 545L'+w*.36+' 528L'+w*.61+' 539L'+(w+10)+' 513')
    for(let x=0;x<w;x+=26)if(Math.sin(x/42)>.04)grove(x,535,45,9,1.2)
    for(let x=-10;x<w+15;x+=13)grove(x,551+10*Math.sin(x/45),42,7,.94)
    for(let x=9;x<w;x+=94+rnd()*36){
      villa(x,526+rnd()*25,58,3,15,cream,true)
      grove(x+62,559,46,9,1.13)
    }
    return {art:s,road}
  }

  function shore(p,w,id,storm=false){
    const r=randomizer(14)
    let art=''
    const pick=a=>a[Math.floor(r()*a.length)]
    const pen=p?'#273f4a':'#122436',paper=p?'#fff9ea':'#8494a4'
    const blue=p?'#246680':'#253b50',red=p?'#d35e35':'#45576d'
    const facades=p?[paper,paper,'#ffc160','#fb9771','#f5dca1','#ef7559']:
      [paper,paper,'#667889','#526479','#76869a','#58687d']
    const sea=p?['#64c7c4','#d3eeee','#fcf8e7']:['#324c61','#1b344b','#102136']
    const path=(d,fill='none',width=.8,opacity=1,stroke=pen)=>{
      art+=`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
    }
    const group=(x,y,s=1)=>art+='<g transform="translate('+x+' '+y+') scale('+s+')">'
    const end=()=>art+='</g>'
    const leaves=p?['#7b9946','#11615a','#406a3e','#bbc44d','#205849']:
      ['#42566b','#1c3246','#35465c','#516577','#24374b']
    function foliage(x,y,s){
      group(x,y,s)
      const a=pick(leaves)
      let d='M-15 1'
      for(let i=0;i<11;i++){
        const t=i/10*Math.PI
        d+='q-1 -5 '+(3+r())+' '+Math.round(-4*Math.cos(t)+3*r()-1)
      }
      path(d+'l-6 7 -23 3Z',a,.6,.9)
      path('M-18 0l8 3 3 -4 3 3 10 -4 1 2 11 -4 -3 7 -14 5 -13 2Z','#063946',0,.55)
      path('M-11 5l4 -6 -2 6 5 -7 -2 7 5 -5M7 5l9 -9', 'none',.9,.8)
      end()
    }
    function storefront(width,height,accent){
      const panels=Math.round(width/12)
      const step=width/panels
      const drop=Math.round(height*.32)
      path(`M0 0h${width}v${height}H0Z`,pen)
      for(let i=0;i<panels;i++){
        group(i*step,0)
        path(`M1 0h${step-2}v${height-6}H1Z`,blue)
        path(`M1 0h${step-2}v${drop+6}H1Z`,pen,0,.65)
        end()
      }
      path(`M0 0l4 ${drop}v3L0 0`,pen)
      for(let i=0;i<panels;i++){
        group(i*step,0)
        const fabric=i%2?paper:accent
        path(`M0 0h${step}l4 ${drop}h-${step}Z`,fabric)
        path(`M4 ${drop}h${step}v3h-${step}Z`,fabric,.65)
        end()
      }
    }
    function house(x,y,w,h,columns,floors,awning){
      group(x,y)
      const side=w*.22
      const paint=pick(facades)
      const trim=pick(p?[blue,'#2a685c','#77514a']:[blue,'#213547','#293d50'])
      path('M0 0L1 '+(-h)+'l'+side+' -5L'+(w+1)+' '+(3-h)+'L'+w+' -1Z',paint,1)
      path('M-1 -1L1 '+(-h)+'l'+side+' -5L'+side+' 1Z','#5e7587',.9,.68)
      group(0,-h)
      path('M-3 1L'+side+' -9L'+(w-7)+' -7L'+(w+4)+' 1L'+side+' -2Z',red,1)
      path('M0 4L'+side+' -1L'+(w+3)+' 4','none',2,.65)
      end()
      const dx=(w-side)/columns,dy=h/floors
      const residentialFloors=awning?floors-1:floors
      for(let j=0;j<residentialFloors;j++){
        for(let i=0;i<columns;i++){
          group(side+dx*(i+.29),-h+dy*(j+.29)+r()*2)
          const windowWidth=dx*.41,windowHeight=dy*.49
          path('M0 0l'+windowWidth+' .5v'+windowHeight+'l-'+windowWidth+' -.5Z',storm?'#091424':trim,.7)
          path('M-2 0v'+windowHeight+'m'+(windowWidth+4)+' 0v-'+windowHeight+'M-2 '+(windowHeight+1)+'h'+(windowWidth+5),'none',1,.83,trim)
          if(r()>.4 && !storm)path('M1 1v'+windowHeight,'none',1,.75,paper)
          end()
        }
        group(side,-h+dy*(j+.88))
        path('M-4 -6L'+(w-side+3)+' -5v7L-3 1Z',paper,.9)
        for(let k=0;k<w-side;k+=4)path('M'+k+' -6l-.4 6','none',.65)
        path('M-4 2l5 4h'+(w-side-3)+'l3 -4',pen,0,.54)
        end()
        path('M5 '+(-h+dy*(j+.27))+'l5 -2v'+(dy*.55)+'l-5 1Z',pen,.3,.8)
      }
      if(awning){
        group(side+3,4-dy)
        storefront(w-side-9,dy-4,awning)
        end()
      }
      end()
    }
    art+=`<defs><linearGradient id="${id}sea" x2="0" y2="1">
      <stop stop-color="${sea[0]}"/><stop offset=".43" stop-color="${sea[1]}"/><stop offset="1" stop-color="${sea[2]}"/>
    </linearGradient></defs><g stroke-linejoin="round" stroke-linecap="round">`
    path('M0 598H'+w+'V654H0Z',pen)
    for(let offset=0;offset<w;offset+=600){
      group(offset,0)
      house(-28,654,94,103,4,4)
      house(48,654,103,offset?112:147,4,offset?5:6)
      house(149,654,103,77,5,3)
      house(254,654,117,offset?132:92,5,offset?5:3,red)
      house(370,654,83,71,3,3,blue)
      house(462,654,80,59,4,2)
      house(544,654,89,90,4,4)
      for(let i=0;i<13;i++)foliage(473+r()*120,566+r()*26,1+r()*.79)
      path('M504 653Q509 612 479 574Q497 585 503 600L533 574 508 611 512 652Z',pen)
      for(let x of offset?[89,198,275,371]:[9,69,127,206]){
        group(x,652,.9+r()*.22)
        path('M-4 0Q2 -41 -2 -77L3 -77Q9 -46 3 0Z',p?'#765345':pen)
        group(0,-78)
        for(let j=0;j<15;j++){
          art+='<g transform="rotate('+(j*21-140)+')">'
          let len=25+18*r()
          path('M0 1Q7 -20 '+len+' -7Q16 -11 0 4Z',pick(leaves),1)
          for(let k=7;k<len-5;k+=3)path('M'+k+' -11l4 '+(6+r()*8),'none',1,.77,pick(leaves))
          end()
        }
        end()
        end()
      }
      end()
    }
    path('M0 650H'+w+'V669H0Z',paper)
    path('M0 663H'+w+'V960H0Z','url(#'+id+'sea)',0)
    for(let i=0;i<w/4;i++)path('M'+r()*w+' '+(653+r()*14)+'l2 -5 7 -1 6 6Z',pick(p?[paper,'#cbad8d','#918579']:[paper,'#506175','#3a4d60']),.79)
    end()
    return art
  }

  window.villefrancheShutters=w=>shore(0,w,'storm',true)

  window.villefrancheArt=(p,w)=>{
    const id='ville'+(++serial)+'-'
    const {road,art}=hillside(p,w,id)
    const svg=art+shore(p,w,id)
    return {road,art:svg.replace(/(\d+\.\d\d)\d+/g,'$1')}
  }
})()
