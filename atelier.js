window.atelierView=(view,root,data,range,unit)=>{
  const pond=view==='koi', mobile=innerWidth<700
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
  const measures=['weight','fat']
  const metrics=measures.map((key,i)=>`<section><strong>${reading(key)}<sup>${i?'%':unit}</sup></strong>
      <span>${i?'Body fat':'Weight'}　${change(key)}${i?'%':' '+unit}</span>${records(key)}</section>`).join('')
  root.innerHTML=`<div class="at">
    ${chartHeader()}
    <article>${metrics}</article>
    <footer>${timeTicks().map(t=>`<span>${t.label}</span>`).join('')}</footer>
    </div>`
  const plot=root.querySelector('article'),w=plot.clientWidth,h=plot.clientHeight
  const padding=w*.055
  function fish(x,y,angle,scale,accent){
    const body="M-92 0Q-86-29-39-29C8-30 19-7 52 7Q70 15 89 10L92 21Q68 25 40 21C2 17-29 40-69 24Q-92 14-92 0"
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <g fill="none" stroke="var(--sky)" opacity=".35">${repeat(7,i=>`<ellipse cx="-38" cy="-2" rx="${65+i*14}" ry="${38+i*8}" stroke-dasharray="96 8 48 14"/>`)}</g>
      <g transform="rotate(${angle})" fill="#fff2db" stroke="#221d32" stroke-width="1.6">
        <path d="M80 14Q121-24 155-21Q119 1 112 15Q131 31 160 26Q124 54 79 20Z"/>
        <path d="M-43-19Q-27-69 4-60Q2-36-21-13M-40 21Q-20 60 6 54Q2 38-16 16M20 4Q42-17 60-10L50 10M21 15Q38 45 60 42L47 15"/>
        <g stroke-width=".75" opacity=".55">${repeat(6,i=>`<path d="M-39 -18Q-22 ${-47+i*2} ${-21+i*4} ${-49-i*2}M-34 22Q-18 39 ${-15+i*4} ${47+i}M90 16Q114 ${-18+i*4} ${142-i*5} ${-18+i*4}M91 18Q119 ${46-i*3} ${140-i*4} ${33-i}"/>`)}</g>
        <path d="${body}"/>
        <g fill="${accent}" stroke="none">
          <path d="M-81-2Q-78-20-61-18Q-49-21-50-7Q-44-2-53 8Q-60 22-74 11Z"/>
          <path d="M-41-26Q-13-33 1-17L-4-7Q6 8-10 5Q-21 19-33 8L-26-2Q-46-9-41-26M17 16Q15-2 29 1Q41 2 38 18Z"/>
          <path d="M58 11Q65 17 77 13L74 21H58Z"/>
        </g>
        <path fill="#3e2c45" d="M-46 21Q-45 3-29 16L-21 24Q-36 26-46 21M3-16L17-5Q10 7 5-2ZM45 10L53 12L54 20L43 19Z"/>
        <g fill="none" opacity=".36" stroke-width=".85">${repeat(12,i=>`<path transform="translate(${i*7-40} ${i*.8})" d="M0-9q9 5 0 10q9 5 0 10"/>`)}</g>
        <path d="M-28-3Q7-3 25 10Q-5 3-31 4Z"/>
        <circle cx="-74" cy="-15" r="3"/><circle cx="-74" cy="15" r="3"/>
        <path d="M-92 0Q-89-15-99-12M-92 0Q-90 12-97 13" fill="none"/>
      </g></g>`
  }
  function burst(x,y,angle,color){
    const rx=Math.min(w*(mobile?.45:.31),h*.58),ry=h*.19
    const points=repeat(38,i=>{
      const a=i*Math.PI/19,r=i%2?.78:1.04+.12*Math.cos(i*27)
      return `${rx*r*Math.cos(a)},${ry*r*Math.sin(a)} `
    })
    return `<g transform="translate(${x} ${y}) rotate(${angle})"><polygon points="${points}" transform="translate(5 8)" fill="var(--ink)"/><polygon points="${points}" fill="${color}" stroke="var(--ink)" stroke-width="3"/></g>`
  }
  const size=Math.min(w*(mobile?.00114:.00145),h*.00186)
  const art=pond?
    fish(.76*w,.15*h,-14,size,'#f37a91')+fish(.22*w,.85*h,159,size*.92,'#eba046')+
    repeat(28,i=>{
      const x=(i*373.34)%w,y=(i*99.12)%h
      if((x<w*.6 && y<h*.31)||(x>w*.4 && y>h*.68)) return ""
      return `<path d="M0 0Q7-16 14-5Q12 3 0 0" fill="var(--pink)" opacity=".72" transform="translate(${x} ${y}) rotate(${i*37})"/>`
    }):
    burst(w*(mobile?.52:.64),h*.19,-6,'var(--yellow)')+burst(w*(mobile?.47:.34),h*.81,5,'var(--sky)')
  let paths='',nodes=''
  measures.forEach((key,k)=>{
    const [min,max]=valueRange(key)
    const color=pond?(k?'var(--teal)':'var(--pink)'):(k?'#145d79':'#b12b5c')
    const place=row=>[padding+datePosition(row.date)*(w-2*padding),h*(.315+.17*k+.19*(max-row[key])/(max-min||1))]
    const points=[], target=place(goal)
    data.forEach((row,i)=>{
      if(row[key]===null)return
      const [x,y]=place(row)
      points.push([x,y])
      nodes+=`<g data-index="${i}" transform="translate(${x} ${y})" stroke="${color}"><circle r="6" fill="transparent" stroke="none"/><circle r="${i===data.length-1?6:mobile?2:3.3}" stroke-width="2" fill="${pond?'#16293e':'#fff5d9'}"/></g>`
    })
    const line=curve(points,!pond)
    paths+=goalMark(`M${points.at(-1)}L${target}`,target,color)
    paths+=`<path d="${line}" stroke="${pond?'#192939':'#fff7df'}" stroke-width="${pond?4:9}"/><path d="${line}" stroke="${color}" stroke-width="${pond?2:4}"/>`
  })
  plot.insertAdjacentHTML('afterbegin',`<svg width="${w}" height="${h}" fill="none">${art}${paths}${nodes}</svg>`)
}
