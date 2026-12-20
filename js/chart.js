// Draws the monthly bar chart as SVG.

function createSvg(tag, attributes, text = '') {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const name in attributes) {
    element.setAttribute(name, attributes[name]);
  }
  element.textContent = text;
  return element;
}

// Picks a readable axis step: 1, 2, 5, 10, 20, 50, 100...
function niceStep(max, tickCount) {
  const rough = Math.max(max / tickCount, 1);
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].find((n) => n * power >= rough) * power;
}

function drawChart(container, rows, text, language) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const left = 44;
  const right = 50;
  const bottom = 36;
  const plotWidth = width - left - right;
  const plotHeight = height - bottom;
  const max = rows[rows.length - 1].prospects;
  const toX = (value) => left + (value / max) * plotWidth;
  const compact = new Intl.NumberFormat(language, { notation: 'compact' });

  const svg = createSvg('svg', { width, height });

  // Vertical grid lines with labels
  const step = niceStep(max, Math.max(plotWidth / 60, 1));
  for (let value = 0; value <= max; value += step) {
    const x = toX(value);
    svg.append(
      createSvg('line', { class: 'grid', x1: x, x2: x, y1: 0, y2: plotHeight }),
      createSvg('line', { class: 'tick', x1: x, x2: x, y1: plotHeight, y2: plotHeight + 5 }),
      createSvg('text', { x, y: plotHeight + 20, 'text-anchor': 'middle' },
        `${compact.format(value)} ${text.people}`),
    );
  }

  const middle = plotHeight / 2;
  svg.append(createSvg('text', {
    x: 12, y: middle, 'text-anchor': 'middle', transform: `rotate(-90 12 ${middle})`,
  }, text.months));

  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.hidden = true;

  const rowHeight = plotHeight / rows.length;
  const gap = Math.min(5, rowHeight * 0.15);
  const labelEvery = Math.ceil(14 / rowHeight); // skip labels when bars are thin

  rows.forEach((row, index) => {
    const y = index * rowHeight + gap / 2;
    const barHeight = rowHeight - gap;
    const centerY = y + barHeight / 2;
    const description = `${text.month} #${row.month}\n`
      + `${text.prospects}: ${row.prospects}\n`
      + `${text.leads}: ${row.leads}\n`
      + `${text.customers}: ${row.customers}`;

    const group = createSvg('g', {
      class: 'month', tabindex: 0, role: 'img', 'aria-label': description,
    });

    // Biggest bar first, so the smaller ones are drawn on top of it
    ['prospects', 'leads', 'customers'].forEach((name, level) => {
      const inset = level * Math.min(2, barHeight * 0.08);
      group.append(createSvg('rect', {
        class: name,
        x: left,
        y: y + inset,
        width: toX(row[name]) - left,
        height: barHeight - inset * 2,
      }));
    });

    const showTooltip = () => {
      tooltip.textContent = description;
      tooltip.hidden = false;
      const x = left + (toX(row.prospects) - left) / 2;
      const top = centerY - tooltip.offsetHeight / 2;
      tooltip.style.left = `${Math.min(x, width - tooltip.offsetWidth)}px`;
      tooltip.style.top = `${Math.max(0, Math.min(top, height - tooltip.offsetHeight))}px`;
    };
    const hideTooltip = () => { tooltip.hidden = true; };

    group.addEventListener('mouseenter', showTooltip);
    group.addEventListener('mouseleave', hideTooltip);
    group.addEventListener('focus', showTooltip);
    group.addEventListener('blur', hideTooltip);
    svg.append(group);

    if (index % labelEvery === 0) {
      svg.append(
        createSvg('line', { class: 'tick', x1: left - 5, x2: left, y1: centerY, y2: centerY }),
        createSvg('text', { x: left - 8, y: centerY + 4, 'text-anchor': 'end' }, row.month),
        createSvg('text', { x: toX(row.prospects) + 6, y: centerY + 4 }, compact.format(row.prospects)),
      );
    }
  });

  container.replaceChildren(svg, tooltip);
}
