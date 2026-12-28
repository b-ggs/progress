window.renderNeon = (root, data, range, unit) => {
  const dateText = date => date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const x = index => 100 * datePosition(data[index].date);

  function series(key, top) {
    const indices = data.map((_,i)=>i).filter(i=>data[i][key]!==null);
    const values = indices.map(i=>data[i][key]);
    const [min, max] = valueRange(key);
    const spread = max - min || 1;
    const height = value => top + (1 - (value - min) / spread) * (historyRows ? 20 : 27);
    const y = index => height(values[index]);
    const goalX = 100 * datePosition(goal.date), goalY = height(goal[key]);
    const path = indices.map((index, j) => {
      if (!j) return `M -10 ${y(0)} H ${x(index)}`;
      const middle = (x(index)+x(indices[j-1]))/2;
      return `C ${middle} ${y(j-1)} ${middle} ${y(j)} ${x(index)} ${y(j)}`;
    }).join(' ') + (goalPending ? '' : ' H 110');
    return `<div class="nv-series nv-${key}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="nv-${key}" x1="0" x2="0" y1="0" y2="1">
            <stop stop-color="currentColor" stop-opacity=".19"/>
            <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="pulse-${key}" class="nv-pulse" gradientUnits="userSpaceOnUse" x1="-24" x2="0">
            <stop stop-color="currentColor" stop-opacity="0"/>
            <stop offset=".8" stop-color="currentColor"/>
            <stop offset=".96" stop-color="white"/>
            <stop offset="1" stop-color="white" stop-opacity="0"/>
          </linearGradient>
          <path id="trace-${key}" d="${path}" fill="none" vector-effect="non-scaling-stroke"/>
        </defs>
        <path d="${path} V ${top + 40} H -10 Z" fill="url(#nv-${key})"/>
        <use class="nv-trace" href="#trace-${key}"/>
        ${[1,2,3,4].map(() => `<use class="nv-echo" href="#trace-${key}" stroke="currentColor"/>`).join('')}
        <use class="nv-glow" href="#trace-${key}" stroke="url(#pulse-${key})" stroke-width="12"/>
        <use href="#trace-${key}" stroke="url(#pulse-${key})" stroke-width="3"/>
        ${goalPending ? `<path d="M ${x(indices.at(-1))} ${y(values.length - 1)} L ${goalX} ${goalY}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` : ''}
      </svg>
      ${goalPending ? `<button type="button" class="nv-goal" data-index="${data.length}" aria-label="View goal" style="left:${goalX}%;top:${goalY}%"></button>` : ''}
      ${indices.map((index, j) => `<button type="button" data-index="${index}" aria-label="View ${dateText(data[index].date)} progress" style="left:${x(index)}%;top:${y(j)}%"></button>`).join('')}
    </div>`;
  }

  function readout(key, label, suffix) {
    const value = reading(key);
    return `<div class="nv-reading nv-${key}">
      <div class="nv-label">${label} <span>${change(key)}${key === 'fat'?'%':' '+unit}</span></div>
      <div class="nv-digits">${value}<span>${value === '—' ? '' : suffix}</span></div>
      ${records(key)}
    </div>`;
  }

  root.innerHTML = `<section class="nv ${data.length>30?"dense":""}">
    ${chartHeader()}
    <div class="nv-field">
      <div class="nv-grid">${Array.from({length:13}, () => '<i></i>').join('')}</div>
      ${series('weight', historyRows ? 27 : 14)}
      ${series('fat', historyRows ? 53 : 60)}
      ${readout('weight','Weight',unit)}
      ${readout('fat','Body fat','%')}
      <div class="${historyRows?"timeline":"nv-axis"}">${historyRows?timeTicks().map(tick=>`<span style="left:${100*tick.position}%">${tick.label}</span>`).join(""):data.map((row,i) => `<span style="left:${x(i)}%">${dateText(row.date)}</span>`).join('')}</div>
    </div>
  </section>`;

  const field = root.querySelector('.nv-field');
  const grid = field.querySelector('.nv-grid');
  const tracks = Array.from(field.querySelectorAll('.nv-series'), series => ({
    pulse: series.querySelector('.nv-pulse'),
    glow: series.querySelector('.nv-glow'),
    echoes: series.querySelectorAll('.nv-echo')
  }));
  function intensity(x, pulse) {
    const distance = (x - pulse + 2) / 6;
    return `${6 + 51 * Math.exp(-distance * distance)}%`;
  }
  animateTheme(field, (time, progress) => {
    const positions = tracks.map(({pulse, glow, echoes}, k) => {
      const x = (time * 23 + 51 + 60 * k) % 124 - 4;
      pulse.setAttribute('gradientTransform', `translate(${x} 0)`);
      glow.style.opacity = .42 + .46 * progress;
      echoes.forEach((echo, i) => {
        const wave = Math.cos(time * 2.2 - i * .89 + k);
        echo.setAttribute('y', (i + 1) * (1.55 + .45 * wave));
        echo.setAttribute('opacity', (.33 + .21 * wave) / (1 + .65 * i));
      });
      return x;
    });
    grid.style.setProperty('--weight-x', `${positions[0] - 4}%`);
    grid.style.setProperty('--fat-x', `${positions[1] - 4}%`);
    grid.style.setProperty('--beam', `${9 + 14 * progress}%`);
    for (let i = 0; i < grid.children.length; i++) {
      const x = i * 100 / (grid.children.length - 1);
      grid.children[i].style.setProperty('--weight-light', intensity(x, positions[0]));
      grid.children[i].style.setProperty('--fat-light', intensity(x, positions[1]));
    }
  });
};
