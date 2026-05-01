/*
 * Market Intelligence Tracker — charts.js
 * Pure SVG charting library: lineChart, barChart, stackedArea
 * No external dependencies. All charts use viewBox for responsiveness.
 * Value labels on every data point. HTML tooltip on hover.
 */

window.MIT_CHARTS = (function () {

  const MONO = "'JetBrains Mono', monospace";
  const PAD  = { top: 28, right: 18, bottom: 52, left: 48 };
  const MONTHS = ['Jan-25','Feb-25','Mar-25','Apr-25','May-25','Jun-25','Jul-25','Aug-25','Sep-25','Oct-25','Nov-25','Dec-25','Jan-26','Feb-26','Mar-26'];

  const tooltip = document.getElementById('tooltip');

  function showTooltip(e, html) {
    tooltip.innerHTML = html;
    tooltip.style.display = 'block';
    positionTooltip(e);
  }

  function positionTooltip(e) {
    const x = e.clientX + 14;
    const y = e.clientY - 10;
    const tw = tooltip.offsetWidth;
    const th = tooltip.offsetHeight;
    tooltip.style.left = (x + tw > window.innerWidth ? x - tw - 28 : x) + 'px';
    tooltip.style.top  = (y + th > window.innerHeight ? y - th - 4 : y) + 'px';
  }

  function hideTooltip() {
    tooltip.style.display = 'none';
  }

  function niceRange(min, max, steps) {
    const range = max - min;
    const step  = Math.pow(10, Math.floor(Math.log10(range / steps)));
    const niceStep = step * Math.ceil((range / steps) / step);
    const niceMin  = Math.floor(min / niceStep) * niceStep;
    const niceMax  = Math.ceil(max / niceStep) * niceStep;
    return { min: niceMin, max: niceMax, step: niceStep };
  }

  function fmtVal(v, fmt) {
    if (fmt === '$K') return '$' + v + 'K';
    if (fmt === '%')  return v + '%';
    if (fmt === 'mo') return v + 'mo';
    if (fmt === 'K')  return v + 'K';
    return v;
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function buildSvg(W, H) {
    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      preserveAspectRatio: 'none',
      style: `width:100%;height:${H}px;display:block;overflow:visible`
    });
    return svg;
  }

  // ─── LINE CHART ──────────────────────────────────────────────────────────────
  function lineChart(container, opts) {
    const {
      series,    // [{label, data, color, dash}]
      months = MONTHS,
      fmt = '',
      height = 160
    } = opts;

    const W = 700, H = height;
    const p = PAD;
    const cW = W - p.left - p.right;
    const cH = H - p.top - p.bottom;

    const allVals = series.flatMap(s => s.data);
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const range = niceRange(minV * 0.97, maxV * 1.03, 5);

    const xScale = i => p.left + (i / (months.length - 1)) * cW;
    const yScale = v => p.top + cH - ((v - range.min) / (range.max - range.min)) * cH;

    const svg = buildSvg(W, H);

    // Grid lines
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const v = range.min + i * (range.max - range.min) / steps;
      const y = yScale(v);
      const line = svgEl('line', { x1: p.left, y1: y, x2: W - p.right, y2: y,
        stroke: '#EBEBED', 'stroke-width': 1 });
      svg.appendChild(line);
      const lbl = svgEl('text', { x: p.left - 4, y: y + 3, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 8, fill: '#A1A1AA' });
      lbl.textContent = fmtVal(Math.round(v * 10) / 10, fmt);
      svg.appendChild(lbl);
    }

    // X-axis labels — skip every other label when 12+ months to prevent overlap
    const xSkip = months.length >= 12 ? 2 : 1;
    months.forEach((m, i) => {
      if (i % xSkip !== 0 && i !== months.length - 1) return; // always show last label
      const x = xScale(i);
      const lbl = svgEl('text', { x, y: H - p.bottom + 14, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 7.5, fill: '#A1A1AA',
        transform: `rotate(-45, ${x}, ${H - p.bottom + 14})` });
      lbl.textContent = m;
      svg.appendChild(lbl);
    });

    // Area fills + lines
    series.forEach((s, si) => {
      const pts = s.data.map((v, i) => [xScale(i), yScale(v)]);
      const baseY = yScale(Math.max(range.min, 0));

      // Area fill
      const areaPath = [
        `M ${pts[0][0]} ${baseY}`,
        ...pts.map(([x, y]) => `L ${x} ${y}`),
        `L ${pts[pts.length - 1][0]} ${baseY}`,
        'Z'
      ].join(' ');
      const area = svgEl('path', { d: areaPath, fill: s.color,
        'fill-opacity': 0.08, stroke: 'none' });
      svg.appendChild(area);

      // Line
      const polyPts = pts.map(([x, y]) => `${x},${y}`).join(' ');
      const poly = svgEl('polyline', { points: polyPts, fill: 'none',
        stroke: s.color, 'stroke-width': 1.8,
        'stroke-dasharray': s.dash || 'none',
        'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      svg.appendChild(poly);

      // Data point dots + value labels
      pts.forEach(([x, y], i) => {
        const dot = svgEl('circle', { cx: x, cy: y, r: 2.5,
          fill: s.color, stroke: '#FDFDFD', 'stroke-width': 1 });
        svg.appendChild(dot);

        // Alternate label above/below for multi-series
        const above = series.length === 1 || si % 2 === 0;
        const ly = above ? y - 7 : y + 13;
        const lbl = svgEl('text', { x, y: ly, 'text-anchor': 'middle',
          'font-family': MONO, 'font-size': 7.5, fill: s.color, 'font-weight': 500 });
        lbl.textContent = fmtVal(s.data[i], fmt);
        svg.appendChild(lbl);
      });
    });

    // Hover interaction overlay
    const overlay = svgEl('rect', { x: p.left, y: p.top, width: cW, height: cH,
      fill: 'transparent', cursor: 'crosshair' });

    overlay.addEventListener('mousemove', function (e) {
      const rect = svg.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width) - p.left;
      const idx = Math.max(0, Math.min(months.length - 1, Math.round(mx / (cW / (months.length - 1)))));

      // Guide line
      const gx = xScale(idx);
      let guide = svg.querySelector('.hover-guide');
      if (!guide) {
        guide = svgEl('line', { class: 'hover-guide', 'stroke-dasharray': '3,3',
          stroke: '#52525B', 'stroke-width': 1, y1: p.top, y2: p.top + cH });
        svg.insertBefore(guide, overlay);
      }
      guide.setAttribute('x1', gx);
      guide.setAttribute('x2', gx);

      let html = `<div class="tooltip-month">${months[idx]}</div>`;
      series.forEach(s => {
        html += `<div class="tooltip-row">
          <span class="tooltip-label" style="color:${s.color}">${s.label}</span>
          <span class="tooltip-val">${fmtVal(s.data[idx], fmt)}</span>
        </div>`;
      });
      showTooltip(e, html);
    });

    overlay.addEventListener('mouseleave', function () {
      const guide = svg.querySelector('.hover-guide');
      if (guide) guide.remove();
      hideTooltip();
    });

    svg.appendChild(overlay);
    container.innerHTML = '';
    container.appendChild(svg);
  }

  // ─── BAR CHART ───────────────────────────────────────────────────────────────
  function barChart(container, opts) {
    const {
      series,    // [{label, data, color}]
      months = MONTHS,
      fmt = '',
      height = 160
    } = opts;

    const W = 700, H = height;
    const p = PAD;
    const cW = W - p.left - p.right;
    const cH = H - p.top - p.bottom;

    const allVals = series.flatMap(s => s.data);
    const minV = Math.min(0, ...allVals);
    const maxV = Math.max(0, ...allVals);
    const range = niceRange(minV * 1.1, maxV * 1.1, 5);

    const zeroY = p.top + cH - ((0 - range.min) / (range.max - range.min)) * cH;
    const xScale = i => p.left + (i / months.length) * cW;
    const yScale = v => p.top + cH - ((v - range.min) / (range.max - range.min)) * cH;

    const svg = buildSvg(W, H);

    // Grid lines
    for (let i = 0; i <= 5; i++) {
      const v = range.min + i * (range.max - range.min) / 5;
      const y = yScale(v);
      svg.appendChild(svgEl('line', { x1: p.left, y1: y, x2: W - p.right, y2: y,
        stroke: '#EBEBED', 'stroke-width': 1 }));
      const lbl = svgEl('text', { x: p.left - 4, y: y + 3, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 8, fill: '#A1A1AA' });
      lbl.textContent = fmtVal(Math.round(v * 10) / 10, fmt);
      svg.appendChild(lbl);
    }

    // Zero line
    svg.appendChild(svgEl('line', { x1: p.left, y1: zeroY, x2: W - p.right, y2: zeroY,
      stroke: '#18181B', 'stroke-width': 1 }));

    // X-axis labels — skip every other label when 12+ months to prevent overlap
    const xSkipB = months.length >= 12 ? 2 : 1;
    months.forEach((m, i) => {
      if (i % xSkipB !== 0 && i !== months.length - 1) return;
      const x = xScale(i) + (cW / months.length) / 2;
      const lbl = svgEl('text', { x, y: H - p.bottom + 14, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 7.5, fill: '#A1A1AA',
        transform: `rotate(-45, ${x}, ${H - p.bottom + 14})` });
      lbl.textContent = m;
      svg.appendChild(lbl);
    });

    // Bars
    const nSeries = series.length;
    const slotW = cW / months.length;
    const barW = Math.max(3, (slotW - 4) / nSeries - 1);

    series.forEach((s, si) => {
      s.data.forEach((v, i) => {
        const slotX = xScale(i);
        const bx = slotX + 2 + si * (barW + 1);
        const by = v >= 0 ? yScale(v) : zeroY;
        const bh = Math.abs(yScale(v) - zeroY);

        svg.appendChild(svgEl('rect', { x: bx, y: by, width: barW, height: Math.max(1, bh),
          fill: s.color, opacity: 0.85 }));

        // Value label
        const ly = v >= 0 ? by - 3 : by + bh + 10;
        const lbl = svgEl('text', { x: bx + barW / 2, y: ly, 'text-anchor': 'middle',
          'font-family': MONO, 'font-size': 7, fill: s.color, 'font-weight': 500 });
        lbl.textContent = fmtVal(v, fmt);
        svg.appendChild(lbl);
      });
    });

    // Hover overlay
    const overlay = svgEl('rect', { x: p.left, y: p.top, width: cW, height: cH,
      fill: 'transparent', cursor: 'crosshair' });

    overlay.addEventListener('mousemove', function (e) {
      const rect = svg.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width) - p.left;
      const idx = Math.max(0, Math.min(months.length - 1, Math.floor(mx / (cW / months.length))));
      let html = `<div class="tooltip-month">${months[idx]}</div>`;
      series.forEach(s => {
        html += `<div class="tooltip-row">
          <span class="tooltip-label" style="color:${s.color}">${s.label}</span>
          <span class="tooltip-val">${fmtVal(s.data[idx], fmt)}</span>
        </div>`;
      });
      showTooltip(e, html);
    });

    overlay.addEventListener('mouseleave', hideTooltip);
    svg.appendChild(overlay);
    container.innerHTML = '';
    container.appendChild(svg);
  }

  // ─── STACKED AREA CHART ──────────────────────────────────────────────────────
  function stackedArea(container, opts) {
    const {
      series,    // [{label, data, color}] — stacked bottom to top
      months = MONTHS,
      fmt = '',
      height = 160
    } = opts;

    const W = 700, H = height;
    const p = PAD;
    const cW = W - p.left - p.right;
    const cH = H - p.top - p.bottom;

    // Compute stacked totals
    const totals = months.map((_, i) => series.reduce((s, ser) => s + ser.data[i], 0));
    const maxV = Math.max(...totals);
    const range = niceRange(0, maxV * 1.1, 5);

    const xScale = i => p.left + (i / (months.length - 1)) * cW;
    const yScale = v => p.top + cH - (v / range.max) * cH;

    const svg = buildSvg(W, H);

    // Grid
    for (let i = 0; i <= 5; i++) {
      const v = range.max * i / 5;
      const y = yScale(v);
      svg.appendChild(svgEl('line', { x1: p.left, y1: y, x2: W - p.right, y2: y,
        stroke: '#EBEBED', 'stroke-width': 1 }));
      const lbl = svgEl('text', { x: p.left - 4, y: y + 3, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 8, fill: '#A1A1AA' });
      lbl.textContent = fmtVal(Math.round(v), fmt);
      svg.appendChild(lbl);
    }

    // X-axis labels — skip every other label when 12+ months to prevent overlap
    const xSkipS = months.length >= 12 ? 2 : 1;
    months.forEach((m, i) => {
      if (i % xSkipS !== 0 && i !== months.length - 1) return;
      const x = xScale(i);
      const lbl = svgEl('text', { x, y: H - p.bottom + 14, 'text-anchor': 'end',
        'font-family': MONO, 'font-size': 7.5, fill: '#A1A1AA',
        transform: `rotate(-45, ${x}, ${H - p.bottom + 14})` });
      lbl.textContent = m;
      svg.appendChild(lbl);
    });

    // Compute cumulative stacks
    const stacks = series.map(() => new Array(months.length).fill(0));
    for (let i = 0; i < months.length; i++) {
      let cum = 0;
      for (let s = 0; s < series.length; s++) {
        stacks[s][i] = cum;
        cum += series[s].data[i];
      }
    }

    // Draw areas from top series down
    for (let s = series.length - 1; s >= 0; s--) {
      const topPts  = months.map((_, i) => [xScale(i), yScale(stacks[s][i] + series[s].data[i])]);
      const basePts = months.map((_, i) => [xScale(i), yScale(stacks[s][i])]);

      const d = [
        `M ${basePts[0][0]} ${basePts[0][1]}`,
        ...topPts.map(([x, y]) => `L ${x} ${y}`),
        ...basePts.slice().reverse().map(([x, y]) => `L ${x} ${y}`),
        'Z'
      ].join(' ');

      svg.appendChild(svgEl('path', { d, fill: series[s].color, 'fill-opacity': 0.7,
        stroke: '#FDFDFD', 'stroke-width': 0.5 }));
    }

    // Top line + labels for total
    const totalPts = months.map((_, i) => [xScale(i), yScale(totals[i])]);
    const polyPts = totalPts.map(([x, y]) => `${x},${y}`).join(' ');
    svg.appendChild(svgEl('polyline', { points: polyPts, fill: 'none',
      stroke: '#18181B', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));

    totalPts.forEach(([x, y], i) => {
      const lbl = svgEl('text', { x, y: y - 7, 'text-anchor': 'middle',
        'font-family': MONO, 'font-size': 7.5, fill: '#18181B', 'font-weight': 600 });
      lbl.textContent = fmtVal(totals[i], fmt);
      svg.appendChild(lbl);
    });

    // Hover
    const overlay = svgEl('rect', { x: p.left, y: p.top, width: cW, height: cH,
      fill: 'transparent', cursor: 'crosshair' });

    overlay.addEventListener('mousemove', function (e) {
      const rect = svg.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width) - p.left;
      const idx = Math.max(0, Math.min(months.length - 1, Math.round(mx / (cW / (months.length - 1)))));
      let html = `<div class="tooltip-month">${months[idx]}</div>`;
      series.forEach(s => {
        html += `<div class="tooltip-row">
          <span class="tooltip-label" style="color:${s.color}">${s.label}</span>
          <span class="tooltip-val">${fmtVal(s.data[idx], fmt)}</span>
        </div>`;
      });
      html += `<div class="tooltip-row" style="border-top:1px solid #2A2A2E;margin-top:4px;padding-top:4px">
        <span class="tooltip-label">Total</span>
        <span class="tooltip-val">${fmtVal(totals[idx], fmt)}</span>
      </div>`;
      showTooltip(e, html);
    });

    overlay.addEventListener('mouseleave', hideTooltip);
    svg.appendChild(overlay);
    container.innerHTML = '';
    container.appendChild(svg);
  }

  return { lineChart, barChart, stackedArea };

})();
