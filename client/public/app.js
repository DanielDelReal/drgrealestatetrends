/*
 * Market Intelligence Tracker — app.js
 * Main application logic: tab switching, rendering all 6 tabs.
 * Design: Bloomberg Terminal meets Broadsheet Newspaper
 * Colors: Terracotta #B8542E (Stanislaus), Slate Blue #3A5A7C (San Joaquin)
 */

(function () {
  'use strict';

  const D = window.MIT_DATA;
  const C = window.MIT_CHARTS;
  const app = document.getElementById('app');
  const STAN_COLOR = '#B8542E';
  const SJ_COLOR   = '#3A5A7C';
  const GREEN      = '#15803D';
  const RED        = '#B91C1C';

  // ─── TAB SWITCHING ──────────────────────────────────────────────────────────
  let activeTab = parseInt(localStorage.getItem('mit_tab') || '0');

  function setTab(idx) {
    activeTab = idx;
    localStorage.setItem('mit_tab', idx);
    document.querySelectorAll('.tab-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
    });
    renderTab(idx);
  }

  document.querySelectorAll('.tab-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => setTab(i));
  });

  // ─── HELPERS ────────────────────────────────────────────────────────────────
  function last(arr) { return arr[arr.length - 1]; }
  function prev(arr) { return arr[arr.length - 2]; }

  function delta(arr, fmt) {
    const l = last(arr), p = prev(arr);
    const pct = ((l - p) / Math.abs(p) * 100).toFixed(1);
    const dir = l > p ? 'up' : l < p ? 'down' : 'flat';
    const sym = l > p ? '▲' : l < p ? '▼' : '—';
    let val;
    if (fmt === '$K') val = `${sym} ${Math.abs(pct)}%`;
    else if (fmt === '%') val = `${sym} ${Math.abs((l - p).toFixed(2))}pp`;
    else val = `${sym} ${Math.abs(pct)}%`;
    return { dir, val };
  }

  function fmtNum(v, fmt) {
    if (fmt === '$K') return '$' + v.toLocaleString() + 'K';
    if (fmt === '%')  return v + '%';
    if (fmt === 'mo') return v + ' mo';
    if (fmt === 'K')  return v.toLocaleString();
    if (fmt === 'days') return v + ' d';
    return v.toLocaleString();
  }

  function kpiCard(label, value, fmt, arr, colorClass, countyLabel) {
    const d = delta(arr, fmt);
    return `
      <div class="kpi-card ${colorClass}">
        ${countyLabel ? `<div class="kpi-county">${countyLabel}</div>` : ''}
        <div class="kpi-label">${label}</div>
        <div class="kpi-value">${fmtNum(value, fmt)}</div>
        <span class="kpi-delta ${d.dir}">${d.val} MoM</span>
      </div>`;
  }

  function sectionHeader(num, title, meta) {
    return `<div class="section-header">
      <span class="section-num">${num}</span>
      <span class="section-title">${title}</span>
      ${meta ? `<span class="section-meta">${meta}</span>` : ''}
    </div>`;
  }

  function countyHeader(name, cls) {
    return `<div class="county-header">
      <span class="county-badge ${cls}">${name}</span>
      <div class="county-rule"></div>
    </div>`;
  }

  function heatBar(val, max, isSJ) {
    const pct = Math.min(100, Math.max(0, (val / max) * 100));
    return `<div class="heat-bar ${isSJ ? 'heat-bar-sj' : ''}" style="width:${pct}%"></div>
            <span class="cell-val">${val}</span>`;
  }

  // ─── TAB 1: LOCAL MARKET HEALTH ─────────────────────────────────────────────
  function renderTab0() {
    const s = D.market.stanislaus;
    const j = D.market.sanJoaquin;
    const m = D.months;

    let html = sectionHeader('01', 'Local Market Health', 'Jan 2025 – Mar 2026 · Stanislaus &amp; San Joaquin Counties');

    // KPI Strip
    html += `<div class="kpi-strip">
      ${kpiCard('Active Inventory', last(s.activeInv), 'K', s.activeInv, 'stan', 'Stanislaus')}
      ${kpiCard('Active Inventory', last(j.activeInv), 'K', j.activeInv, 'sj', 'San Joaquin')}
      ${kpiCard('Closed Sales', last(s.closedSales), 'K', s.closedSales, 'stan', 'Stanislaus')}
      ${kpiCard('Closed Sales', last(j.closedSales), 'K', j.closedSales, 'sj', 'San Joaquin')}
      ${kpiCard('Median Price', last(s.medianPrice), '$K', s.medianPrice, 'stan', 'Stanislaus')}
      ${kpiCard('Median Price', last(j.medianPrice), '$K', j.medianPrice, 'sj', 'San Joaquin')}
    </div>`;

    // Chart Grid 2x3
    html += `<div class="chart-grid" id="cg-tab0">
      <div class="chart-panel">
        <div class="chart-panel-title">Median Sold Price ($K)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-medprice"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Active Inventory (For Sale)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin (÷2)</span>
        </div>
        <div class="chart-wrap" id="ch-inv"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Closed Sales (Units Sold)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-closed"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Months of Supply</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-supply"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Pending Sales (Under Contract)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-pending"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Avg Days on Market (CDOM)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-dom"></div>
      </div>
    </div>`;

    // Data Table
    html += `<div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Month</th>
            <th>Stan Inv</th><th>SJ Inv</th>
            <th>Stan Closed</th><th>SJ Closed</th>
            <th>Stan Pended</th><th>SJ Pended</th>
            <th>Stan Mo Supply</th><th>SJ Mo Supply</th>
            <th>Stan Med $K</th><th>SJ Med $K</th>
            <th>Stan DOM</th><th>SJ DOM</th>
            <th>Stan SP/LP%</th><th>SJ SP/LP%</th>
          </tr>
        </thead>
        <tbody>`;

    const maxInvS = Math.max(...s.activeInv), maxInvJ = Math.max(...j.activeInv);
    const maxClS  = Math.max(...s.closedSales), maxClJ = Math.max(...j.closedSales);
    const maxPeS  = Math.max(...s.pendingSales), maxPeJ = Math.max(...j.pendingSales);
    const maxMpS  = Math.max(...s.medianPrice), maxMpJ = Math.max(...j.medianPrice);

    m.forEach((mo, i) => {
      const isCurr = i === m.length - 1;
      html += `<tr${isCurr ? ' style="font-weight:700;background:#F5F0E8"' : ''}>
        <td>${mo}</td>
        <td class="stan-cell"><div style="position:relative">${heatBar(s.activeInv[i], maxInvS, false)}</div></td>
        <td class="sj-cell"><div style="position:relative">${heatBar(j.activeInv[i], maxInvJ, true)}</div></td>
        <td class="stan-cell"><div style="position:relative">${heatBar(s.closedSales[i], maxClS, false)}</div></td>
        <td class="sj-cell"><div style="position:relative">${heatBar(j.closedSales[i], maxClJ, true)}</div></td>
        <td class="stan-cell"><div style="position:relative">${heatBar(s.pendingSales[i], maxPeS, false)}</div></td>
        <td class="sj-cell"><div style="position:relative">${heatBar(j.pendingSales[i], maxPeJ, true)}</div></td>
        <td class="stan-cell">${s.monthsSupply[i]}</td>
        <td class="sj-cell">${j.monthsSupply[i]}</td>
        <td class="stan-cell"><div style="position:relative">${heatBar(s.medianPrice[i], maxMpS, false)}</div></td>
        <td class="sj-cell"><div style="position:relative">${heatBar(j.medianPrice[i], maxMpJ, true)}</div></td>
        <td class="stan-cell">${s.dom[i]}</td>
        <td class="sj-cell">${j.dom[i]}</td>
        <td class="stan-cell">${s.listSale[i]}%</td>
        <td class="sj-cell">${j.listSale[i]}%</td>
      </tr>`;
    });

    html += `</tbody></table></div>`;
    app.innerHTML = html;

    // Render charts
    C.lineChart(document.getElementById('ch-medprice'), {
      series: [
        { label: 'Stanislaus', data: s.medianPrice, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.medianPrice, color: SJ_COLOR }
      ], fmt: '$K', height: 165
    });

    C.lineChart(document.getElementById('ch-inv'), {
      series: [
        { label: 'Stanislaus', data: s.activeInv, color: STAN_COLOR },
        { label: 'San Joaquin (÷2)', data: j.activeInv.map(v => Math.round(v / 2)), color: SJ_COLOR }
      ], fmt: '', height: 165
    });

    C.barChart(document.getElementById('ch-closed'), {
      series: [
        { label: 'Stanislaus', data: s.closedSales, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.closedSales, color: SJ_COLOR }
      ], fmt: '', height: 165
    });

    C.lineChart(document.getElementById('ch-supply'), {
      series: [
        { label: 'Stanislaus', data: s.monthsSupply, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.monthsSupply, color: SJ_COLOR }
      ], fmt: 'mo', height: 165
    });

    C.barChart(document.getElementById('ch-pending'), {
      series: [
        { label: 'Stanislaus', data: s.pendingSales, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.pendingSales, color: SJ_COLOR }
      ], fmt: '', height: 165
    });

    C.lineChart(document.getElementById('ch-dom'), {
      series: [
        { label: 'Stanislaus', data: s.dom, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.dom, color: SJ_COLOR }
      ], fmt: 'days', height: 165
    });
  }

  // ─── TAB 2: DISTRESSED PIPELINE ─────────────────────────────────────────────
  function renderTab1() {
    const s = D.distressed.stanislaus;
    const j = D.distressed.sanJoaquin;
    const m = D.months;

    let html = sectionHeader('02', 'Distressed Pipeline', 'REO · NOD · NTS · Tax Liens · Jan 2025 – Mar 2026');

    html += `<div class="kpi-strip">
      ${kpiCard('REO (Bank-Owned)', last(s.reo), 'K', s.reo, 'stan', 'Stanislaus')}
      ${kpiCard('REO (Bank-Owned)', last(j.reo), 'K', j.reo, 'sj', 'San Joaquin')}
      ${kpiCard('NOD (Notices)', last(s.nod), 'K', s.nod, 'stan', 'Stanislaus')}
      ${kpiCard('NOD (Notices)', last(j.nod), 'K', j.nod, 'sj', 'San Joaquin')}
      ${kpiCard('NTS (Trustee Sale)', last(s.nts), 'K', s.nts, 'stan', 'Stanislaus')}
      ${kpiCard('NTS (Trustee Sale)', last(j.nts), 'K', j.nts, 'sj', 'San Joaquin')}
    </div>`;

    html += `<div class="chart-grid-2">
      <div class="chart-panel">
        <div class="chart-panel-title">REO Inventory (Bank-Owned Properties)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-reo"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Notice of Default (NOD) Filings</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
        </div>
        <div class="chart-wrap" id="ch-nod"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Stanislaus — Total Distressed Pipeline (Stacked)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>REO</span>
          <span class="legend-item"><span class="legend-dot" style="background:#D4845A"></span>NTS</span>
          <span class="legend-item"><span class="legend-dot" style="background:#E8B49A"></span>NOD</span>
          <span class="legend-item"><span class="legend-dot" style="background:#F5D9CC"></span>Tax Liens</span>
        </div>
        <div class="chart-wrap" id="ch-stan-stack"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">San Joaquin — Total Distressed Pipeline (Stacked)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>REO</span>
          <span class="legend-item"><span class="legend-dot" style="background:#5A7A9C"></span>NTS</span>
          <span class="legend-item"><span class="legend-dot" style="background:#8AAAC4"></span>NOD</span>
          <span class="legend-item"><span class="legend-dot" style="background:#C4D8E8"></span>Tax Liens</span>
        </div>
        <div class="chart-wrap" id="ch-sj-stack"></div>
      </div>
    </div>`;

    // Data Table
    html += `<div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Month</th>
            <th>Stan REO</th><th>SJ REO</th>
            <th>Stan NOD</th><th>SJ NOD</th>
            <th>Stan NTS</th><th>SJ NTS</th>
            <th>Stan Tax Liens</th><th>SJ Tax Liens</th>
            <th>Stan MoM Δ%</th><th>SJ MoM Δ%</th>
          </tr>
        </thead>
        <tbody>`;

    m.forEach((mo, i) => {
      const isCurr = i === m.length - 1;
      const sChg = s.momChange[i];
      const jChg = j.momChange[i];
      html += `<tr${isCurr ? ' style="font-weight:700;background:#F5F0E8"' : ''}>
        <td>${mo}</td>
        <td class="stan-cell">${s.reo[i]}</td>
        <td class="sj-cell">${j.reo[i]}</td>
        <td class="stan-cell">${s.nod[i]}</td>
        <td class="sj-cell">${j.nod[i]}</td>
        <td class="stan-cell">${s.nts[i]}</td>
        <td class="sj-cell">${j.nts[i]}</td>
        <td class="stan-cell">${s.taxLiens[i]}</td>
        <td class="sj-cell">${j.taxLiens[i]}</td>
        <td style="color:${sChg > 0 ? RED : GREEN};font-weight:600">${sChg > 0 ? '▲' : sChg < 0 ? '▼' : '—'} ${Math.abs(sChg)}%</td>
        <td style="color:${jChg > 0 ? RED : GREEN};font-weight:600">${jChg > 0 ? '▲' : jChg < 0 ? '▼' : '—'} ${Math.abs(jChg)}%</td>
      </tr>`;
    });

    html += `</tbody></table></div>`;
    app.innerHTML = html;

    C.lineChart(document.getElementById('ch-reo'), {
      series: [
        { label: 'Stanislaus', data: s.reo, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.reo, color: SJ_COLOR }
      ], height: 165
    });

    C.lineChart(document.getElementById('ch-nod'), {
      series: [
        { label: 'Stanislaus', data: s.nod, color: STAN_COLOR },
        { label: 'San Joaquin', data: j.nod, color: SJ_COLOR }
      ], height: 165
    });

    C.stackedArea(document.getElementById('ch-stan-stack'), {
      series: [
        { label: 'REO',       data: s.reo,      color: STAN_COLOR },
        { label: 'NTS',       data: s.nts,      color: '#D4845A' },
        { label: 'NOD',       data: s.nod,      color: '#E8B49A' },
        { label: 'Tax Liens', data: s.taxLiens, color: '#F5D9CC' }
      ], height: 165
    });

    C.stackedArea(document.getElementById('ch-sj-stack'), {
      series: [
        { label: 'REO',       data: j.reo,      color: SJ_COLOR },
        { label: 'NTS',       data: j.nts,      color: '#5A7A9C' },
        { label: 'NOD',       data: j.nod,      color: '#8AAAC4' },
        { label: 'Tax Liens', data: j.taxLiens, color: '#C4D8E8' }
      ], height: 165
    });
  }

  // ─── TAB 3: RATE & ECONOMIC ENVIRONMENT ─────────────────────────────────────
  function renderTab2() {
    const e = D.economic;
    const m = D.months;

    let html = sectionHeader('03', 'Rate &amp; Economic Environment', 'Mortgage Rates · Fed Policy · Jobs · CPI · Jan 2025 – Mar 2026');

    html += `<div class="kpi-strip">
      ${kpiCard('30-Yr Fixed', last(e.thirtyYr), '%', e.thirtyYr, 'stan', 'U.S. National')}
      ${kpiCard('15-Yr Fixed', last(e.fifteenYr), '%', e.fifteenYr, 'sj', 'U.S. National')}
      ${kpiCard('10-Yr Treasury', last(e.tenYrTreas), '%', e.tenYrTreas, 'neutral', 'U.S. National')}
      ${kpiCard('Fed Funds Rate', last(e.fedFunds), '%', e.fedFunds, 'neutral', 'U.S. National')}
      ${kpiCard('CPI YoY', last(e.cpi), '%', e.cpi, 'neutral', 'U.S. National')}
      ${kpiCard('U.S. Unemployment', last(e.unemployment), '%', e.unemployment, 'neutral', 'U.S. National')}
      ${kpiCard('CA Unemployment', last(e.caUnemployment), '%', e.caUnemployment, 'sj', 'California')}
    </div>`;

    html += `<div class="chart-grid-2">
      <div class="chart-panel">
        <div class="chart-panel-title">Mortgage Rates — 30-Yr vs 15-Yr Fixed</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>30-Year Fixed</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>15-Year Fixed</span>
        </div>
        <div class="chart-wrap" id="ch-rates"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Fed Funds Rate vs CPI YoY</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#374151"></span>Fed Funds Rate</span>
          <span class="legend-item"><span class="legend-dot" style="background:#B45309"></span>CPI YoY %</span>
          <span class="legend-item"><span class="legend-dot" style="background:#6B7280"></span>10-Yr Treasury</span>
        </div>
        <div class="chart-wrap" id="ch-fed-cpi"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Monthly Jobs Added (Nonfarm Payrolls, Thousands)</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#374151"></span>U.S. National</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>California</span>
        </div>
        <div class="chart-wrap" id="ch-jobs"></div>
      </div>
      <div class="chart-panel">
        <div class="chart-panel-title">Unemployment Rate — U.S. vs California</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#374151"></span>U.S. National</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>California</span>
        </div>
        <div class="chart-wrap" id="ch-unemp"></div>
      </div>
    </div>`;

    html += `<div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Month</th>
            <th>30-Yr %</th><th>15-Yr %</th><th>10-Yr Treas %</th>
            <th>Fed Funds %</th><th>CPI YoY %</th>
            <th>U.S. Jobs (K)</th><th>U.S. Unemp %</th>
            <th>CA Jobs (K)</th><th>CA Unemp %</th>
          </tr>
        </thead>
        <tbody>`;

    m.forEach((mo, i) => {
      const isCurr = i === m.length - 1;
      html += `<tr${isCurr ? ' style="font-weight:700;background:#F5F0E8"' : ''}>
        <td>${mo}</td>
        <td style="color:${STAN_COLOR};font-family:var(--font-mono)">${e.thirtyYr[i]}%</td>
        <td style="color:${SJ_COLOR};font-family:var(--font-mono)">${e.fifteenYr[i]}%</td>
        <td style="font-family:var(--font-mono)">${e.tenYrTreas[i]}%</td>
        <td style="font-family:var(--font-mono)">${e.fedFunds[i]}%</td>
        <td style="font-family:var(--font-mono)">${e.cpi[i]}%</td>
        <td style="font-family:var(--font-mono)">${e.jobs[i]}</td>
        <td style="font-family:var(--font-mono)">${e.unemployment[i]}%</td>
        <td style="color:${SJ_COLOR};font-family:var(--font-mono)">${e.caJobs[i]}</td>
        <td style="color:${SJ_COLOR};font-family:var(--font-mono)">${e.caUnemployment[i]}%</td>
      </tr>`;
    });

    html += `</tbody></table></div>`;
    app.innerHTML = html;

    C.lineChart(document.getElementById('ch-rates'), {
      series: [
        { label: '30-Year Fixed', data: e.thirtyYr, color: STAN_COLOR },
        { label: '15-Year Fixed', data: e.fifteenYr, color: SJ_COLOR }
      ], fmt: '%', height: 165
    });

    C.lineChart(document.getElementById('ch-fed-cpi'), {
      series: [
        { label: 'Fed Funds', data: e.fedFunds, color: '#374151' },
        { label: 'CPI YoY', data: e.cpi, color: '#B45309' },
        { label: '10-Yr Treasury', data: e.tenYrTreas, color: '#6B7280', dash: '4,2' }
      ], fmt: '%', height: 165
    });

    C.barChart(document.getElementById('ch-jobs'), {
      series: [
        { label: 'U.S. Jobs (K)', data: e.jobs, color: '#374151' },
        { label: 'CA Jobs (K)', data: e.caJobs, color: SJ_COLOR }
      ], fmt: 'K', height: 165
    });

    C.lineChart(document.getElementById('ch-unemp'), {
      series: [
        { label: 'U.S. Unemployment', data: e.unemployment, color: '#374151' },
        { label: 'CA Unemployment', data: e.caUnemployment, color: SJ_COLOR }
      ], fmt: '%', height: 165
    });
  }

  // ─── TAB 4: LOCAL GROWTH INTEL ───────────────────────────────────────────────
  function renderTab3() {
    const g = D.growthIntel;

    let html = sectionHeader('04', 'Local Growth Intel', 'Development Projects · Infrastructure · Economic Drivers');

    html += `<div class="growth-table-wrap">
      <table class="growth-table">
        <thead>
          <tr>
            <th>Month</th>
            <th>City</th>
            <th>Category</th>
            <th>Project Description</th>
            <th>Status</th>
            <th>Impact</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>`;

    g.forEach(item => {
      const statusClass = {
        'Active': 'pill-active',
        'Approved': 'pill-approved',
        'Proposed': 'pill-proposed',
        'Completed': 'pill-completed',
        'Planning': 'pill-planning'
      }[item.status] || 'pill-planning';

      const impactClass = {
        'High': 'impact-high',
        'Medium': 'impact-medium',
        'Low': 'impact-low'
      }[item.impact] || '';

      html += `<tr>
        <td class="bold-cell" style="white-space:nowrap">${item.month}</td>
        <td class="bold-cell">${item.city}</td>
        <td><span class="pill ${statusClass}" style="background:#F3F4F6;color:#374151">${item.category}</span></td>
        <td style="min-width:300px;max-width:480px;line-height:1.5">${item.desc}</td>
        <td><span class="pill ${statusClass}">${item.status}</span></td>
        <td class="${impactClass}">${item.impact}</td>
        <td style="font-size:0.68rem;color:#71717A">${item.source}</td>
      </tr>`;
    });

    html += `</tbody></table></div>`;
    app.innerHTML = html;
  }

  // ─── TAB 5: MACRO & GEO NEWS ─────────────────────────────────────────────────
  function renderTab4() {
    const n = D.macroNews;

    const tagClass = {
      'RATES': 'tag-rates', 'SUPPLY': 'tag-supply', 'GEO': 'tag-geo',
      'POLICY': 'tag-policy', 'ECONOMY': 'tag-economy', 'HOUSING': 'tag-housing',
      'LABOR': 'tag-labor', 'TARIFFS': 'tag-tariffs'
    };

    let html = sectionHeader('05', 'Macro &amp; Geo News', 'National &amp; Regional Economic Intelligence');

    html += `<div class="news-grid">`;

    n.forEach(item => {
      html += `<div class="news-card">
        <div class="news-card-top">
          <span class="news-tag ${tagClass[item.tag] || 'tag-economy'}">${item.tag}</span>
          <span class="news-month">${item.month}</span>
        </div>
        <div class="news-topic">${item.topic}</div>
        <div class="news-summary">${item.summary}</div>
        <div class="news-impact"><strong>Local Impact:</strong> ${item.impact}</div>
      </div>`;
    });

    html += `</div>`;
    app.innerHTML = html;
  }

  // ─── TAB 6: ECONOMIC REFERENCE GUIDE ─────────────────────────────────────────
  function renderTab5() {
    const r = D.referenceGuide;

    let html = sectionHeader('06', 'Economic Reference Guide', 'Key Indicators · How to Read the Market');

    html += `<div class="ref-grid">`;

    r.forEach(item => {
      html += `<div class="ref-card">
        <div class="ref-name">${item.name}</div>
        <div class="ref-what">${item.what}</div>
        <div class="ref-effect">Market Effect: ${item.effect}</div>
        <div class="ref-cols">
          <div class="ref-rising">
            <div class="ref-dir-label">▲ Rising</div>
            <div class="ref-dir-text">${item.rising}</div>
          </div>
          <div class="ref-falling">
            <div class="ref-dir-label">▼ Falling</div>
            <div class="ref-dir-text">${item.falling}</div>
          </div>
        </div>
      </div>`;
    });

    html += `</div>`;
    app.innerHTML = html;
  }

  // ─── TAB 7: RENT COMPS ─────────────────────────────────────────────────────
  function renderTab6() {
    const rc = D.rentComps;
    const BEDS = ['Studio', '1BR', '2BR', '3BR', '4BR+'];
    const TYPES = ['apartment', 'house'];
    const TYPE_LABELS = { apartment: 'Apartment / Condo', house: 'House / Duplex' };

    // Active filter state
    let activeCounty = 'stanislaus';
    let activeBtype  = 'apartment';
    let activeBed    = '2BR';

    const COUNTY_LABELS = { stanislaus: 'Stanislaus County', sanJoaquin: 'San Joaquin County' };
    const COUNTY_CITIES = { stanislaus: rc.stanislaus, sanJoaquin: rc.sanJoaquin };

    function fmtRent(v) {
      return v ? '$' + v.toLocaleString() : '—';
    }

    function fmtGap(apt, house) {
      if (!apt || !house) return '<span style="color:var(--ink-light)">—</span>';
      const diff = house - apt;
      const pct  = ((diff / apt) * 100).toFixed(0);
      const sign = diff >= 0 ? '+' : '';
      const col  = diff > 0 ? 'var(--sj)' : 'var(--stan)';
      return `<span style="color:${col};font-weight:700">${sign}$${Math.abs(diff).toLocaleString()}</span><br><span style="color:var(--ink-light);font-size:0.72rem">${sign}${pct}%</span>`;
    }

    function sampleBadge(n) {
      if (!n) return '';
      const cls = n >= 10 ? 'sample-hi' : n >= 5 ? 'sample-mid' : 'sample-lo';
      return `<span class="sample-badge ${cls}">${n} comps</span>`;
    }

    function confidencePill(n) {
      if (!n || n < 3) return `<span class="conf-pill conf-none">No Data</span>`;
      if (n >= 15) return `<span class="conf-pill conf-hi">High</span>`;
      if (n >= 7)  return `<span class="conf-pill conf-mid">Medium</span>`;
      return `<span class="conf-pill conf-lo">Low</span>`;
    }

    function rentBar(median, cityMax) {
      if (!median || !cityMax) return '';
      const pct = Math.min(100, (median / cityMax) * 100).toFixed(1);
      return `<div class="rent-bar-wrap"><div class="rent-bar-fill" style="width:${pct}%"></div></div>`;
    }

    function buildTable(cities, btype, bed) {
      const vals  = cities.map(c => c[btype][bed] ? c[btype][bed].median : 0);
      const maxVal = Math.max(...vals.filter(Boolean)) || 1;
      const showGap = true; // always show gap column

      let rows = '';
      cities.forEach(city => {
        const d     = city[btype] && city[btype][bed] ? city[btype][bed] : null;
        const dApt  = city.apartment && city.apartment[bed] ? city.apartment[bed] : null;
        const dHse  = city.house     && city.house[bed]     ? city.house[bed]     : null;
        if (!d) {
          rows += `<tr class="rc-row rc-row-null">
            <td class="rc-city">${city.name}</td>
            <td colspan="7" class="rc-no-data">— Insufficient data for this combination</td>
          </tr>`;
          return;
        }
        const spread = d.p25 && d.p75 ? `$${d.p25.toLocaleString()} – $${d.p75.toLocaleString()}` : '—';
        rows += `<tr class="rc-row">
          <td class="rc-city">${city.name}</td>
          <td class="rc-median">${fmtRent(d.median)}
            ${rentBar(d.median, maxVal)}
          </td>
          <td class="rc-mean">${fmtRent(d.mean)}</td>
          <td class="rc-spread">${spread}</td>
          <td class="rc-range">$${d.min.toLocaleString()} – $${d.max.toLocaleString()}</td>
          <td style="text-align:center">${fmtGap(dApt ? dApt.median : null, dHse ? dHse.median : null)}</td>
          <td class="rc-conf">${confidencePill(d.samples)}</td>
          <td class="rc-samples">${sampleBadge(d.samples)}<br><span class="rc-radius">${d.radius} mi</span></td>
        </tr>`;
      });

      return `<table class="rc-table">
        <thead>
          <tr>
            <th>City</th>
            <th>Median Rent</th>
            <th>Mean Rent</th>
            <th>25th–75th Pct</th>
            <th>Full Range</th>
            <th title="House median vs. Apartment median for same bed type">House vs. Apt Gap</th>
            <th>Confidence</th>
            <th>Comps / Radius</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>`;
    }

    function buildSummaryGrid(cities, btype) {
      let cards = '';
      cities.forEach(city => {
        let rows = '';
        BEDS.forEach(bed => {
          const d = city[btype] && city[btype][bed] ? city[btype][bed] : null;
          rows += `<tr>
            <td class="sg-bed">${bed}</td>
            <td class="sg-val">${d ? fmtRent(d.median) : '—'}</td>
            <td class="sg-n">${d ? d.samples : ''}</td>
          </tr>`;
        });
        cards += `<div class="sg-card">
          <div class="sg-city">${city.name}</div>
          <table class="sg-table">
            <thead><tr><th>Beds</th><th>Median</th><th>n</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`;
      });
      return `<div class="sg-grid">${cards}</div>`;
    }

    function buildCoStarSection(countyKey) {
      const cs = MIT_DATA.costar;
      const cData = cs[countyKey];
      const co = cData.county;
      const cities = cData.cities;
      const countyLabel = countyKey === 'stanislaus' ? 'Stanislaus County' : 'San Joaquin County';
      const fmtM = v => v != null ? '$' + (v/1000000).toFixed(1) + 'M' : '—';
      const fmtN = v => v != null ? Number(v).toLocaleString() : '—';
      const fmtP = v => v != null ? v.toFixed(1) + '%' : '—';
      const fmtR = v => v != null ? '$' + Number(v).toLocaleString() : '—';
      const fmtSF = v => v != null ? '$' + v.toFixed(2) + '/SF' : '—';
      const vacColor = v => v == null ? '' : v >= 15 ? 'color:#c0392b;font-weight:700' : v >= 8 ? 'color:#e67e22;font-weight:700' : v >= 4 ? 'color:#2980b9;font-weight:600' : 'color:#27ae60;font-weight:700';
      const absColor = v => v == null ? '' : v > 0 ? 'color:#27ae60;font-weight:700' : v < 0 ? 'color:#c0392b;font-weight:700' : 'color:#7f8c8d';
      const absArrow = v => v == null ? '—' : v > 0 ? '▲ +' + v : v < 0 ? '▼ ' + v : '→ 0';
      const kpis = [
        { label: 'Total Inventory', val: fmtN(co.inventory) + ' units' },
        { label: 'Vacancy Rate', val: fmtP(co.vacancyRate), sub: 'Prior: ' + fmtP(co.vacancyPrior), style: vacColor(co.vacancyRate) },
        { label: 'Vacant Units', val: fmtN(co.vacantUnits) },
        { label: 'Mkt Rent / Unit', val: fmtR(co.mktRent), sub: 'Prior: ' + fmtR(co.mktRentPrior) },
        { label: 'Asking Rent / SF', val: fmtSF(co.askingRentSF) },
        { label: '12-Mo Absorption', val: absArrow(co.absorption12mo), style: absColor(co.absorption12mo) },
        { label: 'Under Construction', val: fmtN(co.underConstruction) + ' units' },
        { label: 'Delivered 12 Mo', val: fmtN(co.delivered12mo) + ' units' },
        { label: 'Cap Rate', val: co.capRate != null ? co.capRate.toFixed(1) + '%' : '—' },
        { label: 'Sale Price / Unit', val: fmtR(co.salePriceUnit) },
        { label: 'Concession Rate', val: co.concessionRate != null ? co.concessionRate.toFixed(1) + '%' : '—' },
        { label: 'Sales Volume', val: fmtM(co.salesVolume), sub: co.transactions != null ? co.transactions + ' transactions' : '' }
      ];
      const kpiHtml = kpis.map(k => `<div class="cs-kpi-card"><div class="cs-kpi-label">${k.label}</div><div class="cs-kpi-val" style="${k.style||''}">${k.val}</div>${k.sub ? `<div class="cs-kpi-sub">${k.sub}</div>` : ''}</div>`).join('');
      const brHtml = `<div class="cs-br-row">${[['Studio',co.studio],['1BR',co.br1],['2BR',co.br2],['3BR',co.br3]].map(([l,v]) => `<div class="cs-br-cell"><span class="cs-br-label">${l}</span><span class="cs-br-val">${fmtR(v)}</span></div>`).join('')}</div>`;
      const rows = cities.map(c => {
        const rentChg = c.mktRentPrior ? ((c.mktRent - c.mktRentPrior) / c.mktRentPrior * 100) : null;
        const rentChgHtml = rentChg != null ? ` <span style="font-size:0.75em;${rentChg >= 0 ? 'color:#27ae60' : 'color:#c0392b'}">${rentChg >= 0 ? '+' : ''}${rentChg.toFixed(1)}%</span>` : '';
        return `<tr>
          <td><strong>${c.city}</strong></td>
          <td>${fmtN(c.inventory)}</td>
          <td style="${vacColor(c.vacancyRate)}">${fmtP(c.vacancyRate)}</td>
          <td>${fmtN(c.vacantUnits)}</td>
          <td style="${absColor(c.absorption12mo)}">${absArrow(c.absorption12mo)}</td>
          <td>${fmtR(c.mktRent)}${rentChgHtml}</td>
          <td>${fmtSF(c.askingRentSF)}</td>
          <td>${c.br1 != null ? fmtR(c.br1) : '—'}</td>
          <td>${c.br2 != null ? fmtR(c.br2) : '—'}</td>
          <td>${c.br3 != null ? fmtR(c.br3) : '—'}</td>
          <td>${c.capRate != null ? c.capRate.toFixed(1) + '%' : '—'}</td>
          <td>${fmtN(c.underConstruction)}</td>
          <td class="cs-note-cell" title="${(c.note||'').replace(/"/g,"'")}">${c.note ? '📋' : ''}</td>
        </tr>`;
      }).join('');
      return `<div class="cs-section">
        <div class="cs-section-header">CoStar Multifamily Analytics — ${countyLabel} <span class="cs-pulled">Source: CoStar · Pulled ${cs.pulledDate}</span></div>
        <div class="cs-kpi-strip">${kpiHtml}</div>
        <div class="cs-br-header">Market Rent by Bedroom Type (County Average)</div>
        ${brHtml}
        <div class="cs-table-header">City-by-City Multifamily Fundamentals</div>
        <div class="cs-table-wrap">
          <table class="rc-table cs-table">
            <thead><tr>
              <th>City</th><th>Inventory</th><th>Vacancy %</th><th>Vacant Units</th>
              <th>12-Mo Absorption</th><th>Mkt Rent/Unit</th><th>Rent/SF</th>
              <th>1BR</th><th>2BR</th><th>3BR</th>
              <th>Cap Rate</th><th>Under Const.</th><th>Notes</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;
    }

    function buildView() {
      const cities = COUNTY_CITIES[activeCounty];
      const cityCount = cities.length;
      const countyLabel = COUNTY_LABELS[activeCounty];

      let html = sectionHeader('07', `Rent Comps — ${countyLabel}`,
        `Source: Rentometer Pro API + CoStar · Pulled ${rc.pulledDate} · ${cityCount} Cities`);

      // CoStar multifamily section (live data)
      html += buildCoStarSection(activeCounty);

      // County + Type + Bedroom filter bar
      html += `<div class="rc-section-title" style="margin-top:2rem">Rentometer Asking Rent Comps — ${countyLabel}</div>`;
      // County + Type + Bedroom filter bar
      html += `<div class="rc-filter-bar">
        <div class="rc-filter-group">
          <span class="rc-filter-label">County</span>
          <button class="rc-filter-btn ${activeCounty === 'stanislaus' ? 'active' : ''}" data-county="stanislaus">Stanislaus</button>
          <button class="rc-filter-btn ${activeCounty === 'sanJoaquin' ? 'active' : ''}" data-county="sanJoaquin">San Joaquin</button>
        </div>
        <div class="rc-filter-group">
          <span class="rc-filter-label">Property Type</span>
          ${TYPES.map(t => `<button class="rc-filter-btn ${t === activeBtype ? 'active' : ''}" data-btype="${t}">${TYPE_LABELS[t]}</button>`).join('')}
        </div>
        <div class="rc-filter-group">
          <span class="rc-filter-label">Bedrooms</span>
          ${BEDS.map(b => `<button class="rc-filter-btn ${b === activeBed ? 'active' : ''}" data-bed="${b}">${b}</button>`).join('')}
        </div>
      </div>`;

      // Detail table
      html += `<div class="rc-section-title">City-by-City Detail: ${countyLabel} · ${TYPE_LABELS[activeBtype]} · ${activeBed}</div>`;
      html += buildTable(cities, activeBtype, activeBed);

      // Summary grid
      html += `<div class="rc-section-title" style="margin-top:2rem">All-Bedroom Summary: ${countyLabel} · ${TYPE_LABELS[activeBtype]}</div>`;
      html += buildSummaryGrid(cities, activeBtype);

      // Footer note
      html += `<div class="rc-footer-note">
        <strong>Data Notes:</strong> All rents are median asking rents from active listings within the specified radius.
        Confidence: High (≥15 comps), Medium (7–14), Low (3–6), No Data (&lt;3).
        <strong>House vs. Apt Gap</strong> shows the dollar and % premium of house/duplex over apartment for the same bedroom type — positive (blue) = houses more expensive, negative (red) = apartments more expensive.
        Source: Rentometer Pro API · Pulled ${rc.pulledDate}.
      </div>`;

      app.innerHTML = html;

      // Wire filter buttons
      app.querySelectorAll('[data-county]').forEach(btn => {
        btn.addEventListener('click', () => { activeCounty = btn.dataset.county; buildView(); });
      });
      app.querySelectorAll('[data-btype]').forEach(btn => {
        btn.addEventListener('click', () => { activeBtype = btn.dataset.btype; buildView(); });
      });
      app.querySelectorAll('[data-bed]').forEach(btn => {
        btn.addEventListener('click', () => { activeBed = btn.dataset.bed; buildView(); });
      });
    }

    buildView();
  }

  // ─── RENDER DISPATCHER ───────────────────────────────────────────
  function renderTab(idx) {
    const renderers = [renderTab0, renderTab1, renderTab2, renderTab3, renderTab4, renderTab5, renderTab6];
    if (renderers[idx]) renderers[idx]();
  }

  // ─── INIT ────────────────────────────────────────────────────────────────────
  setTab(activeTab);

})();
