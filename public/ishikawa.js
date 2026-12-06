'use strict';

let fishModelSequence = 0;

function fishDiagram(t, p, interactive = false) {
  const id = 'fish-model-' + (++fishModelSequence);
  const material = key => `url(#${id}-${key})`;
  const active = interactive && selectedFamily.tool === t.id ? selectedFamily.name : '';
  const effect = origin(p, t).result?.label || p.problem || 'Efeito ainda não descrito.';
  const draw = FAMILIES.map((name, i) => {
    const x = 116 + (i % 3) * 211;
    const upper = i < 3;
    return {name, x, y: upper ? 66 : 212, rootX: x + (upper ? 88 : 105), rootY: upper ? 133 : 145,
      upper, rows: t.rows.filter(row => row.family === name), selected: active === name};
  });

  function shaft(branch) {
    const dx = branch.x - branch.rootX, dy = branch.y - branch.rootY;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const metal = material(branch.selected ? 'lit' : branch.upper ? 'back' : 'steel');
    const rim = branch.selected ? '#96fff0' : '#a4c1cf';
    return `<g transform="translate(${branch.rootX} ${branch.rootY}) rotate(${angle})">
      <path d="M0 -6.9 Q${length*.4} -6.3 ${length} -3.5 Q${length+4} 0 ${length} 3.5 L0 7Z" fill="${metal}" stroke="#193848" stroke-width="1.2"/>
      <path d="M8 -4.8 L${length-8} -2.4" fill="none" stroke="${rim}" stroke-opacity=".82" stroke-width="1.15"/>
      <path d="M${length*.56} -5.7 l6 .2 v10.6 l-6 .4z" fill="${material('edge')}" stroke="#244253" stroke-width=".8"/>
      <ellipse cx="${length}" rx="4.1" ry="5" fill="${material('edge')}" stroke="#254459"/>
      <circle cx="${length}" r="2.1" fill="${branch.selected ? '#79fff0' : '#addce2'}"/>
    </g>`;
  }
  function pivot(x, y) {
    return `<g transform="translate(${x} ${y})">
      <ellipse rx="13" ry="11" fill="#152c3a" stroke="#557989" stroke-width="2"/>
      <ellipse cx="-1" cy="-1.4" rx="10.6" ry="8.6" fill="${material('edge')}"/>
      <ellipse cx="-1" cy="-1.8" rx="5.8" ry="4.3" fill="#294858" stroke="#b6d2db" stroke-width="1.3"/>
      <path d="M-4 -1.6 l5 -1.1" stroke="#071e31" stroke-width="1.5"/>
    </g>`;
  }
  const head = 'M677 113 C700 102 727 97 754 103 C781 109 809 121 830 139 Q819 146 797 146 Q798 151 817 151 C791 168 755 175 721 167 Q692 160 674 149 Q689 131 677 113Z';
  const gradients = `<linearGradient id="${id}-steel" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop stop-color="#e5f4f7"/><stop offset=".15" stop-color="#8caebf"/><stop offset=".32" stop-color="#f4fbfc"/>
      <stop offset=".50" stop-color="#aac4cf"/><stop offset=".58" stop-color="#587887"/><stop offset=".84" stop-color="#274652"/><stop offset="1" stop-color="#74909a"/>
    </linearGradient>
    <linearGradient id="${id}-back" x2="0" y2="1"><stop stop-color="#c9e3ed"/><stop offset=".27" stop-color="#78a3b5"/><stop offset=".46" stop-color="#a9c4cf"/><stop offset=".68" stop-color="#496a7c"/><stop offset="1" stop-color="#203b4d"/></linearGradient>
    <linearGradient id="${id}-lit" x2="0" y2="1"><stop stop-color="#e6fff9"/><stop offset=".24" stop-color="#a2f6e5"/><stop offset=".48" stop-color="#48cbb9"/><stop offset=".63" stop-color="#177d7a"/><stop offset="1" stop-color="#325961"/></linearGradient>
    <linearGradient id="${id}-edge" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="#f0f8fa"/><stop offset=".30" stop-color="#a9c8d0"/><stop offset=".50" stop-color="#527786"/><stop offset=".72" stop-color="#243e50"/><stop offset="1" stop-color="#93b4be"/></linearGradient>
    <linearGradient id="${id}-hull" x1=".22" y1="0" x2=".61" y2="1"><stop stop-color="#eefaff"/><stop offset=".19" stop-color="#afcbd8"/><stop offset=".42" stop-color="#7099af"/><stop offset=".50" stop-color="#c9e2e9"/><stop offset=".56" stop-color="#86acb8"/><stop offset=".78" stop-color="#466b80"/><stop offset="1" stop-color="#253e4c"/></linearGradient>
    <radialGradient id="${id}-eye" cx=".32" cy=".26" r=".85"><stop stop-color="white"/><stop offset=".25" stop-color="#90e9e6"/><stop offset=".53" stop-color="#3c9b9f"/><stop offset=".81" stop-color="#174955"/><stop offset="1" stop-color="#102939"/></radialGradient>
    <pattern id="${id}-grain" width="7" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path d="M0 1h5m0 2h2" stroke="#e6faff" opacity=".24" stroke-width=".45"/></pattern>
    <filter id="${id}-shadow" x="-18%" y="-28%" width="140%" height="175%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4"/></filter>`;
  const core = `<g id="${id}-assembly">
    ${draw.slice(0, 3).map(shaft).join('')}
    <path d="M72 136 Q45 116 19 97 Q22 122 41 139 Q25 155 18 180 Q47 170 75 147Z" fill="${material('hull')}" stroke="#244657" stroke-width="1.8"/>
    <path d="M23 102 Q44 129 68 139 M23 173 Q38 153 63 144" stroke="#c6dee5" stroke-width="1.5" fill="none"/>
    <path d="M49 136 Q288 125 569 124 L699 125 L699 154 Q378 155 63 147 Q44 145 49 136Z" fill="${material('steel')}" stroke="#254758" stroke-width="1.6"/>
    <path d="M70 136 Q366 124 688 127" fill="none" stroke="#e1f3f8" stroke-opacity=".87" stroke-width="1.7"/>
    ${draw.slice(0, 3).map(b => `<g transform="translate(${b.rootX-5} 0)"><path d="M-5 130 Q0 127 8 130 L12 150 Q5 153 -4 150Z" fill="${material('edge')}" stroke="#325364" stroke-width="1"/></g>`).join('')}
    ${draw.slice(3).map(shaft).join('')}
    ${draw.slice(3).map(b => pivot(b.rootX, b.rootY)).join('')}
    <g><path d="${head}" fill="${material('hull')}" stroke="#244658" stroke-width="2"/>
      <path d="${head}" fill="${material('grain')}"/>
      <path d="M685 114 Q730 90 778 113 M804 127 Q819 134 826 139" fill="none" stroke="#d9f2f6" stroke-width="1.8" opacity=".85"/>
      <path d="M711 110 Q733 133 709 158 M716 112 Q730 135 716 155" fill="none" stroke="#304d61" stroke-width="2.2"/>
      <path d="M708 111 Q727 131 706 156" fill="none" stroke="#d0e4e9" stroke-width="1.4"/>
      <path d="M771 148 Q796 145 821 141" fill="none" stroke="#29495b" stroke-width="1.6"/>
      <ellipse cx="772" cy="124" rx="11" ry="9" fill="${material('edge')}" stroke="#456070"/>
      <ellipse cx="772" cy="124" rx="7" ry="6.2" fill="${material('eye')}" stroke="#284555" stroke-width="1.4"/>
      <ellipse cx="769.8" cy="121.8" rx="1.9" ry="1.2" fill="#ecffff"/>
    </g></g>`;
  const hits = interactive ? draw.map(b =>
    `<path d="M${b.rootX} ${b.rootY} L${b.x} ${b.y}" fill="none" stroke="transparent" stroke-width="26" class="fish-hit" data-a="fishFamily" data-v="${attr(b.name)}"/>`
  ).join('') : '';
  const wide = `<svg aria-hidden="true" focusable="false" class="fish-wide" viewBox="0 60 860 158">
    <g class="fish-cast" transform="translate(3 10)" opacity=".37" filter="${material('shadow')}"><path d="M35 148 L804 143" stroke="#03131f" stroke-width="22"/>${draw.map(b=>`<path d="M${b.rootX} ${b.rootY}L${b.x} ${b.y}" stroke="#03131f" stroke-width="9"/>`).join('')}</g>
    <use href="#${id}-assembly"/>${hits}</svg>`;

  // The spine grows with the text on phones. Its ends and joints keep their proportions.
  const tall = `<div class="fish-tall" aria-hidden="true">
    <svg viewBox="0 0 56 37" focusable="false"><use href="#${id}-assembly" transform="matrix(0 .62 -.62 0 114 -9)"/></svg>
    <span class="fish-axis"></span>
    <svg viewBox="0 0 56 65" focusable="false"><use href="#${id}-assembly" transform="matrix(0 .4 -.56 0 105 -267)"/></svg>
  </div>`;
  const joint = {rootX:38, rootY:52, x:77, y:31, upper:true};
  const joints = [false, true].map(selected => `<g id="${id}-joint-${selected}">
    ${shaft({...joint, selected})}${pivot(joint.rootX, joint.rootY)}</g>`).join('');

  const families = draw.map((b, i) => {
    const count = b.rows.length;
    const nameId = `${id}-family-${i}`;
    const contents = `<span id="${nameId}">${esc(b.name)}</span><b>${count}</b>`;
    const label = `${b.name}, ${count} ${count === 1 ? 'hipótese' : 'hipóteses'}`;
    const action = interactive ? `data-a="fishFamily" data-v="${attr(b.name)}"` : '';
    const plate = interactive
      ? `<button type="button" class="fish-plate${b.selected ? ' is-selected' : ''}" ${action} aria-label="${attr(label)}" aria-pressed="${b.selected}">${contents}</button>`
      : `<span class="fish-plate">${contents}</span>`;
    const list = count ? `<ul class="fish-hypotheses" aria-labelledby="${nameId}">${b.rows.map(row=>`<li>${esc(row.label)}</li>`).join('')}</ul>` : '';
    return `<div class="fish-family ${b.upper ? 'fish-upper' : 'fish-lower'}" style="--fish-column:${i%3+2};--fish-row:${i+2}">
      <svg class="fish-joint" aria-hidden="true" focusable="false" viewBox="0 0 80 66" ${action}><use href="#${id}-joint-${b.selected}"/></svg>
      ${plate}${list}</div>`;
  }).join('');
  const other = t.rows.filter(row=>!FAMILIES.includes(row.family));
  const otherList = other.length ? `<div class="fish-other"><strong>Outras hipóteses</strong><ul class="fish-hypotheses">${other.map(row=>`<li>${row.family ? esc(row.family)+' · ' : ''}${esc(row.label)}</li>`).join('')}</ul></div>` : '';
  return `<figure class="fish-figure" aria-label="${attr('Diagrama de Ishikawa de '+t.title)}">
    <div class="fish-board"><div class="fish-projection">
      <svg class="fish-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${gradients}${core}${joints}</defs></svg>
      ${wide}${tall}${families}<span class="fish-out" aria-hidden="true">Efeito</span>
    </div>${otherList}</div>
    <figcaption><span>${ico('target', 15)}Efeito investigado</span><strong>${esc(effect)}</strong></figcaption>
  </figure>`;
}
