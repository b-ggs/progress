let pulseDistance = 0, lastPulseTime;
window.renderNeon = (root, data, range, unit) => {
  if (!root.querySelector('.nv')) lastPulseTime = undefined;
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
          <linearGradient id="crawl-${key}" class="nv-crawl" href="#pulse-${key}"/>
          <path id="trace-${key}" d="${path}" fill="none" vector-effect="non-scaling-stroke"/>
        </defs>
        <path d="${path} V ${top + 40} H -10 Z" fill="url(#nv-${key})"/>
        <use class="nv-trace" href="#trace-${key}"/>
        ${[1,2,3,4].map(() => `<use class="nv-echo" href="#trace-${key}" stroke="currentColor"/>`).join('')}
        <use class="nv-glow" href="#trace-${key}" stroke="url(#pulse-${key})" stroke-width="12"/>
        <use href="#trace-${key}" stroke="url(#pulse-${key})" stroke-width="3"/>
        <use class="nv-remnant" href="#trace-${key}" stroke="url(#crawl-${key})" stroke-width="6" opacity="0"/>
        ${goalPending ? `<path d="M ${x(indices.at(-1))} ${y(values.length - 1)} L ${goalX} ${goalY}" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` : ''}
      </svg>
      ${goalPending ? `<button type="button" class="nv-goal" data-index="${data.length}" aria-label="View goal" style="left:${goalX}%;top:${goalY}%"></button>` : ''}
      ${indices.map((index, j) => `<button type="button" data-index="${index}" aria-label="View ${dateText(data[index].date)} progress" style="left:${x(index)}%;top:${y(j)}%"></button>`).join('')}
    </div>`;
  }

  function readout(key, suffix) {
    const value = reading(key);
    return `<div class="nv-reading nv-${key}">
      <div class="nv-label">${readingLabel(key)} <span>${change(key)}${key === 'fat'?'%':' '+unit}</span></div>
      <div class="nv-digits">${value}<small>${value === '—' ? '' : suffix}</small></div>
      ${records(key)}
    </div>`;
  }

  root.innerHTML = `<section class="nv ${data.length>30?"dense":""}">
    ${chartHeader()}
    <div class="nv-field">
      <div class="nv-grid">${Array.from({length:13}, () => '<i></i>').join('')}</div>
      ${series('weight', historyRows ? 27 : 14)}
      ${series('fat', historyRows ? 53 : 60)}
      ${readout('weight',unit)}
      ${readout('fat','%')}
      <div class="${historyRows?"timeline":"nv-axis"}">${historyRows?timeTicks().map(tick=>`<span style="left:${100*tick.position}%">${tick.label}</span>`).join(""):data.map((row,i) => `<span style="left:${x(i)}%">${dateText(row.date)}</span>`).join('')}</div>
    </div>
  </section>`;

  const field = root.querySelector('.nv-field');
  const grid = field.querySelector('.nv-grid');
  const tracks = Array.from(field.querySelectorAll('.nv-series'), series => ({
    line: series,
    crawl: series.querySelector('.nv-crawl'),
    pulse: series.querySelector('.nv-pulse'),
    glow: series.querySelector('.nv-glow'),
    echoes: series.querySelectorAll('.nv-echo')
  }));
  function intensity(x, pulse) {
    const distance = (x - pulse + 2) / 6;
    return `${6 + 51 * Math.exp(-distance * distance)}%`;
  }
  animateTheme(field, (time, progress, changed) => {
    const severity = sceneTools.severity(progress);
    // Integrate speed so the pulse stays in place when scrubbing between readings.
    const speed = (12 + 24 * progress) * (1 - .6 * severity);
    pulseDistance = reducedMotion.matches ? 0 : (pulseDistance + (time - (lastPulseTime ?? time)) * speed) % 124;
    lastPulseTime = time;
    const fade = (start, end) => sceneTools.clamp((severity - start) / (end - start));
    const power = (.44 + .56 * progress) * (1 - fade(0, .82));
    if (changed) {
      field.style.setProperty('--acid', sceneTools.mix(progress, 'd3d7c6', 'd2ff38'));
      field.style.setProperty('--cherry', sceneTools.mix(progress, 'dfc1cb', 'ff5481'));
      field.style.setProperty('--power', power);
      field.style.setProperty('--remnant', .36 * severity);
      grid.style.opacity = (.48 + .52 * progress) * (1 - fade(.12, .92));
      Array.from(grid.children).forEach((beam, i) => {
        beam.style.opacity = 1 - fade(.01, .2 + Math.floor(i / 3) * .15);
      });
    }
    const positions = tracks.map(({line, crawl, pulse, glow, echoes}, k) => {
      const x = (pulseDistance + 51 + 60 * k) % 124 - 4;
      pulse.setAttribute('gradientTransform', `translate(${x} 0)`);
      if (severity) {
        const slowX = (time * 5 + 51 + 60 * k) % 124 - 4;
        crawl.setAttribute('gradientTransform', `translate(${slowX} 0)`);
      }
      const dip = Math.max(0, -Math.cos(time * .83 + k * 1.5)) ** 2;
      const voltage = 1 - .29 * dip * fade(0, .25) * (1 - .65 * severity);
      line.style.setProperty('--voltage', voltage);
      glow.style.opacity = (.42 + .46 * progress) * power * voltage;
      echoes.forEach((echo, i) => {
        const wave = Math.cos(time * 2.2 - i * .89 + k);
        echo.setAttribute('y', (i + 1) * (1.55 + .45 * wave));
        echo.setAttribute('opacity', (1 - fade(0, .69 - .12 * i)) * power * voltage * (.33 + .21 * wave) / (1 + .65 * i));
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
