/* build: 2026-05-01-v3
 * Market Intelligence Tracker — app.js — build v4 (dt2 table)
 * Main application logic: tab switching, rendering all 9 tabs.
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

  // New 4-metric county KPI panel for Tab 01 top bar
  function countyKpiPanel(countyName, colorClass, data, dataDate) {
    const mp = last(data.medianPrice);
    const mpPrev = prev(data.medianPrice);
    const mpDiff = mp - mpPrev;
    const mpDir = mpDiff > 0 ? 'up' : mpDiff < 0 ? 'down' : 'flat';
    const mpSym = mpDiff > 0 ? '▲' : mpDiff < 0 ? '▼' : '—';
    const mpDiffFmt = `${mpSym} $${Math.abs(mpDiff).toLocaleString()}K`;

    const inv = last(data.activeInv);
    const invPrev = prev(data.activeInv);
    const invDiff = inv - invPrev;
    const invDir = invDiff > 0 ? 'up' : invDiff < 0 ? 'down' : 'flat';
    const invSym = invDiff > 0 ? '▲' : invDiff < 0 ? '▼' : '—';
    const invDiffFmt = `${invSym} ${Math.abs(invDiff)} units`;

    const mos = last(data.monthsSupply);
    const mosPrev = prev(data.monthsSupply);
    const mosDiff = (mos - mosPrev).toFixed(1);
    const mosDir = mosDiff > 0 ? 'up' : mosDiff < 0 ? 'down' : 'flat';
    const mosSym = mosDiff > 0 ? '▲' : mosDiff < 0 ? '▼' : '—';
    const mosDiffFmt = `${mosSym} ${Math.abs(mosDiff)} mo`;

    const dom = last(data.dom);
    const domPrev = prev(data.dom);
    const domDiff = dom - domPrev;
    const domDir = domDiff > 0 ? 'up' : domDiff < 0 ? 'down' : 'flat';
    const domSym = domDiff > 0 ? '▲' : domDiff < 0 ? '▼' : '—';
    const domDiffFmt = `${domSym} ${Math.abs(domDiff)} d`;

    // Market Condition badge — derived from Months of Supply
    // < 3 mo = Seller's Market | 3–6 mo = Balanced | > 6 mo = Buyer's Market
    let condLabel, condClass;
    if (mos < 3) {
      condLabel = "Seller's Market";
      condClass = 'lmh-cond--sellers';
    } else if (mos <= 6) {
      condLabel = 'Balanced Market';
      condClass = 'lmh-cond--balanced';
    } else {
      condLabel = "Buyer's Market";
      condClass = 'lmh-cond--buyers';
    }

    const closed = last(data.closedSales);
    const closedPrev = prev(data.closedSales);
    const closedDiff = closed - closedPrev;
    const closedDir = closedDiff > 0 ? 'up' : closedDiff < 0 ? 'down' : 'flat';
    const closedSym = closedDiff > 0 ? '▲' : closedDiff < 0 ? '▼' : '—';
    const closedDiffFmt = `${closedSym} ${Math.abs(closedDiff)} units`;

    const pending = last(data.pendingSales);
    const pendingPrev = prev(data.pendingSales);
    const pendingDiff = pending - pendingPrev;
    const pendingDir = pendingDiff > 0 ? 'up' : pendingDiff < 0 ? 'down' : 'flat';
    const pendingSym = pendingDiff > 0 ? '▲' : pendingDiff < 0 ? '▼' : '—';
    const pendingDiffFmt = `${pendingSym} ${Math.abs(pendingDiff)} units`;

    const newList = last(data.newListings);
    const newListPrev = prev(data.newListings);
    const newListDiff = newList - newListPrev;
    const newListDir = newListDiff > 0 ? 'up' : newListDiff < 0 ? 'down' : 'flat';
    const newListSym = newListDiff > 0 ? '▲' : newListDiff < 0 ? '▼' : '—';
    const newListDiffFmt = `${newListSym} ${Math.abs(newListDiff)} units`;

    // All three are stored as 0-100 percentages (normalized at router level)
    const lsr = parseFloat(last(data.listSale).toFixed(1));
    const lsrPrev = parseFloat(prev(data.listSale).toFixed(1));
    const lsrDiff = parseFloat((lsr - lsrPrev).toFixed(1));
    const lsrDir = lsrDiff > 0 ? 'up' : lsrDiff < 0 ? 'down' : 'flat';
    const lsrSym = lsrDiff > 0 ? '▲' : lsrDiff < 0 ? '▼' : '—';
    const lsrDiffFmt = `${lsrSym} ${Math.abs(lsrDiff)}pp`;

    const pdrop = parseFloat(last(data.priceDrop || []).toFixed(1));
    const pdropPrev = parseFloat(prev(data.priceDrop || []).toFixed(1));
    const pdropDiff = parseFloat((pdrop - pdropPrev).toFixed(1));
    // Price drops rising = bearish (red), falling = bullish (green)
    const pdropDir = pdropDiff > 0 ? 'down' : pdropDiff < 0 ? 'up' : 'flat';
    const pdropSym = pdropDiff > 0 ? '▲' : pdropDiff < 0 ? '▼' : '—';
    const pdropDiffFmt = `${pdropSym} ${Math.abs(pdropDiff)}pp MoM`;

    const sal = parseFloat(last(data.soldAboveList || []).toFixed(1));
    const salPrev = parseFloat(prev(data.soldAboveList || []).toFixed(1));
    const salDiff = parseFloat((sal - salPrev).toFixed(1));
    const salDir = salDiff > 0 ? 'up' : salDiff < 0 ? 'down' : 'flat';
    const salSym = salDiff > 0 ? '▲' : salDiff < 0 ? '▼' : '—';
    const salDiffFmt = `${salSym} ${Math.abs(salDiff)}pp MoM`;

    const mlp = last(data.medianListPrice || []);
    const mlpPrev = prev(data.medianListPrice || []);
    const mlpDiff = mlp - mlpPrev;
    const mlpDir = mlpDiff > 0 ? 'up' : mlpDiff < 0 ? 'down' : 'flat';
    const mlpSym = mlpDiff > 0 ? '▲' : mlpDiff < 0 ? '▼' : '—';
    const mlpDiffFmt = `${mlpSym} $${Math.abs(mlpDiff).toLocaleString()}K`;
    // Sale-to-List spread as percentage (sale price / list price - 1)
    const spreadPct = mlp > 0 ? parseFloat(((mp / mlp - 1) * 100).toFixed(1)) : 0;
    const spreadLabel = spreadPct >= 0 ? `+${spreadPct}% over list` : `${spreadPct}% under list`;
    const spreadDir = spreadPct > 0 ? 'up' : spreadPct < 0 ? 'down' : 'flat';

    // Build a tiny 60×20 SVG sparkline from an array of numbers
    function sparkline(arr, color) {
      if (!arr || arr.length < 2) return '';
      const vals = arr.slice(-15); // last 15 months
      const mn = Math.min(...vals), mx = Math.max(...vals);
      const range = mx - mn || 1;
      const W = 60, H = 20, pad = 1;
      const pts = vals.map((v, i) => {
        const x = pad + (i / (vals.length - 1)) * (W - 2 * pad);
        const y = H - pad - ((v - mn) / range) * (H - 2 * pad);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      return `<svg class="lmh-sparkline" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    const spColor = colorClass === 'stan' ? 'var(--stan)' : 'var(--sj)';

    function metric(label, value, deltaStr, dir, arr, tip) {
      const tipAttr = tip ? ` data-tip="${esc(tip)}"` : '';
      const tipClass = tip ? ' lmh-metric-tip' : '';
      return `<div class="lmh-metric${tipClass}"${tipAttr}>
        <div class="lmh-metric-label" title="${label}">${label}</div>
        <div class="lmh-metric-value">${value}</div>
        ${arr ? sparkline(arr, spColor) : ''}
        <div class="lmh-metric-delta ${dir}">${deltaStr}</div>
      </div>`;
    }
    function divider() { return '<div class="lmh-metric-divider"></div>'; }

    // Market Trend arrow — based on Months of Supply MoM change
    // MoS falling = market tightening = bullish (↓ green)
    // MoS rising  = market loosening = bearish (↑ red)
    // MoS flat    = stable (→ amber)
    let trendArrow, trendClass, trendTitle;
    const mosDiffNum = parseFloat(mosDiff);
    if (mosDiffNum < -0.05) {
      trendArrow = '↓';  // supply tightening — bullish for sellers
      trendClass = 'lmh-trend--tightening';
      trendTitle = `Supply tightening ${Math.abs(mosDiffNum)} mo MoM — market heating up`;
    } else if (mosDiffNum > 0.05) {
      trendArrow = '↑';  // supply loosening — bearish for sellers
      trendClass = 'lmh-trend--loosening';
      trendTitle = `Supply loosening +${mosDiffNum} mo MoM — market cooling`;
    } else {
      trendArrow = '→';  // stable
      trendClass = 'lmh-trend--stable';
      trendTitle = 'Supply stable MoM';
    }

    // Auto-generate Market Summary narrative — key phrases wrapped in accent-colored spans with tooltips
    // h(txt, tip)  — county accent color
    // hg(txt, tip) — green (bullish)
    // hr(txt, tip) — red (bearish)
    // Tooltip text is stored in data-tip and shown via CSS ::after on hover
    const esc = (s) => String(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const h  = (txt, tip) => `<span class="lmh-summary-accent ${colorClass} lmh-tip" data-tip="${esc(tip || '')}">${txt}</span>`;
    const hg = (txt, tip) => `<span class="lmh-summary-good lmh-tip" data-tip="${esc(tip || '')}">${txt}</span>`;
    const hr = (txt, tip) => `<span class="lmh-summary-bad lmh-tip" data-tip="${esc(tip || '')}">${txt}</span>`;

    // Months of Supply thresholds: <3 = Seller's, 3–6 = Balanced, >6 = Buyer's
    const mosTip = mos < 3
      ? `Months of Supply: ${mos} mo (threshold: <3 mo = Seller's Market). Supply is tight — homes are moving faster than new listings arrive.`
      : mos < 5
      ? `Months of Supply: ${mos} mo (threshold: 3–6 mo = Balanced). Neither buyers nor sellers hold a clear advantage.`
      : `Months of Supply: ${mos} mo (threshold: >6 mo = Buyer's Market). Elevated supply gives buyers more negotiating power.`;
    const mosTrend = mos < 3 ? h('tight supply', mosTip) : mos < 5 ? h('balanced supply', mosTip) : hr('elevated supply', mosTip);

    // Months of Supply value tooltip
    const moValTip = `Current Months of Supply: ${mos} mo. Previous month: ${mosPrev} mo (${mosDiff > 0 ? '+' : ''}${mosDiff} mo MoM). Threshold: <3 Seller's | 3–6 Balanced | >6 Buyer's.`;

    // Price trend
    const priceTrendPlain = mpDir === 'up'
      ? `prices up $${Math.abs(mpDiff)}K MoM`
      : mpDir === 'down' ? `prices down $${Math.abs(mpDiff)}K MoM` : 'prices flat MoM';
    const priceTip = `Median Sale Price: $${mp}K this month vs $${mpPrev}K last month (${mpDiff >= 0 ? '+' : ''}$${mpDiff}K MoM). Source: Redfin Data Center.`;
    const priceTrend = mpDir === 'up'
      ? h(`prices up $${Math.abs(mpDiff)}K MoM`, priceTip)
      : mpDir === 'down' ? hr(`prices down $${Math.abs(mpDiff)}K MoM`, priceTip) : 'prices flat MoM';

    // Median price value tooltip
    const medTip = `Median Sale Price: $${mp}K. Median List Price: $${mlp}K. Sale-to-List spread: ${spreadLabel}. Source: Redfin Data Center.`;

    // Inventory trend
    const invTip = invDir === 'up'
      ? `Active Inventory: ${inv} units this month vs ${invPrev} last month (+${Math.abs(invDiff)} units MoM). Rising inventory can signal softening demand.`
      : invDir === 'down'
      ? `Active Inventory: ${inv} units this month vs ${invPrev} last month (${invDiff} units MoM). Tightening inventory supports price stability.`
      : `Active Inventory: ${inv} units, unchanged MoM.`;
    const invTrend = invDir === 'up'
      ? h(`inventory rising (+${Math.abs(invDiff)} units)`, invTip)
      : invDir === 'down' ? hg(`inventory tightening (${invDiff} units)`, invTip) : 'inventory stable';

    // Sentiment note
    const salTip = `Sold Above List: ${sal}% of closed sales this month exceeded the list price. Threshold: >40% = strong seller demand. Previous month: ${salPrev}% (${salDiff >= 0 ? '+' : ''}${salDiff}pp MoM).`;
    const pdropTip = `Price Drop Rate: ${pdrop}% of active listings reduced their price this month. Threshold: >30% = notable seller concessions. Previous month: ${pdropPrev}% (${pdropDiff >= 0 ? '+' : ''}${pdropDiff}pp MoM).`;
    const lsrTip = `Sale-to-List Ratio: ${lsr}% — homes sold at ${lsr}% of their list price on average. 100% = sold at exactly list price. Previous month: ${lsrPrev}% (${lsrDiff >= 0 ? '+' : ''}${lsrDiff}pp MoM).`;
    const sentimentNote = sal > 40
      ? hg(`${sal}% of homes sold above asking`, salTip)
      : pdrop > 30 ? hr(`${pdrop}% of listings saw price reductions`, pdropTip) : `<span class="lmh-tip" data-tip="${esc(lsrTip)}">sale-to-list ratio at ${lsr}%</span>`;

    // Market condition label
    const condTip = condClass === 'lmh-cond--sellers'
      ? `Seller's Market: Months of Supply < 3 mo (currently ${mos} mo). Demand exceeds supply — expect faster sales and upward price pressure.`
      : condClass === 'lmh-cond--buyers'
      ? `Buyer's Market: Months of Supply > 6 mo (currently ${mos} mo). Supply exceeds demand — buyers have more negotiating leverage.`
      : `Balanced Market: Months of Supply 3–6 mo (currently ${mos} mo). Supply and demand are roughly in equilibrium.`;
    const condLabelFmt = condClass === 'lmh-cond--sellers'
      ? h(condLabel, condTip)
      : condClass === 'lmh-cond--buyers' ? hr(condLabel, condTip) : `<span class="lmh-tip" data-tip="${esc(condTip)}">${condLabel}</span>`;

    const summaryText = `${condLabelFmt} conditions with ${mosTrend} (${h(mos + ' mo', moValTip)}). ${priceTrend.replace(priceTrend[0], priceTrend[0].toUpperCase())} to ${h('$' + mp + 'K median', medTip)}, ${invTrend}. ${sentimentNote}.`;

    const dateDateBadge = dataDate ? `<span class="lmh-data-date">Data: ${dataDate}</span>` : '';
    return `<div class="lmh-county-panel ${colorClass}">
      <div class="lmh-county-header-row">
        <div class="lmh-county-label">${countyName}</div>
        ${dateDateBadge}
        <div class="lmh-condition-badge ${condClass}">${condLabel}</div>
        <span class="lmh-trend-arrow ${trendClass}" title="${trendTitle}">${trendArrow} ${Math.abs(mosDiffNum) > 0.05 ? Math.abs(mosDiffNum) + ' mo' : 'stable'}</span>
      </div>
      <div class="lmh-market-summary">${summaryText}</div>
      <div class="lmh-row-label">Pricing &amp; Supply</div>
      <div class="lmh-metrics">
        ${metric('Median Sale Price', '$' + mp.toLocaleString() + 'K', mpDiffFmt + ' MoM', mpDir, data.medianPrice,
          `Median Sale Price — the midpoint price of all closed sales this month.\nCurrent: $${mp}K | Prior month: $${mpPrev}K | MoM: ${mpDiff >= 0 ? '+' : ''}$${mpDiff}K\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Median List Price', '$' + mlp.toLocaleString() + 'K', mlpDiffFmt + ' MoM', mlpDir, data.medianListPrice,
          `Median List Price — the midpoint asking price of active listings this month.\nCurrent: $${mlp}K | Prior month: $${mlpPrev}K | MoM: ${mlpDiff >= 0 ? '+' : ''}$${mlpDiff}K\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Sale vs List', spreadLabel, '', spreadDir, null,
          `Sale-to-List Spread — how far the median sale price is above or below the median list price.\nMedian Sale: $${mp}K | Median List: $${mlp}K | Spread: ${spreadLabel}\nPositive = homes selling above asking (seller advantage). Negative = below asking (buyer leverage).\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Active Inventory', inv.toLocaleString(), invDiffFmt + ' MoM', invDir, data.activeInv,
          `Active Inventory — total homes listed for sale at month end.\nCurrent: ${inv} units | Prior month: ${invPrev} units | MoM: ${invDiff >= 0 ? '+' : ''}${invDiff} units\nLower inventory = tighter supply = upward price pressure.\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Months of Supply', mos + ' mo', mosDiffFmt + ' MoM', mosDir, data.monthsSupply,
          `Months of Supply — how long it would take to sell all active listings at the current sales pace.\nCurrent: ${mos} mo | Prior month: ${mosPrev} mo | MoM: ${mosDiff >= 0 ? '+' : ''}${mosDiff} mo\nThreshold: <3 mo = Seller's Market | 3–6 mo = Balanced | >6 mo = Buyer's Market\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Days on Market', dom + ' d', domDiffFmt + ' MoM', domDir, data.dom,
          `Median Days on Market (CDOM) — median number of days from list date to accepted offer.\nCurrent: ${dom} d | Prior month: ${domPrev} d | MoM: ${domDiff >= 0 ? '+' : ''}${domDiff} d\nLower DOM = faster-moving market. Threshold: <20 d = very hot | 20–45 d = normal | >45 d = slow.\nSource: Redfin Data Center`)}
      </div>
      <div class="lmh-row-label">Transaction Activity &amp; Sentiment</div>
      <div class="lmh-metrics">
        ${metric('Closed Sales', closed.toLocaleString(), closedDiffFmt + ' MoM', closedDir, data.closedSales,
          `Closed Sales — number of homes that completed escrow this month.\nCurrent: ${closed} | Prior month: ${closedPrev} | MoM: ${closedDiff >= 0 ? '+' : ''}${closedDiff} units\nRising closed sales = stronger buyer demand.\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Pending Sales', pending.toLocaleString(), pendingDiffFmt + ' MoM', pendingDir, data.pendingSales,
          `Pending Sales — homes under contract (accepted offer, not yet closed). A leading indicator of future closed sales.\nCurrent: ${pending} | Prior month: ${pendingPrev} | MoM: ${pendingDiff >= 0 ? '+' : ''}${pendingDiff} units\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('New Listings', newList.toLocaleString(), newListDiffFmt + ' MoM', newListDir, data.newListings,
          `New Listings — homes newly listed for sale this month.\nCurrent: ${newList} | Prior month: ${newListPrev} | MoM: ${newListDiff >= 0 ? '+' : ''}${newListDiff} units\nSurge in new listings can signal seller urgency or seasonal activity.\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Sale/List Ratio', lsr + '%', lsrDiffFmt + ' MoM', lsrDir, data.listSale,
          `Sale-to-List Ratio — average sale price as a % of the original list price across all closed sales.\nCurrent: ${lsr}% | Prior month: ${lsrPrev}% | MoM: ${lsrDiff >= 0 ? '+' : ''}${lsrDiff}pp\n100% = sold at exactly list price. >100% = overbid. <100% = discount.\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Price Drops %', pdrop + '%', pdropDiffFmt, pdropDir, data.priceDrop,
          `Price Drop Rate — % of active listings that reduced their asking price this month.\nCurrent: ${pdrop}% | Prior month: ${pdropPrev}% | MoM: ${pdropDiff >= 0 ? '+' : ''}${pdropDiff}pp\nThreshold: >30% = notable seller concessions. Rising rate = softening demand.\nSource: Redfin Data Center`)}
        ${divider()}
        ${metric('Sold > List %', sal + '%', salDiffFmt, salDir, data.soldAboveList,
          `Sold Above List % — share of closed sales where the final price exceeded the list price.\nCurrent: ${sal}% | Prior month: ${salPrev}% | MoM: ${salDiff >= 0 ? '+' : ''}${salDiff}pp\nThreshold: >40% = strong seller demand / competitive bidding.\nSource: Redfin Data Center`)}
      </div>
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
  function renderTab0WithData(s, j, m, isLive, lastUpdated, zhvi) {
    const rangeLabel = m.length > 0
      ? `${m[0]} \u2013 ${m[m.length - 1]} \u00b7 Stanislaus &amp; San Joaquin Counties`
      : 'Jan 2025 \u2013 Mar 2026 \u00b7 Stanislaus &amp; San Joaquin Counties';

    const liveTag = isLive
      ? `<span class="re-live-badge" title="Live data from Redfin Data Center">&#9679; LIVE</span><span class="re-updated-ts">Updated ${new Date(lastUpdated).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>`
      : '';

    let html = `<div class="section-header">
      <span class="section-num">01</span>
      <span class="section-title">Local Market Health</span>
      <span class="section-meta">${rangeLabel}</span>
      <span style="margin-left:auto;display:flex;align-items:center;gap:8px">
        ${liveTag}
        <button class="tab-refresh-btn" id="tab01RefreshBtn" title="Re-fetch latest Redfin data">&#8635; Refresh</button>
      </span>
    </div>`;

    // Derive "Data as of" label from the last month in the months array
    // m entries are formatted as "Jan-25", "Feb-25", etc.
    const dataDate = m.length > 0 ? m[m.length - 1] : null;

    // KPI Bar — 4 metrics per county side by side
    html += `<div class="lmh-kpi-bar">
      ${countyKpiPanel('Stanislaus County', 'stan', s, dataDate)}
      ${countyKpiPanel('San Joaquin County', 'sj', j, dataDate)}
    </div>`;

    // County Comparison row — compare key metrics between Stanislaus and San Joaquin
    (function() {
      const sMP  = last(s.medianPrice);  const jMP  = last(j.medianPrice);
      const sInv = last(s.activeInv);    const jInv = last(j.activeInv);
      const sMos = last(s.monthsSupply); const jMos = last(j.monthsSupply);
      const sDom = last(s.dom);          const jDom = last(j.dom);
      const sSal = last(s.soldAboveList || []); const jSal = last(j.soldAboveList || []);
      const sPd  = last(s.priceDrop || []);     const jPd  = last(j.priceDrop || []);

      function chip(label, winner, tieOk) {
        // winner: 'stan' | 'sj' | 'tie'
        const cls = winner === 'tie' ? 'tie' : winner;
        const prefix = winner === 'stan' ? 'Stan: ' : winner === 'sj' ? 'SJ: ' : '';
        return `<span class="lmh-compare-chip ${cls}">${prefix}${label}</span>`;
      }

      const chips = [];
      // Lower DOM = faster sales = better for sellers
      if (Math.abs(sDom - jDom) >= 2) {
        chips.push(chip('lower DOM', sDom < jDom ? 'stan' : 'sj'));
      } else {
        chips.push(chip('similar DOM', 'tie'));
      }
      // Higher active inventory = more supply
      if (Math.abs(sInv - jInv) > 50) {
        chips.push(chip('more inventory', sInv > jInv ? 'stan' : 'sj'));
      } else {
        chips.push(chip('similar inventory', 'tie'));
      }
      // Lower months of supply = tighter market
      if (Math.abs(sMos - jMos) >= 0.3) {
        chips.push(chip('tighter supply', sMos < jMos ? 'stan' : 'sj'));
      } else {
        chips.push(chip('equal supply', 'tie'));
      }
      // Higher median price
      if (Math.abs(sMP - jMP) >= 5) {
        chips.push(chip('higher price', sMP > jMP ? 'stan' : 'sj'));
      } else {
        chips.push(chip('equal price', 'tie'));
      }
      // More sold above list = hotter demand
      if (Math.abs(sSal - jSal) >= 2) {
        chips.push(chip('more sold > list', sSal > jSal ? 'stan' : 'sj'));
      } else {
        chips.push(chip('equal demand', 'tie'));
      }
      // Lower price drops = fewer concessions
      if (Math.abs(sPd - jPd) >= 2) {
        chips.push(chip('fewer price cuts', sPd < jPd ? 'stan' : 'sj'));
      } else {
        chips.push(chip('equal price cuts', 'tie'));
      }

      html += `<div class="lmh-county-compare">
        <span class="lmh-compare-label">County Comparison</span>
        <div class="lmh-compare-chips">${chips.join('')}</div>
      </div>`;
    })();

    // Chart Grid 2x3 (2 columns, 3 rows)
    html += `<div class="chart-grid-2" id="cg-tab0">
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
      ${zhvi ? `<div class="chart-panel chart-panel--full">
        <div class="chart-panel-title">Zillow Home Value Index — ZHVI ($K) <span class="re-live-badge" style="font-size:10px;padding:1px 6px">&#9679; LIVE</span></div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin</span>
          <span class="legend-item" style="color:#888;font-size:10px;margin-left:12px">&#9432; ZHVI is a smoothed, seasonally-adjusted value index — not the same as Redfin Median Sale Price. ZHVI lags ~1 month and filters outliers; Redfin shows raw transaction medians. Use ZHVI for trend, Redfin for current pricing.</span>
          <span class="legend-item" style="color:#888;font-size:10px">Smoothed, seasonally adjusted · Zillow Research</span>
        </div>
        <div class="chart-wrap" id="ch-zhvi"></div>
      </div>` : ''}
    </div>`;

    // Data Table — metrics as rows, months as columns, STANISLAUS left / SAN JOAQUIN right
    // Rows: Inventory, Closed Sales, Pending Sales, New Listings, Mo Supply, Median Sale Price, Median List Price, Days on Market, SP/LP%
    const metrics = [
      { label: 'Inventory',         sArr: s.activeInv,       jArr: j.activeInv,       fmt: v => v },
      { label: 'Closed Sales',      sArr: s.closedSales,     jArr: j.closedSales,     fmt: v => v },
      { label: 'Pending Sales',     sArr: s.pendingSales,    jArr: j.pendingSales,    fmt: v => v },
      { label: 'New Listings',      sArr: s.newListings,     jArr: j.newListings,     fmt: v => v },
      { label: 'Mo Supply',         sArr: s.monthsSupply,    jArr: j.monthsSupply,    fmt: v => v },
      { label: 'Median Sale Price', sArr: s.medianPrice,     jArr: j.medianPrice,     fmt: v => `$${v}K` },
      { label: 'Median List Price', sArr: s.medianListPrice, jArr: j.medianListPrice, fmt: v => v > 0 ? `$${v}K` : '—' },
      { label: 'Days on Market',    sArr: s.dom,             jArr: j.dom,             fmt: v => v },
      { label: 'SP/LP %',           sArr: s.listSale,        jArr: j.listSale,        fmt: v => `${v}%` },
    ];
    const nMo = m.length;

    // Build header: METRIC label col | STANISLAUS months... | divider | SAN JOAQUIN months...
    const moHeaders = m.map((mo, i) => {
      const isCurr = i === nMo - 1;
      return `<th class="dt2-mo-hdr${isCurr ? ' dt2-mo-curr' : ''}">${mo}</th>`;
    }).join('');

    html += `<div class="data-table-wrap dt2-wrap">
      <table class="data-table dt2">
        <thead>
          <tr>
            <th class="dt2-metric-th">METRIC</th>
            <th colspan="${nMo}" class="dt2-county-hdr dt2-stan-hdr">STANISLAUS COUNTY</th>
            <th class="dt2-divider-hdr"></th>
            <th colspan="${nMo}" class="dt2-county-hdr dt2-sj-hdr">SAN JOAQUIN COUNTY</th>
          </tr>
          <tr>
            <th class="dt2-metric-th"></th>
            ${moHeaders}
            <th class="dt2-divider-hdr"></th>
            ${moHeaders}
          </tr>
        </thead>
        <tbody>`;

    metrics.forEach((row, ri) => {
      const isAlt = ri % 2 === 1;

      // Helper: get MoM trend class for a cell
      // i=0 has no previous month, so no color
      function trendClass(arr, i) {
        if (!arr || i === 0) return '';
        const curr = arr[i], prev = arr[i - 1];
        if (curr == null || prev == null) return '';
        if (curr > prev) return ' dt2-cell-up';
        if (curr < prev) return ' dt2-cell-down';
        return '';
      }

      const stanCells = m.map((mo, i) => {
        const isCurr = i === nMo - 1;
        const val = row.sArr && row.sArr[i] != null ? row.fmt(row.sArr[i]) : '—';
        const tc = trendClass(row.sArr, i);
        return `<td class="dt2-stan-val${isCurr ? ' dt2-col-curr' : ''}${tc}">${val}</td>`;
      }).join('');
      const sjCells = m.map((mo, i) => {
        const isCurr = i === nMo - 1;
        const val = row.jArr && row.jArr[i] != null ? row.fmt(row.jArr[i]) : '—';
        const tc = trendClass(row.jArr, i);
        return `<td class="dt2-sj-val${isCurr ? ' dt2-col-curr' : ''}${tc}">${val}</td>`;
      }).join('');
      html += `<tr class="dt2-row${isAlt ? ' dt2-row--alt' : ''}">
        <td class="dt2-metric-cell">${row.label}</td>
        ${stanCells}
        <td class="dt2-divider-cell"></td>
        ${sjCells}
      </tr>`;
    });

    html += `</tbody></table></div>`;
    app.innerHTML = html;

    // Wire Tab 01 Refresh button
    const tab01RefreshBtn = document.getElementById('tab01RefreshBtn');
    if (tab01RefreshBtn) {
      tab01RefreshBtn.addEventListener('click', () => {
        tab01RefreshBtn.innerHTML = '&#8635; Loading...';
        tab01RefreshBtn.disabled = true;
        renderTab0();
      });
    }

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

    if (zhvi && document.getElementById('ch-zhvi')) {
      C.lineChart(document.getElementById('ch-zhvi'), {
        series: [
          { label: 'Stanislaus ZHVI', data: zhvi.stanislaus, color: STAN_COLOR },
          { label: 'San Joaquin ZHVI', data: zhvi.sanJoaquin, color: SJ_COLOR }
        ], fmt: '$K', height: 165, months: zhvi.months
      });
    }
  }

  async function renderTab0() {
    // Show skeleton while loading
    app.innerHTML = `<div class="re-loading-skeleton">
      <div class="re-skeleton-header"></div>
      <div class="re-skeleton-kpi-bar"><div class="re-skeleton-kpi"></div><div class="re-skeleton-kpi"></div></div>
      <div class="re-skeleton-charts"></div>
    </div>`;

    // Fetch market data first (fast ~1s), render immediately
    // Then fetch ZHVI separately (slow, can timeout) and update chart when ready
    let liveData = null;
    let isLive = false;
    let zhviData = null;

    // Step 1: Fetch market data with a short timeout — render as soon as it's ready
    const marketResult = await Promise.race([
      fetch('/api/trpc/market.getLiveData?batch=1&input=%7B%7D', { credentials: 'include' })
        .then(r => r.ok ? r.json() : null)
        .then(json => {
          if (!json) return null;
          const raw = Array.isArray(json) ? json[0]?.result?.data : json?.result?.data;
          return raw?.json ?? raw;
        }),
      new Promise(resolve => setTimeout(() => resolve(null), 8000)) // 8s timeout
    ]);

    if (marketResult?.months?.length > 0) {
      liveData = marketResult;
      isLive = true;
    } else {
      console.warn('[Tab01] Live market data unavailable, using static fallback');
      liveData = null;
    }

    // Step 2: Render immediately with market data (no waiting for ZHVI)
    if (liveData) {
      // Merge live Redfin data with static data
      // Use live newListings and listSale if available, else fall back to static
      const liveOrStatic = (liveArr, staticArr) =>
        (liveArr && liveArr.length > 0) ? liveArr : (staticArr || []);
      const s = {
        ...D.market.stanislaus,
        ...liveData.stanislaus,
        newListings:   liveOrStatic(liveData.stanislaus.newListings,   D.market.stanislaus.newListings),
        listSale:      liveOrStatic(liveData.stanislaus.listSale,      D.market.stanislaus.listSale),
        priceDrop:       liveOrStatic(liveData.stanislaus.priceDrop,       D.market.stanislaus.priceDrop),
        soldAboveList:   liveOrStatic(liveData.stanislaus.soldAboveList,   D.market.stanislaus.soldAboveList),
        medianListPrice: liveOrStatic(liveData.stanislaus.medianListPrice, D.market.stanislaus.medianListPrice || []),
      };
      const j = {
        ...D.market.sanJoaquin,
        ...liveData.sanJoaquin,
        newListings:     liveOrStatic(liveData.sanJoaquin.newListings,     D.market.sanJoaquin.newListings),
        listSale:        liveOrStatic(liveData.sanJoaquin.listSale,        D.market.sanJoaquin.listSale),
        priceDrop:       liveOrStatic(liveData.sanJoaquin.priceDrop,       D.market.sanJoaquin.priceDrop),
        soldAboveList:   liveOrStatic(liveData.sanJoaquin.soldAboveList,   D.market.sanJoaquin.soldAboveList),
        medianListPrice: liveOrStatic(liveData.sanJoaquin.medianListPrice, D.market.sanJoaquin.medianListPrice || []),
      };
      const m = liveData.months;
      renderTab0WithData(s, j, m, true, liveData.lastUpdated, null); // render immediately without ZHVI
      // Step 3: Fetch ZHVI in background and update chart when ready (won't block render)
      fetch('/api/trpc/zillow.getZhvi?batch=1&input=%7B%7D', { credentials: 'include' })
        .then(r => r.ok ? r.json() : null)
        .then(json => {
          if (!json) return;
          const raw = Array.isArray(json) ? json[0]?.result?.data : json?.result?.data;
          const zhvi = raw?.json ?? raw;
          if (zhvi?.months?.length > 0 && document.getElementById('ch-zhvi')) {
            C.lineChart(document.getElementById('ch-zhvi'), {
              series: [
                { label: 'Stanislaus ZHVI', data: zhvi.stanislaus, color: STAN_COLOR },
                { label: 'San Joaquin ZHVI', data: zhvi.sanJoaquin, color: SJ_COLOR }
              ], fmt: '$K', height: 165, months: zhvi.months
            });
          }
        })
        .catch(() => {}); // ZHVI failure is silent — chart stays hidden
    } else {
      renderTab0WithData(D.market.stanislaus, D.market.sanJoaquin, D.months, false, null, null);
      // Also try ZHVI in background for static fallback
      fetch('/api/trpc/zillow.getZhvi?batch=1&input=%7B%7D', { credentials: 'include' })
        .then(r => r.ok ? r.json() : null)
        .then(json => {
          if (!json) return;
          const raw = Array.isArray(json) ? json[0]?.result?.data : json?.result?.data;
          const zhvi = raw?.json ?? raw;
          if (zhvi?.months?.length > 0 && document.getElementById('ch-zhvi')) {
            C.lineChart(document.getElementById('ch-zhvi'), {
              series: [
                { label: 'Stanislaus ZHVI', data: zhvi.stanislaus, color: STAN_COLOR },
                { label: 'San Joaquin ZHVI', data: zhvi.sanJoaquin, color: SJ_COLOR }
              ], fmt: '$K', height: 165, months: zhvi.months
            });
          }
        })
        .catch(() => {});
    }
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
  // Renders the tab with the given economic data object (either live or static fallback)
  function renderTab2WithData(e, m, isLive, lastUpdated, fromCache, cacheAgeMinutes) {
    const liveTag = isLive
      ? `<span class="live-badge">&#9679; LIVE</span>`
      : `<span class="live-badge static">&#9679; STATIC</span>`;

    // Build the "last updated" badge
    let updatedBadge = '';
    if (lastUpdated) {
      const d = new Date(lastUpdated);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      const tzAbbr = d.toLocaleTimeString('en-US', { timeZoneName: 'short' }).split(' ').pop();
      let ageLabel = '';
      if (cacheAgeMinutes !== null && cacheAgeMinutes !== undefined) {
        if (cacheAgeMinutes < 60) {
          ageLabel = `${cacheAgeMinutes}m ago`;
        } else {
          const h = Math.floor(cacheAgeMinutes / 60);
          const min = cacheAgeMinutes % 60;
          ageLabel = min > 0 ? `${h}h ${min}m ago` : `${h}h ago`;
        }
      }
      const sourceLabel = fromCache ? 'CACHED' : 'LIVE';
      const badgeClass = fromCache ? 're-ts-badge cached' : 're-ts-badge live';
      const icon = fromCache ? '&#128190;' : '&#9679;';
      updatedBadge = `<span class="${badgeClass}" title="Data fetched: ${dateStr} at ${timeStr} ${tzAbbr}${fromCache ? ` (served from cache${ageLabel ? ', ' + ageLabel : ''})` : ' (fresh from API)'}">${icon} ${sourceLabel} &middot; ${dateStr} ${timeStr}${ageLabel ? ` &middot; ${ageLabel}` : ''}</span>`;
    }

    let html = `<div class="section-header">
      <span class="section-num">03</span>
      <span class="section-title">Rate &amp; Economic Environment</span>
      <span class="section-meta">Mortgage Rates &middot; Fed Policy &middot; Jobs &middot; CPI ${liveTag}${updatedBadge}</span>
      <button class="re-refresh-btn" id="re-refresh-btn" title="Refresh live data from FRED &amp; BLS">&#8635; Refresh</button>
    </div>`;

    // Helper: compute bp or pp delta for rate metrics
    function rateDelta(arr) {
      const l = last(arr), p = prev(arr);
      const diff = (l - p).toFixed(2);
      const bps = Math.round(Math.abs(l - p) * 100);
      const dir = l > p ? 'up' : l < p ? 'down' : 'flat';
      const sym = l > p ? '▲' : l < p ? '▼' : '—';
      return { dir, label: `${sym} ${bps}bps MoM` };
    }
    function numDelta(arr, unit) {
      const l = last(arr), p = prev(arr);
      const diff = l - p;
      const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
      const sym = diff > 0 ? '▲' : diff < 0 ? '▼' : '—';
      return { dir, label: `${sym} ${Math.abs(diff)}${unit} MoM` };
    }

    const r30 = rateDelta(e.thirtyYr);
    const r20 = rateDelta(e.twentyYr);
    const rFed = rateDelta(e.fedFunds);
    const rCpi = numDelta(e.cpi, 'pp');
    const rTreas = rateDelta(e.tenYrTreas);
    const rJobs = numDelta(e.jobs, 'K');
    const rUnemp = rateDelta(e.unemployment);
    const rCAUnemp = rateDelta(e.caUnemployment);

    // Mortgage spread: 30yr minus 10yr Treasury in basis points
    const spreadArr = e.thirtyYr.map((v, i) => Math.round((v - (e.tenYrTreas[i] ?? v)) * 100));
    const spreadCurrent = last(spreadArr);
    const spreadPrev = prev(spreadArr);
    const spreadDiff = spreadCurrent - spreadPrev;
    const spreadDir = spreadDiff > 0 ? 'up' : spreadDiff < 0 ? 'down' : 'flat';
    const spreadSym = spreadDiff > 0 ? '▲' : spreadDiff < 0 ? '▼' : '—';
    const spreadDeltaLabel = `${spreadSym} ${Math.abs(spreadDiff)}bps MoM`;

    html += `<div class="re-kpi-bar">
      <div class="re-kpi-group">
        <div class="re-kpi-group-label">Mortgage Rates</div>
        <div class="re-kpi-cells">
          <div class="re-kpi-cell">
            <div class="re-kpi-label">30-Yr Fixed</div>
            <div class="re-kpi-value" style="color:var(--stan)">${last(e.thirtyYr)}%</div>
            <div class="re-kpi-delta ${r30.dir}">${r30.label}</div>
          </div>
          <div class="re-kpi-cell">
            <div class="re-kpi-label">20-Yr Fixed</div>
            <div class="re-kpi-value">${last(e.twentyYr)}%</div>
            <div class="re-kpi-delta ${r20.dir}">${r20.label}</div>
          </div>
          <div class="re-kpi-cell">
            <div class="re-kpi-label">10-Yr Treasury</div>
            <div class="re-kpi-value">${last(e.tenYrTreas)}%</div>
            <div class="re-kpi-delta ${rTreas.dir}">${rTreas.label}</div>
          </div>
          <div class="re-kpi-cell re-kpi-cell--spread">
            <div class="re-kpi-label">30yr Spread vs 10yr</div>
            <div class="re-kpi-value re-kpi-spread-val">${spreadCurrent}<span class="re-kpi-spread-unit">bps</span></div>
            <div class="re-kpi-delta ${spreadDir}">${spreadDeltaLabel}</div>
          </div>
        </div>
      </div>
      <div class="re-kpi-separator"></div>
      <div class="re-kpi-group">
        <div class="re-kpi-group-label">Fed Policy &amp; Inflation</div>
        <div class="re-kpi-cells">
          <div class="re-kpi-cell">
            <div class="re-kpi-label">Fed Funds Rate</div>
            <div class="re-kpi-value">${last(e.fedFunds)}%</div>
            <div class="re-kpi-delta ${rFed.dir}">${rFed.label}</div>
          </div>
          <div class="re-kpi-cell">
            <div class="re-kpi-label">CPI Inflation YoY</div>
            <div class="re-kpi-value">${last(e.cpi)}%</div>
            <div class="re-kpi-delta ${rCpi.dir}">${rCpi.label}</div>
          </div>
        </div>
      </div>
      <div class="re-kpi-separator"></div>
      <div class="re-kpi-group">
        <div class="re-kpi-group-label">Employment</div>
        <div class="re-kpi-cells">
          <div class="re-kpi-cell">
            <div class="re-kpi-label">US Jobs Added</div>
            <div class="re-kpi-value">${last(e.jobs)}K</div>
            <div class="re-kpi-delta ${rJobs.dir}">${rJobs.label}</div>
          </div>
          <div class="re-kpi-cell">
            <div class="re-kpi-label">US Unemployment</div>
            <div class="re-kpi-value">${last(e.unemployment)}%</div>
            <div class="re-kpi-delta ${rUnemp.dir}">${rUnemp.label}</div>
          </div>
          <div class="re-kpi-cell">
            <div class="re-kpi-label">CA Unemployment</div>
            <div class="re-kpi-value" style="color:var(--sj)">${last(e.caUnemployment)}%</div>
            <div class="re-kpi-delta ${rCAUnemp.dir}">${rCAUnemp.label}</div>
          </div>
        </div>
      </div>
    </div>`;

    html += `<div class="chart-grid-2">
      <div class="chart-panel">
        <div class="chart-panel-title">Mortgage Rates — 30-Yr · 20-Yr · 15-Yr · 10-Yr Treasury</div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>30-Year Fixed</span>
          <span class="legend-item"><span class="legend-dot" style="background:#7C3AED"></span>20-Year Fixed</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>15-Year Fixed</span>
          <span class="legend-item"><span class="legend-dot" style="background:#6B7280"></span>10-Yr Treasury</span>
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
            <th>30-Yr %</th><th>20-Yr %</th><th>15-Yr %</th><th>10-Yr Treas %</th>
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
        <td style="color:#7C3AED;font-family:var(--font-mono)">${e.twentyYr[i]}%</td>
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

    // ─── Data Sources footnote panel ───────────────────────────────────────────
    const sourcesData = [
      { series: 'MORTGAGE30US', label: '30-Yr Fixed Mortgage', agency: 'Freddie Mac PMMS via FRED', freq: 'Weekly (Thursdays)', link: 'https://fred.stlouisfed.org/series/MORTGAGE30US' },
      { series: 'MORTGAGE15US', label: '15-Yr Fixed Mortgage', agency: 'Freddie Mac PMMS via FRED', freq: 'Weekly (Thursdays)', link: 'https://fred.stlouisfed.org/series/MORTGAGE15US' },
      { series: '—',            label: '20-Yr Fixed (Estimated)', agency: 'Midpoint of 30yr &amp; 15yr', freq: 'Derived — no published series', link: '' },
      { series: 'DGS10',        label: '10-Yr Treasury Yield', agency: 'U.S. Treasury via FRED', freq: 'Daily', link: 'https://fred.stlouisfed.org/series/DGS10' },
      { series: 'FEDFUNDS',     label: 'Federal Funds Rate', agency: 'Federal Reserve via FRED', freq: 'Monthly', link: 'https://fred.stlouisfed.org/series/FEDFUNDS' },
      { series: 'CUUR0000SA0',  label: 'CPI-U All Items (YoY %)', agency: 'Bureau of Labor Statistics', freq: 'Monthly (mid-month)', link: 'https://www.bls.gov/cpi/' },
      { series: 'CES0000000001',label: 'U.S. Nonfarm Payrolls', agency: 'Bureau of Labor Statistics', freq: 'Monthly (first Friday)', link: 'https://www.bls.gov/ces/' },
      { series: 'LNS14000000',  label: 'U.S. Unemployment Rate', agency: 'Bureau of Labor Statistics', freq: 'Monthly (first Friday)', link: 'https://www.bls.gov/cps/' },
      { series: 'LASST060000000000003', label: 'California Unemployment Rate', agency: 'BLS / CA EDD', freq: 'Monthly (3-4 week lag)', link: 'https://www.bls.gov/lau/' },
    ];

    html += `<details class="re-sources-panel">
      <summary class="re-sources-summary">
        <span class="re-sources-icon">&#9432;</span>
        Data Sources &amp; Update Frequencies
        <span class="re-sources-chevron">&#9660;</span>
      </summary>
      <div class="re-sources-body">
        <table class="re-sources-table">
          <thead>
            <tr>
              <th>Series ID</th>
              <th>Metric</th>
              <th>Source Agency</th>
              <th>Update Frequency</th>
            </tr>
          </thead>
          <tbody>
            ${sourcesData.map(s => `
            <tr>
              <td class="re-src-series">${s.link ? `<a href="${s.link}" target="_blank" rel="noopener">${s.series}</a>` : s.series}</td>
              <td>${s.label}</td>
              <td>${s.agency}</td>
              <td>${s.freq}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <p class="re-sources-note">All data is fetched live from FRED (St. Louis Federal Reserve) and BLS Public API each time this tab loads. FRED data requires a free API key registered at <a href="https://fredaccount.stlouisfed.org/apikeys" target="_blank" rel="noopener">fredaccount.stlouisfed.org</a>. BLS data is publicly accessible without a key (25 requests/day per IP).</p>
      </div>
    </details>`;

    app.innerHTML = html;

    // Wire the Refresh button
    const refreshBtn = document.getElementById('re-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '⟳ Refreshing…';
        renderTab2();
      });
    }

    C.lineChart(document.getElementById('ch-rates'), {
      series: [
        { label: '30-Year Fixed', data: e.thirtyYr, color: STAN_COLOR },
        { label: '20-Year Fixed', data: e.twentyYr, color: '#7C3AED' },
        { label: '15-Year Fixed', data: e.fifteenYr, color: SJ_COLOR },
        { label: '10-Yr Treasury', data: e.tenYrTreas, color: '#6B7280', dash: '4,2' }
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

  // renderTab2 — fetches live data from tRPC proxy, falls back to static data.js
  async function renderTab2() {
    // Show skeleton while fetching
    app.innerHTML = `<div class="re-loading">
      <div class="re-loading-spinner"></div>
      <div class="re-loading-text">Fetching live data from FRED &amp; BLS…</div>
    </div>`;

    let liveData = null;
    let isLive = false;
    try {
      const resp = await fetch('/api/trpc/economic.getLiveData?batch=1&input=%7B%7D', {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      if (resp.ok) {
        const json = await resp.json();
        // tRPC batch response is an array; result is in [0].result.data
        // tRPC with superjson wraps data in result.data.json
        const raw = Array.isArray(json) ? json[0]?.result?.data : json?.result?.data;
        const data = raw?.json ?? raw;
        if (data && data.thirtyYr && data.thirtyYr.length > 0) {
          liveData = data;
          isLive = true;
        }
      }
    } catch (err) {
      console.warn('[Tab03] Live data fetch failed, using static fallback:', err);
    }

    if (liveData) {
      // Merge live data into the static economic object (keep caJobs from static)
      const e = {
        ...D.economic,
        thirtyYr:      liveData.thirtyYr,
        twentyYr:      liveData.twentyYr,
        fifteenYr:     liveData.fifteenYr,
        tenYrTreas:    liveData.tenYrTreas,
        fedFunds:      liveData.fedFunds,
        cpi:           liveData.cpi,
        jobs:          liveData.jobs,
        unemployment:  liveData.unemployment,
        caUnemployment: liveData.caUnemployment,
      };
      const m = liveData.months.length > 0 ? liveData.months : D.months;
      renderTab2WithData(e, m, true, liveData.lastUpdated, liveData.fromCache, liveData.cacheAgeMinutes);
    } else {
      renderTab2WithData(D.economic, D.months, false, null, false, null);
    }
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
  // ─── TAB 8: RENTAL MARKET ────────────────────────────────────────────────────
  async function renderTab7() {
    const cs = MIT_DATA.costar;
    const rc = MIT_DATA.rentComps;
    const fmtR = v => v != null ? '$' + Number(v).toLocaleString() : '—';
    const fmtP = v => v != null ? v.toFixed(1) + '%' : '—';
    const fmtN = v => v != null ? Number(v).toLocaleString() : '—';
    const fmtSF = v => v != null ? '$' + v.toFixed(2) + '/SF' : '—';
    const fmtM = v => v != null ? '$' + (v/1000000).toFixed(1) + 'M' : '—';
    const vacColor = v => v == null ? '#1A1A1A' : v >= 15 ? '#c0392b' : v >= 8 ? '#e67e22' : v >= 4 ? '#2980b9' : '#27ae60';
    const absArrow = v => v == null ? '—' : v > 0 ? '▲ +' + v : v < 0 ? '▼ ' + v : '→ 0';
    const absColor = v => v == null ? '#1A1A1A' : v > 0 ? '#27ae60' : v < 0 ? '#c0392b' : '#7f8c8d';

    // ── Section 1: Two-County Rental Snapshot ──
    const stanCo = cs.stanislaus.county;
    const sjCo   = cs.sanJoaquin.county;

    let html = sectionHeader('08', 'Rental Market Intelligence',
      'CoStar Multifamily + Rentometer Pro · April 28, 2026 · Stanislaus &amp; San Joaquin Counties');

    // County comparison KPI strip
    html += `<div class="rm-county-compare">
      <div class="rm-county-panel rm-stan">
        <div class="rm-county-label">STANISLAUS COUNTY</div>
        <div class="rm-county-kpis">
          <div class="rm-kpi"><div class="rm-kpi-l">Total Inventory</div><div class="rm-kpi-v">${fmtN(stanCo.inventory)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Vacancy Rate</div><div class="rm-kpi-v" style="color:${vacColor(stanCo.vacancyRate)}">${fmtP(stanCo.vacancyRate)}</div><div class="rm-kpi-s">Prior: ${fmtP(stanCo.vacancyPrior)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Vacant Units</div><div class="rm-kpi-v">${fmtN(stanCo.vacantUnits)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Mkt Rent / Unit</div><div class="rm-kpi-v">${fmtR(stanCo.mktRent)}</div><div class="rm-kpi-s">Prior: ${fmtR(stanCo.mktRentPrior)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Rent / SF</div><div class="rm-kpi-v">${fmtSF(stanCo.askingRentSF)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">12-Mo Absorption</div><div class="rm-kpi-v" style="color:${absColor(stanCo.absorption12mo)}">${absArrow(stanCo.absorption12mo)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Under Construction</div><div class="rm-kpi-v">${fmtN(stanCo.underConstruction)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Delivered 12 Mo</div><div class="rm-kpi-v">${fmtN(stanCo.delivered12mo)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Cap Rate</div><div class="rm-kpi-v">${stanCo.capRate != null ? stanCo.capRate.toFixed(1) + '%' : '—'}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Sale Price / Unit</div><div class="rm-kpi-v">${fmtR(stanCo.salePriceUnit)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Concession Rate</div><div class="rm-kpi-v">${stanCo.concessionRate != null ? stanCo.concessionRate.toFixed(1) + '%' : '—'}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Sales Volume</div><div class="rm-kpi-v">${fmtM(stanCo.salesVolume)}</div><div class="rm-kpi-s">${stanCo.transactions} transactions</div></div>
        </div>
        <div class="rm-br-strip">
          ${[['Studio', stanCo.studio], ['1BR', stanCo.br1], ['2BR', stanCo.br2], ['3BR', stanCo.br3]].map(([l,v]) =>
            `<div class="rm-br"><span class="rm-br-l">${l}</span><span class="rm-br-v">${fmtR(v)}</span></div>`).join('')}
        </div>
      </div>
      <div class="rm-county-panel rm-sj">
        <div class="rm-county-label">SAN JOAQUIN COUNTY</div>
        <div class="rm-county-kpis">
          <div class="rm-kpi"><div class="rm-kpi-l">Total Inventory</div><div class="rm-kpi-v">${fmtN(sjCo.inventory)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Vacancy Rate</div><div class="rm-kpi-v" style="color:${vacColor(sjCo.vacancyRate)}">${fmtP(sjCo.vacancyRate)}</div><div class="rm-kpi-s">Prior: ${fmtP(sjCo.vacancyPrior)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Vacant Units</div><div class="rm-kpi-v">${fmtN(sjCo.vacantUnits)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Mkt Rent / Unit</div><div class="rm-kpi-v">${fmtR(sjCo.mktRent)}</div><div class="rm-kpi-s">Prior: ${fmtR(sjCo.mktRentPrior)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Rent / SF</div><div class="rm-kpi-v">${fmtSF(sjCo.askingRentSF)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">12-Mo Absorption</div><div class="rm-kpi-v" style="color:${absColor(sjCo.absorption12mo)}">${absArrow(sjCo.absorption12mo)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Under Construction</div><div class="rm-kpi-v">${fmtN(sjCo.underConstruction)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Delivered 12 Mo</div><div class="rm-kpi-v">${fmtN(sjCo.delivered12mo)} units</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Cap Rate</div><div class="rm-kpi-v">${sjCo.capRate != null ? sjCo.capRate.toFixed(1) + '%' : '—'}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Sale Price / Unit</div><div class="rm-kpi-v">${fmtR(sjCo.salePriceUnit)}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Concession Rate</div><div class="rm-kpi-v">${sjCo.concessionRate != null ? sjCo.concessionRate.toFixed(1) + '%' : '—'}</div></div>
          <div class="rm-kpi"><div class="rm-kpi-l">Sales Volume</div><div class="rm-kpi-v">${fmtM(sjCo.salesVolume)}</div><div class="rm-kpi-s">${sjCo.transactions != null ? sjCo.transactions + ' transactions' : 'N/A'}</div></div>
        </div>
        <div class="rm-br-strip">
          ${[['Studio', sjCo.studio], ['1BR', sjCo.br1], ['2BR', sjCo.br2], ['3BR', sjCo.br3]].map(([l,v]) =>
            `<div class="rm-br"><span class="rm-br-l">${l}</span><span class="rm-br-v">${fmtR(v)}</span></div>`).join('')}
        </div>
      </div>
    </div>`;

    // ── Section 2: Cross-County Vacancy & Rent Comparison Chart ──
    html += `<div class="rm-section-title">Vacancy Rate by City — All 15 Markets</div>`;
    const allCities = [
      ...cs.stanislaus.cities.map(c => ({...c, county: 'stan'})),
      ...cs.sanJoaquin.cities.map(c => ({...c, county: 'sj'}))
    ];
    // Vacancy bar chart (SVG)
    const vacMax = Math.max(...allCities.map(c => c.vacancyRate || 0)) * 1.15;
    const barW = 36, barGap = 8, chartH = 180, labelH = 48;
    const totalW = allCities.length * (barW + barGap);
    let vacBars = '';
    allCities.forEach((c, i) => {
      const x = i * (barW + barGap);
      const barH = c.vacancyRate != null ? Math.round((c.vacancyRate / vacMax) * (chartH - 30)) : 0;
      const y = chartH - barH;
      const color = c.county === 'stan' ? '#B8542E' : '#3A5A7C';
      const priorH = c.vacancyPrior != null ? Math.round((c.vacancyPrior / vacMax) * (chartH - 30)) : 0;
      const priorY = chartH - priorH;
      vacBars += `<rect x="${x}" y="${priorY}" width="${barW}" height="${priorH}" fill="${color}" opacity="0.22" rx="0"/>`;
      vacBars += `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="${color}" opacity="0.85" rx="0"/>`;
      if (c.vacancyRate != null) vacBars += `<text x="${x + barW/2}" y="${y - 4}" text-anchor="middle" font-size="9" font-family="monospace" fill="${vacColor(c.vacancyRate)}" font-weight="700">${c.vacancyRate.toFixed(1)}%</text>`;
      // City label rotated
      vacBars += `<text x="${x + barW/2}" y="${chartH + 14}" text-anchor="end" font-size="9" font-family="sans-serif" fill="#52525B" transform="rotate(-40,${x + barW/2},${chartH + 14})">${c.city}</text>`;
    });
    // 5% reference line
    const refY = chartH - Math.round((5 / vacMax) * (chartH - 30));
    vacBars += `<line x1="0" y1="${refY}" x2="${totalW}" y2="${refY}" stroke="#e67e22" stroke-width="1" stroke-dasharray="4,3"/>`;
    vacBars += `<text x="${totalW - 2}" y="${refY - 3}" text-anchor="end" font-size="8" fill="#e67e22">5% threshold</text>`;
    html += `<div class="rm-chart-wrap"><div class="rm-chart-legend">
      <span class="rm-leg"><span style="background:#B8542E;opacity:0.85"></span>Stanislaus (current)</span>
      <span class="rm-leg"><span style="background:#B8542E;opacity:0.22"></span>Stanislaus (prior)</span>
      <span class="rm-leg"><span style="background:#3A5A7C;opacity:0.85"></span>San Joaquin (current)</span>
      <span class="rm-leg"><span style="background:#3A5A7C;opacity:0.22"></span>San Joaquin (prior)</span>
    </div>
    <svg viewBox="0 0 ${totalW} ${chartH + labelH}" style="width:100%;overflow:visible">${vacBars}</svg></div>`;

    // ── Section 3: Market Rent by City — 2BR Comparison ──
    html += `<div class="rm-section-title" style="margin-top:1.5rem">Market Rent by City — 2BR Apartment (CoStar) vs. 2BR Asking (Rentometer)</div>`;
    const rentCities = allCities.filter(c => c.br2 != null);
    const rentMax = Math.max(...rentCities.map(c => c.br2 || 0)) * 1.12;
    let rentBars = '';
    const rBarW = 38, rBarGap = 10;
    const rTotalW = rentCities.length * (rBarW + rBarGap);
    rentCities.forEach((c, i) => {
      const x = i * (rBarW + rBarGap);
      const barH = Math.round((c.br2 / rentMax) * (chartH - 30));
      const y = chartH - barH;
      const color = c.county === 'stan' ? '#B8542E' : '#3A5A7C';
      // CoStar bar
      rentBars += `<rect x="${x}" y="${y}" width="${rBarW}" height="${barH}" fill="${color}" opacity="0.85" rx="0"/>`;
      rentBars += `<text x="${x + rBarW/2}" y="${y - 4}" text-anchor="middle" font-size="9" font-family="monospace" fill="${color}" font-weight="700">$${(c.br2/1000).toFixed(1)}K</text>`;
      rentBars += `<text x="${x + rBarW/2}" y="${chartH + 14}" text-anchor="end" font-size="9" font-family="sans-serif" fill="#52525B" transform="rotate(-40,${x + rBarW/2},${chartH + 14})">${c.city}</text>`;
    });
    html += `<div class="rm-chart-wrap"><svg viewBox="0 0 ${rTotalW} ${chartH + labelH}" style="width:100%;overflow:visible">${rentBars}</svg></div>`;

    // ── Section 4: Full City Table — All Metrics ──
    html += `<div class="rm-section-title" style="margin-top:1.5rem">All-City Rental Fundamentals — CoStar + Rentometer</div>`;
    const tableRows = allCities.map(c => {
      // Get Rentometer 2BR apt median if available
      const rcCounty = c.county === 'stan' ? rc.stanislaus : rc.sanJoaquin;
      const rcCity = rcCounty ? rcCounty.find(x => x.name === c.city) : null;
      const rcApt2br = rcCity && rcCity.apartment && rcCity.apartment['2BR'] ? rcCity.apartment['2BR'].median : null;
      const rcHouse2br = rcCity && rcCity.house && rcCity.house['2BR'] ? rcCity.house['2BR'].median : null;
      const gap = rcApt2br && rcHouse2br ? rcHouse2br - rcApt2br : null;
      const gapHtml = gap != null ? `<span style="color:${gap > 0 ? '#2980b9' : '#c0392b'};font-weight:700">${gap > 0 ? '+' : ''}$${gap}</span>` : '—';
      const rentChg = c.mktRentPrior ? ((c.mktRent - c.mktRentPrior) / c.mktRentPrior * 100) : null;
      const rentChgHtml = rentChg != null ? `<span style="font-size:0.72em;color:${rentChg >= 0 ? '#27ae60' : '#c0392b'}">${rentChg >= 0 ? '+' : ''}${rentChg.toFixed(1)}%</span>` : '';
      const countyBadge = c.county === 'stan'
        ? `<span style="font-size:0.6em;background:#B8542E;color:#fff;padding:1px 5px;margin-left:4px">STAN</span>`
        : `<span style="font-size:0.6em;background:#3A5A7C;color:#fff;padding:1px 5px;margin-left:4px">SJ</span>`;
      return `<tr>
        <td><strong>${c.city}</strong>${countyBadge}</td>
        <td>${fmtN(c.inventory)}</td>
        <td style="color:${vacColor(c.vacancyRate)};font-weight:700">${fmtP(c.vacancyRate)}</td>
        <td>${fmtN(c.vacantUnits)}</td>
        <td style="color:${absColor(c.absorption12mo)};font-weight:700">${absArrow(c.absorption12mo)}</td>
        <td>${fmtR(c.mktRent)} ${rentChgHtml}</td>
        <td>${fmtSF(c.askingRentSF)}</td>
        <td>${c.br1 != null ? fmtR(c.br1) : '—'}</td>
        <td>${c.br2 != null ? fmtR(c.br2) : '—'}</td>
        <td>${c.br3 != null ? fmtR(c.br3) : '—'}</td>
        <td>${rcApt2br != null ? fmtR(rcApt2br) : '—'}</td>
        <td>${rcHouse2br != null ? fmtR(rcHouse2br) : '—'}</td>
        <td>${gapHtml}</td>
        <td>${c.capRate != null ? c.capRate.toFixed(1) + '%' : '—'}</td>
        <td>${fmtR(c.salePriceUnit)}</td>
        <td>${fmtN(c.underConstruction)}</td>
        <td class="cs-note-cell" title="${(c.note||'').replace(/"/g,"'")}">${c.note ? '📋' : ''}</td>
      </tr>`;
    }).join('');

    html += `<div class="cs-table-wrap">
      <table class="rc-table cs-table">
        <thead><tr>
          <th>City</th>
          <th>Inventory</th>
          <th>Vacancy %</th>
          <th>Vacant Units</th>
          <th>12-Mo Abs.</th>
          <th>Mkt Rent/Unit</th>
          <th>Rent/SF</th>
          <th>1BR (CoStar)</th>
          <th>2BR (CoStar)</th>
          <th>3BR (CoStar)</th>
          <th>2BR Apt (Rentometer)</th>
          <th>2BR House (Rentometer)</th>
          <th>House vs. Apt Gap</th>
          <th>Cap Rate</th>
          <th>Sale $/Unit</th>
          <th>Under Const.</th>
          <th>Notes</th>
        </tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>`;

    // ── Section 5: Investor Highlights ──
    // Auto-compute top cap rate, tightest vacancy, highest rent growth
    const sortedCap = [...allCities].filter(c => c.capRate).sort((a,b) => b.capRate - a.capRate).slice(0, 3);
    const sortedVac = [...allCities].filter(c => c.vacancyRate != null && c.vacancyRate < 20).sort((a,b) => a.vacancyRate - b.vacancyRate).slice(0, 3);
    const sortedRentChg = [...allCities].filter(c => c.mktRent && c.mktRentPrior).sort((a,b) => (b.mktRent/b.mktRentPrior) - (a.mktRent/a.mktRentPrior)).slice(0, 3);

    html += `<div class="rm-section-title" style="margin-top:1.5rem">Investor Highlights — Auto-Computed from Live Data</div>`;
    html += `<div class="rm-highlights">
      <div class="rm-hl-panel">
        <div class="rm-hl-title">🏆 Top Cap Rate Markets</div>
        ${sortedCap.map((c,i) => `<div class="rm-hl-row"><span class="rm-hl-rank">#${i+1}</span><span class="rm-hl-city">${c.city}</span><span class="rm-hl-val" style="color:#27ae60">${c.capRate.toFixed(1)}% cap</span><span class="rm-hl-rent">${fmtR(c.mktRent)}/unit</span></div>`).join('')}
      </div>
      <div class="rm-hl-panel">
        <div class="rm-hl-title">🔒 Tightest Vacancy Markets</div>
        ${sortedVac.map((c,i) => `<div class="rm-hl-row"><span class="rm-hl-rank">#${i+1}</span><span class="rm-hl-city">${c.city}</span><span class="rm-hl-val" style="color:#27ae60">${c.vacancyRate.toFixed(1)}% vacant</span><span class="rm-hl-rent">${fmtN(c.vacantUnits)} units avail.</span></div>`).join('')}
      </div>
      <div class="rm-hl-panel">
        <div class="rm-hl-title">📈 Strongest Rent Growth</div>
        ${sortedRentChg.map((c,i) => { const chg = ((c.mktRent - c.mktRentPrior)/c.mktRentPrior*100); return `<div class="rm-hl-row"><span class="rm-hl-rank">#${i+1}</span><span class="rm-hl-city">${c.city}</span><span class="rm-hl-val" style="color:${chg>=0?'#27ae60':'#c0392b'}">${chg>=0?'+':''}${chg.toFixed(1)}% YoY</span><span class="rm-hl-rent">${fmtR(c.mktRent)}/unit</span></div>`; }).join('')}
      </div>
    </div>`;

    // ── Section 6: Zillow ZRI Benchmark ──
    let zriData = null;
    try {
      const zriResp = await fetch('/api/trpc/zillow.getZri?batch=1&input=%7B%7D', { credentials: 'include' });
      if (zriResp.ok) {
        const zriJson = await zriResp.json();
        const zriRaw = Array.isArray(zriJson) ? zriJson[0]?.result?.data : zriJson?.result?.data;
        const zriParsed = zriRaw?.json ?? zriRaw;
        if (zriParsed && zriParsed.months && zriParsed.months.length > 0) {
          zriData = zriParsed;
        }
      }
    } catch (err) {
      console.warn('[Tab08] ZRI fetch failed, skipping chart:', err);
    }

    if (zriData) {
      html += `<div class="rm-section-title" style="margin-top:1.5rem">Zillow Observed Rent Index (ZRI) — County Benchmark <span class="re-live-badge" style="font-size:10px;padding:1px 6px">&#9679; LIVE</span></div>`;
      html += `<div class="chart-panel" style="margin-bottom:1.5rem">
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:${STAN_COLOR}"></span>Stanislaus ZRI</span>
          <span class="legend-item"><span class="legend-dot" style="background:${SJ_COLOR}"></span>San Joaquin ZRI</span>
          <span class="legend-item" style="color:#888;font-size:10px">Median asking rent, all home types &middot; Zillow Research</span>
        </div>
        <div class="chart-wrap" id="ch-zri" style="height:180px"></div>
      </div>`;
    }

    html += `<div class="rc-footer-note" style="margin-top:1rem">
      <strong>Sources:</strong> CoStar Multifamily Analytics (pulled April 28, 2026) · Rentometer Pro API (pulled April 28, 2026) ·
      Vacancy color coding: <span style="color:#27ae60">■</span> &lt;4% (Very Tight) &nbsp;
      <span style="color:#2980b9">■</span> 4–8% (Normal) &nbsp;
      <span style="color:#e67e22">■</span> 8–15% (Elevated) &nbsp;
      <span style="color:#c0392b">■</span> &gt;15% (Lease-Up / Distressed) ·
      Lathrop (22.7%) and Mountain House (27.7%) are active lease-up markets with new deliveries — not distressed.
    </div>`;

    app.innerHTML = html;

    if (zriData && document.getElementById('ch-zri')) {
      C.lineChart(document.getElementById('ch-zri'), {
        series: [
          { label: 'Stanislaus ZRI', data: zriData.stanislaus, color: STAN_COLOR },
          { label: 'San Joaquin ZRI', data: zriData.sanJoaquin, color: SJ_COLOR }
        ], fmt: '$', height: 165, months: zriData.months
      });
    }
  }

  // ─── TAB 09: MULTIFAMILY TRANSACTION TRENDS ─────────────────────────────────
  function renderTab8() {
    const d = MIT_DATA.mfTransactions;
    const stan = d.stanislaus;
    const sj   = d.sanJoaquin;
    const dm   = d.debtMaturity;
    const yrs  = d.years;

    const fmtM = v => v != null ? '$' + v + 'M' : '—';
    const fmtK = v => v != null ? '$' + Math.round(v/1000) + 'K' : '—';
    const fmtP = v => v != null ? v.toFixed(1) + '%' : '—';
    const fmtN = v => v != null ? v.toLocaleString() : '—';
    const fmtB = v => '$' + v + 'B';

    let html = sectionHeader('09', 'Multifamily Transaction Trends',
      'CoStar Multifamily Analytics · 7-Year History (2020–2026) · Loan Maturity Wall 2026–2028');

    // ── Section 1: County KPI Comparison ──
    html += `<div class="mft-county-strip">
      <div class="mft-county-card mft-stan">
        <div class="mft-county-name">STANISLAUS COUNTY</div>
        <div class="mft-county-kpis">
          <div class="mft-kpi"><div class="mft-kl">Sales Volume (TTM)</div><div class="mft-kv">${fmtM(stan.currentKPIs.salesVolumeTTM)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Transactions (TTM)</div><div class="mft-kv">${stan.currentKPIs.transactionsTTM}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Mkt Sale Price/Unit</div><div class="mft-kv">${fmtK(stan.currentKPIs.mktSalePriceUnit)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Asking Price/Unit</div><div class="mft-kv">${fmtK(stan.currentKPIs.askingPriceUnit)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Sale-to-Ask Diff</div><div class="mft-kv" style="color:#c0392b">${stan.currentKPIs.saleToAskDiff}%</div></div>
          <div class="mft-kpi"><div class="mft-kl">Market Cap Rate</div><div class="mft-kv" style="color:#27ae60">${fmtP(stan.currentKPIs.mktCapRate)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Months to Sale</div><div class="mft-kv">${stan.currentKPIs.monthsToSale}</div></div>
          <div class="mft-kpi"><div class="mft-kl">For Sale Listings</div><div class="mft-kv">${stan.currentKPIs.forSaleListings}</div></div>
          <div class="mft-kpi"><div class="mft-kl">For Sale Units</div><div class="mft-kv">${fmtN(stan.currentKPIs.forSaleUnits)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Vacancy Rate</div><div class="mft-kv">${fmtP(stan.currentKPIs.vacancy)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Inventory Units</div><div class="mft-kv">${fmtN(stan.currentKPIs.inventory)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Under Construction</div><div class="mft-kv">${fmtN(stan.currentKPIs.underConstr)}</div></div>
        </div>
      </div>
      <div class="mft-county-card mft-sj">
        <div class="mft-county-name">SAN JOAQUIN COUNTY</div>
        <div class="mft-county-kpis">
          <div class="mft-kpi"><div class="mft-kl">Sales Volume (TTM)</div><div class="mft-kv">${fmtM(sj.currentKPIs.salesVolumeTTM)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Transactions (TTM)</div><div class="mft-kv">${sj.currentKPIs.transactionsTTM}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Mkt Sale Price/Unit</div><div class="mft-kv">${fmtK(sj.currentKPIs.mktSalePriceUnit)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Asking Price/Unit</div><div class="mft-kv">${fmtK(sj.currentKPIs.askingPriceUnit)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Sale-to-Ask Diff</div><div class="mft-kv" style="color:#c0392b">${sj.currentKPIs.saleToAskDiff}%</div></div>
          <div class="mft-kpi"><div class="mft-kl">Market Cap Rate</div><div class="mft-kv" style="color:#27ae60">${fmtP(sj.currentKPIs.mktCapRate)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Months to Sale</div><div class="mft-kv">${sj.currentKPIs.monthsToSale}</div></div>
          <div class="mft-kpi"><div class="mft-kl">For Sale Listings</div><div class="mft-kv">${sj.currentKPIs.forSaleListings}</div></div>
          <div class="mft-kpi"><div class="mft-kl">For Sale Units</div><div class="mft-kv">${fmtN(sj.currentKPIs.forSaleUnits)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Vacancy Rate</div><div class="mft-kv">${fmtP(sj.currentKPIs.vacancy)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Inventory Units</div><div class="mft-kv">${fmtN(sj.currentKPIs.inventory)}</div></div>
          <div class="mft-kpi"><div class="mft-kl">Under Construction</div><div class="mft-kv">${fmtN(sj.currentKPIs.underConstr)}</div></div>
        </div>
      </div>
    </div>`;

    // ── Section 2: 7-Year Trend Charts ──
    html += `<div class="mft-section-title">7-Year Transaction History (2020–2026) — CoStar Data</div>`;
    html += `<div class="mft-charts-grid">`;

    // Chart helper: dual-county bar chart
    function dualBarChart(title, stanVals, sjVals, fmtFn, unit) {
      const maxVal = Math.max(...stanVals, ...sjVals);
      const barW = 18; const gap = 3; const groupW = barW*2+gap+12; const padL=48; const padB=28; const padT=16;
      const chartW = yrs.length * groupW + padL + 16;
      const chartH = 140;
      const scale = v => v != null ? ((chartH - padB - padT) * v / maxVal) : 0;

      let bars = '';
      yrs.forEach((yr, i) => {
        const x = padL + i * groupW;
        const sv = stanVals[i]; const jv = sjVals[i];
        const sh = scale(sv); const jh = scale(jv);
        bars += `<rect x="${x}" y="${chartH-padB-sh}" width="${barW}" height="${sh}" fill="#B8542E" opacity="0.85"/>`;
        bars += `<rect x="${x+barW+gap}" y="${chartH-padB-jh}" width="${barW}" height="${jh}" fill="#3A5A7C" opacity="0.85"/>`;
        bars += `<text x="${x+barW}" y="${chartH-padB+12}" text-anchor="middle" font-size="8" fill="#666">${yr}</text>`;
        if (sv != null) bars += `<text x="${x+barW/2}" y="${chartH-padB-sh-3}" text-anchor="middle" font-size="7" fill="#B8542E">${fmtFn(sv)}</text>`;
        if (jv != null) bars += `<text x="${x+barW+gap+barW/2}" y="${chartH-padB-jh-3}" text-anchor="middle" font-size="7" fill="#3A5A7C">${fmtFn(jv)}</text>`;
      });

      // Y axis
      let yAxis = '';
      for (let t=0; t<=4; t++) {
        const yv = maxVal * t / 4;
        const yp = chartH - padB - scale(yv);
        yAxis += `<line x1="${padL-4}" y1="${yp}" x2="${chartW-8}" y2="${yp}" stroke="#e8e0d0" stroke-width="0.5"/>`;
        yAxis += `<text x="${padL-6}" y="${yp+3}" text-anchor="end" font-size="7" fill="#999">${fmtFn(yv)}</text>`;
      }

      return `<div class="mft-chart-box">
        <div class="mft-chart-title">${title}</div>
        <svg width="100%" viewBox="0 0 ${chartW} ${chartH}" preserveAspectRatio="xMidYMid meet">
          ${yAxis}${bars}
          <line x1="${padL}" y1="${chartH-padB}" x2="${chartW-8}" y2="${chartH-padB}" stroke="#8B7355" stroke-width="1"/>
        </svg>
        <div class="mft-chart-legend"><span style="color:#B8542E">■</span> Stanislaus &nbsp;<span style="color:#3A5A7C">■</span> San Joaquin</div>
      </div>`;
    }

    // Chart helper: dual-county line chart
    function dualLineChart(title, stanVals, sjVals, fmtFn) {
      const allVals = [...stanVals, ...sjVals].filter(v => v != null);
      const minVal = Math.min(...allVals); const maxVal = Math.max(...allVals);
      const range = maxVal - minVal || 1;
      const padL=48; const padB=28; const padT=16; const chartH=140;
      const chartW = yrs.length * 60 + padL + 16;
      const scaleY = v => padT + (chartH - padB - padT) * (1 - (v - minVal) / range);
      const scaleX = i => padL + i * ((chartW - padL - 16) / (yrs.length - 1));

      const linePoints = (vals, col) => {
        const pts = vals.map((v,i) => v != null ? `${scaleX(i)},${scaleY(v)}` : null).filter(Boolean);
        return `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2"/>
          ${vals.map((v,i) => v != null ? `<circle cx="${scaleX(i)}" cy="${scaleY(v)}" r="3" fill="${col}"/><text x="${scaleX(i)}" y="${scaleY(v)-6}" text-anchor="middle" font-size="7" fill="${col}">${fmtFn(v)}</text>` : '').join('')}`;
      };

      let yAxis = '';
      for (let t=0; t<=4; t++) {
        const yv = minVal + range * t / 4;
        const yp = scaleY(yv);
        yAxis += `<line x1="${padL-4}" y1="${yp}" x2="${chartW-8}" y2="${yp}" stroke="#e8e0d0" stroke-width="0.5"/>`;
        yAxis += `<text x="${padL-6}" y="${yp+3}" text-anchor="end" font-size="7" fill="#999">${fmtFn(yv)}</text>`;
      }
      const xLabels = yrs.map((yr,i) => `<text x="${scaleX(i)}" y="${chartH-padB+12}" text-anchor="middle" font-size="8" fill="#666">${yr}</text>`).join('');

      return `<div class="mft-chart-box">
        <div class="mft-chart-title">${title}</div>
        <svg width="100%" viewBox="0 0 ${chartW} ${chartH}" preserveAspectRatio="xMidYMid meet">
          ${yAxis}${xLabels}
          ${linePoints(stanVals, '#B8542E')}
          ${linePoints(sjVals, '#3A5A7C')}
          <line x1="${padL}" y1="${chartH-padB}" x2="${chartW-8}" y2="${chartH-padB}" stroke="#8B7355" stroke-width="1"/>
        </svg>
        <div class="mft-chart-legend"><span style="color:#B8542E">■</span> Stanislaus &nbsp;<span style="color:#3A5A7C">■</span> San Joaquin</div>
      </div>`;
    }

    html += dualBarChart('Sales Volume ($M)', stan.salesVolume, sj.salesVolume, v => '$'+Math.round(v)+'M', '$M');
    html += dualBarChart('Transaction Count', stan.transactions, sj.transactions, v => Math.round(v), '');
    html += dualLineChart('Cap Rate (%)', stan.capRate, sj.capRate, v => v.toFixed(1)+'%');
    html += dualLineChart('Market Sale Price / Unit', stan.salePricePerUnit, sj.salePricePerUnit, v => '$'+Math.round(v/1000)+'K');
    html += dualLineChart('Market Rent / Unit', stan.mktRentUnit, sj.mktRentUnit, v => '$'+Math.round(v));
    html += dualLineChart('Rent Growth YoY (%)', stan.rentGrowth, sj.rentGrowth, v => v.toFixed(1)+'%');
    html += `</div>`;

    // ── Section 3: Loan Maturity Wall ──
    html += `<div class="mft-section-title" style="margin-top:2rem">National CRE Loan Maturity Wall — 2023–2028</div>`;
    html += `<div class="mft-debt-grid">`;

    // Maturity wall bar chart
    const dmYrs = dm.national.years;
    const dmCRE = dm.national.totalCRE;
    const dmMF  = dm.national.multifamily;
    const dmMax = Math.max(...dmCRE);
    const dmW = dmYrs.length * 80 + 60;
    const dmH = 160;
    const dmScale = v => (dmH - 50) * v / dmMax;

    let dmBars = '';
    dmYrs.forEach((yr, i) => {
      const x = 48 + i * 80;
      const cre = dmCRE[i]; const mf = dmMF[i];
      const creH = dmScale(cre); const mfH = dmScale(mf);
      const isHighlight = yr >= 2026 && yr <= 2027;
      dmBars += `<rect x="${x}" y="${dmH-40-creH}" width="32" height="${creH}" fill="${isHighlight ? '#c0392b' : '#8B7355'}" opacity="0.7"/>`;
      dmBars += `<rect x="${x}" y="${dmH-40-mfH}" width="32" height="${mfH}" fill="${isHighlight ? '#e74c3c' : '#B8542E'}" opacity="0.9"/>`;
      dmBars += `<text x="${x+16}" y="${dmH-40+14}" text-anchor="middle" font-size="9" fill="#333" font-weight="${isHighlight?'bold':'normal'}">${yr}</text>`;
      dmBars += `<text x="${x+16}" y="${dmH-40-creH-4}" text-anchor="middle" font-size="8" fill="${isHighlight?'#c0392b':'#666'}">${fmtB(cre)}</text>`;
    });
    // Y axis gridlines
    let dmAxis = '';
    [0,250,500,750,1000].forEach(v => {
      const yp = dmH - 40 - dmScale(v);
      dmAxis += `<line x1="44" y1="${yp}" x2="${dmW-8}" y2="${yp}" stroke="#e8e0d0" stroke-width="0.5"/>`;
      dmAxis += `<text x="42" y="${yp+3}" text-anchor="end" font-size="7" fill="#999">${fmtB(v)}</text>`;
    });

    html += `<div class="mft-debt-chart">
      <div class="mft-chart-title">Total CRE Maturities by Year (All Property Types)</div>
      <svg width="100%" viewBox="0 0 ${dmW} ${dmH}" preserveAspectRatio="xMidYMid meet">
        ${dmAxis}${dmBars}
        <line x1="44" y1="${dmH-40}" x2="${dmW-8}" y2="${dmH-40}" stroke="#8B7355" stroke-width="1"/>
        <text x="${dmW/2}" y="${dmH-4}" text-anchor="middle" font-size="8" fill="#999">Source: Mortgage Bankers Association / Kaplan Group, 2026</text>
      </svg>
      <div class="mft-chart-legend"><span style="color:#c0392b">■</span> 2026–2027 Peak Pressure &nbsp;<span style="color:#B8542E">■</span> Multifamily Portion &nbsp;<span style="color:#8B7355">■</span> Total CRE</div>
    </div>`;

    // Key stats callout cards
    html += `<div class="mft-stat-cards">`;
    dm.keyStats.forEach(s => {
      html += `<div class="mft-stat-card"><div class="mft-stat-val">${s.value}</div><div class="mft-stat-lbl">${s.label}</div><div class="mft-stat-sub">${s.sub}</div></div>`;
    });
    html += `</div>`;
    html += `</div>`; // end mft-debt-grid

    // ── Section 4: Delinquency Rates by Lender Type ──
    html += `<div class="mft-section-title" style="margin-top:1.5rem">Delinquency Rates by Lender Type (Q1 2026)</div>`;
    html += `<div class="mft-delinq-grid">`;
    dm.delinquency.forEach(d => {
      const barPct = Math.min(d.rate / 8 * 100, 100);
      const col = d.rate > 5 ? '#c0392b' : d.rate > 2 ? '#e67e22' : '#27ae60';
      html += `<div class="mft-delinq-row">
        <div class="mft-delinq-lender">${d.lender}</div>
        <div class="mft-delinq-bar-wrap"><div class="mft-delinq-bar" style="width:${barPct}%;background:${col}"></div></div>
        <div class="mft-delinq-rate" style="color:${col}">${d.rate.toFixed(2)}%</div>
        <div class="mft-delinq-note">${d.note}</div>
      </div>`;
    });
    html += `</div>`;

    // ── Section 5: Loan Reset Risk Cohorts ──
    html += `<div class="mft-section-title" style="margin-top:1.5rem">Loan Reset Risk Cohorts — Central Valley Exposure</div>`;
    html += `<div class="mft-table-wrap"><table class="mft-table">`;
    html += `<thead><tr><th>Acquisition Vintage</th><th>Loan Type</th><th>Reset Year</th><th>Risk Level</th><th>Key Issue</th></tr></thead><tbody>`;
    dm.resetCohorts.forEach(c => {
      const riskCol = c.riskLevel === 'HIGH' ? '#c0392b' : c.riskLevel === 'MEDIUM' ? '#e67e22' : '#27ae60';
      html += `<tr>
        <td><strong>${c.vintage}</strong></td>
        <td>${c.loanType}</td>
        <td><strong>${c.resetYear}</strong></td>
        <td><span class="mft-risk-pill" style="background:${riskCol}">${c.riskLevel}</span></td>
        <td>${c.note}</td>
      </tr>`;
    });
    html += `</tbody></table></div>`;

    // ── Section 6: Central Valley Cap Rate Advantage ──
    html += `<div class="mft-section-title" style="margin-top:1.5rem">Central Valley Cap Rate Advantage vs. Coastal CA</div>`;
    const cv = dm.centralValley;
    html += `<div class="mft-cv-grid">
      <div class="mft-cv-card mft-cv-sj">
        <div class="mft-cv-label">San Joaquin County</div>
        <div class="mft-cv-rate">${cv.sanJoaquinCapRate.toFixed(1)}%</div>
        <div class="mft-cv-sub">Cap Rate</div>
        <div class="mft-cv-badge mft-cv-positive">✓ Positive Leverage</div>
        <div class="mft-cv-note">Cap rate exceeds typical debt cost (5.5–6.5%). Positive leverage available for well-underwritten deals.</div>
      </div>
      <div class="mft-cv-card mft-cv-stan">
        <div class="mft-cv-label">Stanislaus County</div>
        <div class="mft-cv-rate">${cv.stanislausCapRate.toFixed(1)}%</div>
        <div class="mft-cv-sub">Cap Rate</div>
        <div class="mft-cv-badge mft-cv-borderline">⚠ Borderline</div>
        <div class="mft-cv-note">Cap rate approximately equals debt cost. Deals require strong rent growth assumptions or value-add execution.</div>
      </div>
      <div class="mft-cv-card mft-cv-coastal">
        <div class="mft-cv-label">Coastal California</div>
        <div class="mft-cv-rate">${cv.coastalCACapRate.toFixed(1)}%</div>
        <div class="mft-cv-sub">Cap Rate (avg)</div>
        <div class="mft-cv-badge mft-cv-negative">✗ Negative Leverage</div>
        <div class="mft-cv-note">Cap rate below debt cost. Most coastal CA multifamily deals face negative leverage — primary driver of distress.</div>
      </div>
      <div class="mft-cv-card mft-cv-debt">
        <div class="mft-cv-label">Current Debt Cost</div>
        <div class="mft-cv-rate">${cv.debtCostRange}</div>
        <div class="mft-cv-sub">Typical Refi Rate Range</div>
        <div class="mft-cv-badge" style="background:#555;color:#fff">Reference</div>
        <div class="mft-cv-note">Properties underwritten at 2.5–3.5% (2021) now refinancing 200–350 bps higher. Central Valley's higher cap rates provide critical buffer.</div>
      </div>
    </div>`;


    // ─── DISTRESSED DEAL OPPORTUNITY SCREENER ─────────────────────────────────
    const sc = MIT_DATA.distressedScreener;
    const debtCost = sc.debtCostMid;

    const scored = sc.cities.map(c => {
      let score = 0;
      // 1. Leverage Gap
      const gap = c.capRate - debtCost;
      if (gap >= 1.5) score += 20;
      else if (gap >= 0.5) score += 14;
      else if (gap >= 0) score += 8;
      else if (gap >= -0.5) score += 4;
      else score += 0;
      // 2. Vacancy Trend
      const vacDelta = c.vacancyRate - c.vacancyPrior;
      if (vacDelta >= 2.0) score += 20;
      else if (vacDelta >= 1.0) score += 14;
      else if (vacDelta >= 0.3) score += 8;
      else score += 2;
      // 3. Absorption
      if (c.absorption12mo < -50) score += 20;
      else if (c.absorption12mo < -10) score += 12;
      else if (c.absorption12mo < 0) score += 6;
      else score += 0;
      // 4. Loan Vintage Risk
      if (c.loanVintageRisk === 'HIGH') score += 20;
      else if (c.loanVintageRisk === 'MEDIUM') score += 10;
      else score += 0;
      // 5. Supply Pressure
      const pipelinePct = c.underConstr / c.inventory * 100;
      if (pipelinePct >= 5) score += 20;
      else if (pipelinePct >= 2) score += 10;
      else score += 0;

      let tier, tierClass;
      if (score >= sc.scoreThresholds.strong) { tier = 'STRONG OPPORTUNITY'; tierClass = 'dds-tier-strong'; }
      else if (score >= sc.scoreThresholds.monitor) { tier = 'MONITOR'; tierClass = 'dds-tier-monitor'; }
      else { tier = 'STABLE / PASS'; tierClass = 'dds-tier-stable'; }

      return { ...c, score, tier, tierClass, leverageGap: gap, vacancyDelta: vacDelta, pipelinePctVal: pipelinePct };
    });

    scored.sort((a, b) => b.score - a.score);
    const strong = scored.filter(c => c.tier === 'STRONG OPPORTUNITY');
    const monitor = scored.filter(c => c.tier === 'MONITOR');
    const stable = scored.filter(c => c.tier === 'STABLE / PASS');

    function scoreBar(score) {
      const pct = Math.round(score);
      const color = score >= sc.scoreThresholds.strong ? '#c0392b' : score >= sc.scoreThresholds.monitor ? '#e67e22' : '#27ae60';
      return `<div class="dds-score-bar-wrap"><div class="dds-score-bar" style="width:${pct}%;background:${color}"></div></div>`;
    }
    function leverageBadge(gap) {
      if (gap >= 0.5) return `<span class="dds-badge dds-badge-green">+${gap.toFixed(1)}% Positive</span>`;
      if (gap >= 0) return `<span class="dds-badge dds-badge-yellow">${gap.toFixed(1)}% Breakeven</span>`;
      return `<span class="dds-badge dds-badge-red">${gap.toFixed(1)}% Negative</span>`;
    }
    function vintageChip(risk) {
      const cls = risk === 'HIGH' ? 'dds-chip-red' : risk === 'MEDIUM' ? 'dds-chip-yellow' : 'dds-chip-green';
      return `<span class="dds-chip ${cls}">${risk}</span>`;
    }
    function cityRows(list) {
      return list.map(c => `
        <tr class="dds-row">
          <td><strong>${c.city}</strong><br><span class="dds-county-tag">${c.county === 'Stanislaus' ? 'STAN' : 'SJ'}</span></td>
          <td class="dds-score-cell">
            <span class="dds-score-num">${c.score}</span>/100
            ${scoreBar(c.score)}
          </td>
          <td><span class="${c.tierClass} dds-tier-pill">${c.tier}</span></td>
          <td>${c.capRate.toFixed(1)}%</td>
          <td>${leverageBadge(c.leverageGap)}</td>
          <td>${c.vacancyRate.toFixed(1)}% <span class="${c.vacancyDelta >= 1 ? 'dds-up' : c.vacancyDelta <= -0.5 ? 'dds-down' : 'dds-flat'}">${c.vacancyDelta >= 0 ? '▲' : '▼'}${Math.abs(c.vacancyDelta).toFixed(1)}pp</span></td>
          <td><span class="${c.absorption12mo < 0 ? 'dds-up' : 'dds-down'}">${c.absorption12mo < 0 ? '▼' : '▲'}${Math.abs(c.absorption12mo)}</span></td>
          <td>${vintageChip(c.loanVintageRisk)}</td>
          <td>$${(c.salePriceUnit/1000).toFixed(0)}K</td>
          <td class="dds-notes">${c.notes}</td>
        </tr>`).join('');
    }
    function tierTable(list) {
      return `<div class="mft-table-wrap">
        <table class="mft-table dds-table">
          <thead><tr>
            <th>City</th><th>Score</th><th>Tier</th><th>Cap Rate</th><th>Leverage Gap</th>
            <th>Vacancy</th><th>12-Mo Abs.</th><th>Vintage Risk</th><th>Sale $/Unit</th><th>Key Issue</th>
          </tr></thead>
          <tbody>${cityRows(list)}</tbody>
        </table>
      </div>`;
    }

    html += `
    <div class="mft-section-title" style="margin-top:2rem">🎯 DISTRESSED DEAL OPPORTUNITY SCREENER — AUTO-COMPUTED</div>

    <div class="dds-legend">
      <div class="dds-legend-item"><span class="dds-tier-strong dds-tier-pill">STRONG OPPORTUNITY</span> Score ≥60 — Negative leverage likely, motivated sellers probable, acquisition window open</div>
      <div class="dds-legend-item"><span class="dds-tier-monitor dds-tier-pill">MONITOR</span> Score 35–59 — Stress building, watch for price reductions in next 6–12 months</div>
      <div class="dds-legend-item"><span class="dds-tier-stable dds-tier-pill">STABLE / PASS</span> Score &lt;35 — Fundamentals intact, limited distress signal</div>
    </div>

    <div class="dds-scoring-explainer">
      <strong>Scoring Model (100 pts):</strong>
      Leverage Gap vs. 6.0% Debt Cost (20 pts) +
      Vacancy Trend YoY (20 pts) +
      12-Mo Absorption (20 pts) +
      Loan Vintage Risk 2021–22 (20 pts) +
      Supply Pipeline % (20 pts)
    </div>

    ${strong.length > 0 ? `<div class="dds-tier-header dds-tier-header-strong">🔴 STRONG OPPORTUNITY — ${strong.length} Market${strong.length > 1 ? 's' : ''}</div>${tierTable(strong)}` : ''}
    ${monitor.length > 0 ? `<div class="dds-tier-header dds-tier-header-monitor">🟠 MONITOR — ${monitor.length} Market${monitor.length > 1 ? 's' : ''}</div>${tierTable(monitor)}` : ''}
    ${stable.length > 0 ? `<div class="dds-tier-header dds-tier-header-stable">🟢 STABLE / PASS — ${stable.length} Market${stable.length > 1 ? 's' : ''}</div>${tierTable(stable)}` : ''}

    <div class="dds-advisory">
      <div class="dds-advisory-title">📋 WHAT THIS MEANS FOR THE DEL REAL GROUP</div>
      <div class="dds-advisory-body">
        <p><strong>Top Acquisition Targets:</strong> ${scored.slice(0,3).map(c => `<strong>${c.city}</strong> (${c.score}/100)`).join(', ')} are flagging as the highest-distress markets right now. Owners who acquired in 2021–2022 at 2.5–3.5% cap rates are now facing refinancing at 5.5–6.5% — a 200–350 bps rate shock that erases cash flow and forces either a sale or a capital call.</p>
        <p><strong>The Opportunity Window:</strong> The $875B national CRE maturity wall peaks in 2026–2027. Loan extensions are running out. Expect motivated sellers to surface in Q3–Q4 2026 as lenders stop extending and require payoffs. The Central Valley's higher cap rates (6–8%) vs. coastal CA (4.8%) mean buyers here can still achieve positive leverage — a rare condition in today's rate environment.</p>
        <p><strong>Key Watch Signal:</strong> Track days-on-market and price reductions in <strong>Stockton, Modesto, Manteca, and Lathrop</strong> — these markets combine negative absorption, rising vacancy, and HIGH vintage loan exposure. The first motivated sellers will appear here.</p>
      </div>
    </div>`;

    html += `<div class="rc-footer-note" style="margin-top:1.5rem">
      <strong>Sources:</strong> CoStar Multifamily Analytics (pulled April 29, 2026) · Mortgage Bankers Association CREF Maturity Report (Mar 2026) ·
      The Kaplan Group State of U.S. Business Debt Report (2026) · Multi-Housing News (Feb 2026) ·
      Transaction data reflects 7-year CoStar history for Stanislaus and San Joaquin counties.
      Loan maturity data is national; Central Valley exposure is estimated based on regional acquisition activity patterns.
      Distressed Deal Screener scores are auto-computed from live CoStar data using a 5-factor model.
    </div>`;

    app.innerHTML = html;

    // ─── PDF EXPORT BUTTON ──────────────────────────────────────────────────────
    const pdfBtn = document.createElement('button');
    pdfBtn.className = 'pdf-export-btn';
    pdfBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="18" x2="12" y2="12"/>
        <line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
      Publish to PDF — Investor Brief`;
    pdfBtn.addEventListener('click', () => exportInvestorBriefPDF(scored, sc));

    // ─── SAVE AS IMAGE BUTTON ───────────────────────────────────────────────────
    const imgBtn = document.createElement('button');
    imgBtn.className = 'img-export-btn';
    imgBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      Save as Image`;
    imgBtn.addEventListener('click', () => exportScreenerImage(scored));

    // Wrap both buttons in a flex row
    const btnRow = document.createElement('div');
    btnRow.className = 'export-btn-row';
    btnRow.appendChild(pdfBtn);
    btnRow.appendChild(imgBtn);
    app.insertBefore(btnRow, app.firstChild);
  }

  // ─── PDF EXPORT FUNCTION ──────────────────────────────────────────────────────
  function exportInvestorBriefPDF(scored, sc) {
    const debtCost = sc.debtCostMid;
    const strong = scored.filter(c => c.tier === 'STRONG OPPORTUNITY');
    const monitor = scored.filter(c => c.tier === 'MONITOR');
    const stable = scored.filter(c => c.tier === 'STABLE / PASS');
    const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    function tierColor(tier) {
      if (tier === 'STRONG OPPORTUNITY') return '#c0392b';
      if (tier === 'MONITOR') return '#e67e22';
      return '#27ae60';
    }
    function leverageText(gap) {
      if (gap >= 0.5) return `+${gap.toFixed(1)}% Positive`;
      if (gap >= 0) return `${gap.toFixed(1)}% Breakeven`;
      return `${gap.toFixed(1)}% Negative`;
    }
    function leverageBg(gap) {
      if (gap >= 0.5) return '#d4edda';
      if (gap >= 0) return '#fff3cd';
      return '#f8d7da';
    }
    function leverageFg(gap) {
      if (gap >= 0.5) return '#155724';
      if (gap >= 0) return '#856404';
      return '#721c24';
    }
    function vintageColor(risk) {
      if (risk === 'HIGH') return '#c0392b';
      if (risk === 'MEDIUM') return '#e67e22';
      return '#27ae60';
    }

    function tableRows(list) {
      return list.map(c => `
        <tr style="border-bottom:1px solid #e8e0d4">
          <td style="padding:5px 6px;font-weight:700;font-size:10px">${c.city}<br><span style="font-weight:400;color:#888;font-size:8px">${c.county === 'Stanislaus' ? 'STAN' : 'SJ'}</span></td>
          <td style="padding:5px 6px;text-align:center;font-size:10px;font-family:monospace">${c.score}/100</td>
          <td style="padding:5px 6px;text-align:center">
            <span style="background:${tierColor(c.tier)};color:#fff;padding:2px 6px;font-size:8px;font-weight:700;border-radius:2px;white-space:nowrap">${c.tier}</span>
          </td>
          <td style="padding:5px 6px;text-align:center;font-size:10px;font-family:monospace">${c.capRate.toFixed(1)}%</td>
          <td style="padding:5px 6px;text-align:center">
            <span style="background:${leverageBg(c.leverageGap)};color:${leverageFg(c.leverageGap)};padding:2px 5px;font-size:8px;font-weight:700;border-radius:2px">${leverageText(c.leverageGap)}</span>
          </td>
          <td style="padding:5px 6px;text-align:center;font-size:10px">${c.vacancyRate.toFixed(1)}%</td>
          <td style="padding:5px 6px;text-align:center">
            <span style="background:${vintageColor(c.loanVintageRisk)};color:#fff;padding:2px 5px;font-size:8px;font-weight:700;border-radius:2px">${c.loanVintageRisk}</span>
          </td>
          <td style="padding:5px 6px;font-size:9px;color:#555;max-width:180px">${c.notes}</td>
        </tr>`).join('');
    }

    const allCities = [...strong, ...monitor, ...stable];

    const printHTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Distressed MF Opportunity Brief — The Del Real Group — ${today}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700;900&family=JetBrains+Mono:wght@400;700&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family:'Inter Tight',sans-serif; background:#fff; color:#1a1a1a; font-size:10px; }
    @page { size:letter landscape; margin:0.5in; }
    .page { width:100%; }

    /* HEADER */
    .brief-header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:3px solid #B8542E; padding-bottom:10px; margin-bottom:14px; }
    .brief-logo { display:flex; align-items:center; gap:10px; }
    .brief-logo-badge { background:#B8542E; color:#fff; font-size:16px; font-weight:900; padding:6px 10px; letter-spacing:0.05em; }
    .brief-logo-text { }
    .brief-logo-name { font-size:14px; font-weight:700; color:#1a1a1a; }
    .brief-logo-sub { font-size:8px; color:#888; letter-spacing:0.1em; text-transform:uppercase; }
    .brief-title-block { text-align:right; }
    .brief-title { font-size:16px; font-weight:900; color:#1a1a1a; letter-spacing:-0.02em; }
    .brief-subtitle { font-size:8px; color:#888; letter-spacing:0.08em; text-transform:uppercase; margin-top:2px; }
    .brief-date { font-size:8px; color:#B8542E; font-weight:700; margin-top:4px; }

    /* KPI STRIP */
    .kpi-strip { display:grid; grid-template-columns:repeat(6,1fr); gap:8px; margin-bottom:14px; }
    .kpi-box { border:1px solid #e8e0d4; padding:8px 10px; }
    .kpi-box-label { font-size:7px; text-transform:uppercase; letter-spacing:0.1em; color:#888; margin-bottom:3px; }
    .kpi-box-val { font-family:'JetBrains Mono',monospace; font-size:13px; font-weight:700; color:#1a1a1a; }
    .kpi-box-sub { font-size:7px; color:#aaa; margin-top:2px; }
    .kpi-box.stan { border-top:3px solid #B8542E; }
    .kpi-box.sj   { border-top:3px solid #3A5A7C; }

    /* SCORING LEGEND */
    .legend-row { display:flex; gap:12px; margin-bottom:10px; align-items:center; }
    .legend-pill { padding:3px 8px; font-size:8px; font-weight:700; border-radius:2px; color:#fff; }
    .legend-text { font-size:8px; color:#555; }

    /* MAIN TABLE */
    .screener-table { width:100%; border-collapse:collapse; margin-bottom:14px; }
    .screener-table thead tr { background:#1a2a3a; color:#fff; }
    .screener-table thead th { padding:6px 6px; font-size:8px; font-weight:700; letter-spacing:0.08em; text-align:left; text-transform:uppercase; }
    .screener-table tbody tr:nth-child(even) { background:#fafaf8; }
    .tier-section-row td { background:#f5f0e8; font-size:8px; font-weight:700; letter-spacing:0.1em; padding:4px 6px; text-transform:uppercase; }

    /* ADVISORY */
    .advisory { background:#1a2a3a; color:#e8e8e8; padding:14px 16px; margin-bottom:12px; }
    .advisory-title { font-size:8px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:#B8542E; margin-bottom:8px; }
    .advisory-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; }
    .advisory-item-label { font-size:7px; font-weight:700; color:#B8542E; text-transform:uppercase; letter-spacing:0.08em; margin-bottom:4px; }
    .advisory-item-text { font-size:8.5px; color:#ccc; line-height:1.6; }
    .advisory-item-text strong { color:#fff; }

    /* FOOTER */
    .brief-footer { border-top:1px solid #e8e0d4; padding-top:8px; display:flex; justify-content:space-between; align-items:flex-end; }
    .brief-footer-left { font-size:7px; color:#aaa; line-height:1.6; max-width:60%; }
    .brief-footer-right { font-size:8px; font-weight:700; color:#B8542E; text-align:right; }
    .brief-footer-right span { display:block; font-size:7px; font-weight:400; color:#aaa; }

    /* MATURITY CALLOUT */
    .maturity-row { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom:14px; }
    .maturity-card { border:1px solid #e8e0d4; padding:8px 10px; }
    .maturity-card-val { font-family:'JetBrains Mono',monospace; font-size:15px; font-weight:700; color:#c0392b; }
    .maturity-card-label { font-size:7px; text-transform:uppercase; letter-spacing:0.08em; color:#888; margin-top:2px; }
    .maturity-card-note { font-size:7.5px; color:#555; margin-top:4px; line-height:1.5; }
  </style>
</head>
<body>
<div class="page">

  <!-- HEADER -->
  <div class="brief-header">
    <div class="brief-logo">
      <div class="brief-logo-badge">DRG</div>
      <div class="brief-logo-text">
        <div class="brief-logo-name">The Del Real Group</div>
        <div class="brief-logo-sub">PMZ Real Estate · Stanislaus &amp; San Joaquin Counties</div>
      </div>
    </div>
    <div class="brief-title-block">
      <div class="brief-title">Distressed Multifamily Opportunity Brief</div>
      <div class="brief-subtitle">Central Valley · Stanislaus &amp; San Joaquin Counties</div>
      <div class="brief-date">Published ${today} · Data: CoStar + Rentometer Pro</div>
    </div>
  </div>

  <!-- KPI STRIP -->
  <div class="kpi-strip">
    <div class="kpi-box stan">
      <div class="kpi-box-label">Stanislaus Cap Rate</div>
      <div class="kpi-box-val">6.2%</div>
      <div class="kpi-box-sub">CoStar TTM avg</div>
    </div>
    <div class="kpi-box stan">
      <div class="kpi-box-label">Stan Sales Volume</div>
      <div class="kpi-box-val">$89.9M</div>
      <div class="kpi-box-sub">32 transactions TTM</div>
    </div>
    <div class="kpi-box sj">
      <div class="kpi-box-label">San Joaquin Cap Rate</div>
      <div class="kpi-box-val">7.0%</div>
      <div class="kpi-box-sub">CoStar TTM avg</div>
    </div>
    <div class="kpi-box sj">
      <div class="kpi-box-label">SJ Sales Volume</div>
      <div class="kpi-box-val">$123M</div>
      <div class="kpi-box-sub">40 transactions TTM</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-box-label">Current Debt Cost</div>
      <div class="kpi-box-val">5.5–6.5%</div>
      <div class="kpi-box-sub">Typical refi rate range</div>
    </div>
    <div class="kpi-box">
      <div class="kpi-box-label">2026 CRE Maturities</div>
      <div class="kpi-box-val">$875B</div>
      <div class="kpi-box-sub">National; $284B MF portion</div>
    </div>
  </div>

  <!-- MATURITY CALLOUT -->
  <div class="maturity-row">
    <div class="maturity-card">
      <div class="maturity-card-val">$875B</div>
      <div class="maturity-card-label">National CRE Maturities 2026</div>
      <div class="maturity-card-note">MBA estimate. 17% of $5T outstanding. Peak of the maturity wall — loan extensions running out.</div>
    </div>
    <div class="maturity-card">
      <div class="maturity-card-val">45–50%</div>
      <div class="maturity-card-label">2025 Loans NOT Paid Off</div>
      <div class="maturity-card-note">Received extensions into 2026. Lenders increasingly unwilling to extend further without payoff.</div>
    </div>
    <div class="maturity-card">
      <div class="maturity-card-val">6.59%</div>
      <div class="maturity-card-label">CMBS MF Delinquency Rate</div>
      <div class="maturity-card-note">vs. 0.61% Fannie Mae. Bridge loan and CMBS borrowers face the most acute distress.</div>
    </div>
    <div class="maturity-card">
      <div class="maturity-card-val">+250bps</div>
      <div class="maturity-card-label">Rate Mismatch (2021 Vintage)</div>
      <div class="maturity-card-note">2.5–3.5% underwriting → 5.0–6.5%+ refi. Cash flow erased. Forced sale or capital call.</div>
    </div>
  </div>

  <!-- SCORING LEGEND -->
  <div class="legend-row">
    <strong style="font-size:8px;text-transform:uppercase;letter-spacing:0.1em;margin-right:4px">Screener Tiers:</strong>
    <span class="legend-pill" style="background:#c0392b">STRONG OPPORTUNITY</span>
    <span class="legend-text">Score ≥60 — Negative leverage likely, motivated sellers probable</span>
    <span style="margin:0 8px;color:#ccc">|</span>
    <span class="legend-pill" style="background:#e67e22">MONITOR</span>
    <span class="legend-text">Score 35–59 — Stress building, watch for price cuts in 6–12 months</span>
    <span style="margin:0 8px;color:#ccc">|</span>
    <span class="legend-pill" style="background:#27ae60">STABLE / PASS</span>
    <span class="legend-text">Score &lt;35 — Fundamentals intact</span>
    <span style="margin-left:auto;font-size:7.5px;color:#888">Model: Leverage Gap + Vacancy Trend + Absorption + Loan Vintage Risk + Supply Pipeline (20 pts each)</span>
  </div>

  <!-- SCREENER TABLE -->
  <table class="screener-table">
    <thead>
      <tr>
        <th>City</th>
        <th>Score</th>
        <th>Tier</th>
        <th>Cap Rate</th>
        <th>Leverage Gap</th>
        <th>Vacancy</th>
        <th>Vintage Risk</th>
        <th>Key Issue / Opportunity</th>
      </tr>
    </thead>
    <tbody>
      ${strong.length > 0 ? `<tr class="tier-section-row"><td colspan="8" style="color:#c0392b">🔴 STRONG OPPORTUNITY — ${strong.length} Market${strong.length > 1 ? 's' : ''}</td></tr>${tableRows(strong)}` : ''}
      ${monitor.length > 0 ? `<tr class="tier-section-row"><td colspan="8" style="color:#b8610a">🟠 MONITOR — ${monitor.length} Market${monitor.length > 1 ? 's' : ''}</td></tr>${tableRows(monitor)}` : ''}
      ${stable.length > 0 ? `<tr class="tier-section-row"><td colspan="8" style="color:#1a7a42">🟢 STABLE / PASS — ${stable.length} Market${stable.length > 1 ? 's' : ''}</td></tr>${tableRows(stable)}` : ''}
    </tbody>
  </table>

  <!-- ADVISORY -->
  <div class="advisory">
    <div class="advisory-title">📋 What This Means for The Del Real Group — Acquisition Strategy Q2–Q4 2026</div>
    <div class="advisory-grid">
      <div>
        <div class="advisory-item-label">Top Acquisition Targets</div>
        <div class="advisory-item-text">${scored.slice(0,3).map(c => `<strong>${c.city}</strong> (${c.score}/100)`).join(', ')} are the highest-distress markets. Owners who acquired in 2021–22 at 2.5–3.5% cap rates now face refinancing at 5.5–6.5% — a 200–350 bps shock that erases cash flow and forces a sale or capital call.</div>
      </div>
      <div>
        <div class="advisory-item-label">The Opportunity Window</div>
        <div class="advisory-item-text">The <strong>$875B CRE maturity wall</strong> peaks in 2026–2027. Extensions are running out. Expect motivated sellers in <strong>Q3–Q4 2026</strong>. The Central Valley's higher cap rates (6–8%) vs. coastal CA (4.8%) mean buyers here can still achieve <strong>positive leverage</strong> — rare nationally.</div>
      </div>
      <div>
        <div class="advisory-item-label">Key Watch Signal</div>
        <div class="advisory-item-text">Track days-on-market and price reductions in <strong>Stockton, Modesto, Manteca, and Lathrop</strong> — these markets combine negative absorption, rising vacancy, and HIGH vintage loan exposure. The first motivated sellers will appear here in the next 90–180 days.</div>
      </div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="brief-footer">
    <div class="brief-footer-left">
      <strong>Sources:</strong> CoStar Multifamily Analytics (pulled ${today}) · Mortgage Bankers Association CREF Maturity Report (Mar 2026) · The Kaplan Group State of U.S. Business Debt Report (2026) · Multi-Housing News (Feb 2026) · Rentometer Pro API (Apr 2026) ·
      Transaction data reflects 7-year CoStar history. Loan maturity data is national; Central Valley exposure estimated from regional acquisition patterns. Screener scores auto-computed from live CoStar data using a 5-factor model. For informational purposes only; not investment advice.
    </div>
    <div class="brief-footer-right">
      Daniel Del Real · The Del Real Group · PMZ Real Estate
      <span style="display:block;font-weight:700;color:#1a2a3a">(209) 204-0610 · daniel@thedelrealgroup.com</span>
      <span style="font-weight:400;opacity:0.7">drgrealestatetrends.com</span>
    </div>
  </div>

</div>
</body>
</html>`;

    // Open in new window and trigger print dialog
    const win = window.open('', '_blank', 'width=1100,height=850');
    win.document.write(printHTML);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 800);
  }

  // ─── SAVE AS IMAGE FUNCTION ───────────────────────────────────────────────────
  function exportScreenerImage(scored) {
    // Build an off-screen canvas-friendly HTML snapshot of the screener
    const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    function tierColor(tier) {
      if (tier === 'STRONG OPPORTUNITY') return '#c0392b';
      if (tier === 'MONITOR') return '#e67e22';
      return '#27ae60';
    }
    function leverageText(gap) {
      if (gap >= 0.5) return `+${gap.toFixed(1)}% Positive`;
      if (gap >= 0) return `${gap.toFixed(1)}% Breakeven`;
      return `${gap.toFixed(1)}% Negative`;
    }
    function leverageBg(gap) {
      if (gap >= 0.5) return '#d4edda'; if (gap >= 0) return '#fff3cd'; return '#f8d7da';
    }
    function leverageFg(gap) {
      if (gap >= 0.5) return '#155724'; if (gap >= 0) return '#856404'; return '#721c24';
    }
    function vintageColor(risk) {
      if (risk === 'HIGH') return '#c0392b'; if (risk === 'MEDIUM') return '#e67e22'; return '#27ae60';
    }

    const strong = scored.filter(c => c.tier === 'STRONG OPPORTUNITY');
    const monitor = scored.filter(c => c.tier === 'MONITOR');
    const stable = scored.filter(c => c.tier === 'STABLE / PASS');

    function buildRows(list, bgHeader, labelColor) {
      if (!list.length) return '';
      const label = list[0].tier;
      const emoji = label === 'STRONG OPPORTUNITY' ? '🔴' : label === 'MONITOR' ? '🟠' : '🟢';
      const rows = list.map(c => `
        <tr style="border-bottom:1px solid #e8e0d4;">
          <td style="padding:6px 8px;font-weight:700;font-size:11px;white-space:nowrap">${c.city} <span style="font-size:8px;color:#999;font-weight:400">${c.county === 'Stanislaus' ? 'STAN' : 'SJ'}</span></td>
          <td style="padding:6px 8px;text-align:center;font-size:11px;font-family:monospace;font-weight:700">${c.score}/100</td>
          <td style="padding:6px 8px;text-align:center"><span style="background:${tierColor(c.tier)};color:#fff;padding:3px 7px;font-size:8px;font-weight:700;border-radius:2px">${c.tier}</span></td>
          <td style="padding:6px 8px;text-align:center;font-size:11px;font-family:monospace">${c.capRate.toFixed(1)}%</td>
          <td style="padding:6px 8px;text-align:center"><span style="background:${leverageBg(c.leverageGap)};color:${leverageFg(c.leverageGap)};padding:3px 7px;font-size:8px;font-weight:700;border-radius:2px">${leverageText(c.leverageGap)}</span></td>
          <td style="padding:6px 8px;text-align:center;font-size:11px">${c.vacancyRate.toFixed(1)}%</td>
          <td style="padding:6px 8px;text-align:center"><span style="background:${vintageColor(c.loanVintageRisk)};color:#fff;padding:3px 7px;font-size:8px;font-weight:700;border-radius:2px">${c.loanVintageRisk}</span></td>
          <td style="padding:6px 8px;font-size:9px;color:#555;max-width:200px;line-height:1.4">${c.notes}</td>
        </tr>`).join('');
      return `<tr style="background:${bgHeader}"><td colspan="8" style="padding:5px 8px;font-size:9px;font-weight:700;letter-spacing:0.1em;color:${labelColor}">${emoji} ${label} — ${list.length} Market${list.length > 1 ? 's' : ''}</td></tr>${rows}`;
    }

    const imgHTML = `
      <div id="screener-capture" style="font-family:'Inter Tight',Arial,sans-serif;background:#fff;padding:24px 28px;width:1100px;">
        <!-- HEADER -->
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #B8542E;padding-bottom:12px;margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="background:#B8542E;color:#fff;font-size:18px;font-weight:900;padding:8px 12px;letter-spacing:0.05em">DRG</div>
            <div>
              <div style="font-size:15px;font-weight:700">The Del Real Group</div>
              <div style="font-size:8px;color:#888;letter-spacing:0.1em;text-transform:uppercase">PMZ Real Estate &middot; Stanislaus &amp; San Joaquin Counties</div>
            </div>
          </div>
          <div style="text-align:right">
            <div style="font-size:15px;font-weight:900;letter-spacing:-0.02em">Distressed MF Opportunity Screener</div>
            <div style="font-size:8px;color:#888;letter-spacing:0.08em;text-transform:uppercase;margin-top:2px">Central Valley &middot; 5-Factor Auto-Computed Score</div>
            <div style="font-size:8px;color:#B8542E;font-weight:700;margin-top:4px">${today} &middot; Source: CoStar + Rentometer Pro</div>
          </div>
        </div>

        <!-- LEGEND -->
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:12px;font-size:9px">
          <strong style="font-size:8px;text-transform:uppercase;letter-spacing:0.1em">Tiers:</strong>
          <span style="background:#c0392b;color:#fff;padding:3px 8px;font-size:8px;font-weight:700;border-radius:2px">STRONG OPPORTUNITY</span>
          <span style="color:#555">≥60 pts — Negative leverage, motivated sellers probable</span>
          <span style="margin:0 4px;color:#ccc">|</span>
          <span style="background:#e67e22;color:#fff;padding:3px 8px;font-size:8px;font-weight:700;border-radius:2px">MONITOR</span>
          <span style="color:#555">35–59 pts — Stress building</span>
          <span style="margin:0 4px;color:#ccc">|</span>
          <span style="background:#27ae60;color:#fff;padding:3px 8px;font-size:8px;font-weight:700;border-radius:2px">STABLE</span>
          <span style="color:#555">&lt;35 pts — Fundamentals intact</span>
        </div>

        <!-- TABLE -->
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
          <thead>
            <tr style="background:#1a2a3a;color:#fff">
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:left">CITY</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">SCORE</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">TIER</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">CAP RATE</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">LEVERAGE GAP</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">VACANCY</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:center">VINTAGE RISK</th>
              <th style="padding:7px 8px;font-size:9px;font-weight:700;letter-spacing:0.08em;text-align:left">KEY ISSUE</th>
            </tr>
          </thead>
          <tbody>
            ${buildRows(strong, '#fdf0ef', '#c0392b')}
            ${buildRows(monitor, '#fef9f0', '#b8610a')}
            ${buildRows(stable, '#f0faf4', '#1a7a42')}
          </tbody>
        </table>

        <!-- FOOTER -->
        <div style="border-top:1px solid #e8e0d4;padding-top:8px;display:flex;justify-content:space-between;align-items:flex-end">
          <div style="font-size:7.5px;color:#aaa;line-height:1.6;max-width:70%">
            <strong style="color:#888">Sources:</strong> CoStar Multifamily Analytics (${today}) &middot; Mortgage Bankers Association CREF Maturity Report (Mar 2026) &middot; Rentometer Pro API &middot;
            Screener scores auto-computed using a 5-factor model (Leverage Gap, Vacancy Trend, Absorption, Loan Vintage Risk, Supply Pipeline). For informational purposes only; not investment advice.
          </div>
          <div style="font-size:9px;font-weight:700;color:#B8542E;text-align:right;line-height:1.7">
            Daniel Del Real &middot; The Del Real Group &middot; PMZ Real Estate<br>
            <span style="font-size:8px;font-weight:700;color:#1a2a3a">(209) 204-0610</span>
            <span style="font-size:8px;color:#aaa"> &middot; </span>
            <span style="font-size:8px;font-weight:700;color:#1a2a3a">daniel@thedelrealgroup.com</span><br>
            <span style="font-size:7.5px;font-weight:400;color:#aaa">drgrealestatetrends.com</span>
          </div>
        </div>
      </div>`;

    // Inject off-screen container
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-9999px;top:0;z-index:-1;';
    container.innerHTML = imgHTML;
    document.body.appendChild(container);

    const target = container.querySelector('#screener-capture');

    // Show loading state on button
    const btn = document.querySelector('.img-export-btn');
    const origText = btn.innerHTML;
    btn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Generating...`;
    btn.disabled = true;

    if (typeof html2canvas === 'undefined') {
      alert('html2canvas library not loaded. Please refresh the page and try again.');
      document.body.removeChild(container);
      btn.innerHTML = origText;
      btn.disabled = false;
      return;
    }

    html2canvas(target, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: 1100,
      windowWidth: 1200
    }).then(canvas => {
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0,10);
      link.download = `DRG_Distressed_MF_Screener_${dateStr}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      document.body.removeChild(container);
      btn.innerHTML = origText;
      btn.disabled = false;
    }).catch(err => {
      console.error('html2canvas error:', err);
      alert('Image export failed. Please try again.');
      document.body.removeChild(container);
      btn.innerHTML = origText;
      btn.disabled = false;
    });
  }

  function renderTab(idx) {
    const renderers = [renderTab0, renderTab1, renderTab2, renderTab3, renderTab4, renderTab5, renderTab6, renderTab7, renderTab8];
    if (renderers[idx]) renderers[idx]();
  }

  // ─── PDF EXPORT (ALL 9 TABS) ─────────────────────────────────────────────────
  async function exportAllTabsPDF() {
    const btn = document.getElementById('exportPdfBtn');
    if (!btn) return;
    const origText = btn.innerHTML;
    btn.innerHTML = '&#9203; Generating...';
    btn.disabled = true;

    if (typeof html2canvas === 'undefined') {
      alert('html2canvas library not loaded. Please refresh and try again.');
      btn.innerHTML = origText;
      btn.disabled = false;
      return;
    }

    // Render each tab into a hidden container and capture it
    const tabLabels = [
      '01 Local Market Health', '02 Distressed Pipeline', '03 Rate & Economic Env',
      '04 Local Growth Intel', '05 Macro & Geo News', '06 Economic Ref Guide',
      '07 Rent Comps', '08 Rental Market', '09 MF Transactions'
    ];
    const renderers = [renderTab0, renderTab1, renderTab2, renderTab3, renderTab4, renderTab5, renderTab6, renderTab7, renderTab8];
    const canvases = [];

    // Save current tab so we can restore it
    const savedTab = activeTab;

    for (let i = 0; i < renderers.length; i++) {
      btn.innerHTML = `&#9203; Rendering tab ${i + 1}/9...`;
      // Switch to the tab so its content is fully rendered in #app
      await new Promise(resolve => {
        setTab(i);
        // Allow async tabs (Tab 01, Tab 03) time to fetch and render
        setTimeout(resolve, i === 0 || i === 2 ? 3000 : 400);
      });

      try {
        const canvas = await html2canvas(document.getElementById('app'), {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#18181b',
          logging: false,
          windowWidth: 1280,
        });
        canvases.push({ canvas, label: tabLabels[i] });
      } catch (err) {
        console.error(`Tab ${i + 1} capture failed:`, err);
      }
    }

    // Restore original tab
    setTab(savedTab);

    if (canvases.length === 0) {
      alert('PDF export failed — no tabs could be captured.');
      btn.innerHTML = origText;
      btn.disabled = false;
      return;
    }

    btn.innerHTML = '&#9203; Building PDF...';

    // Build PDF using browser print — create a printable HTML page with all canvases
    const printWindow = window.open('', '_blank', 'width=1280,height=900');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups for this site and try again.');
      btn.innerHTML = origText;
      btn.disabled = false;
      return;
    }

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    let pagesHtml = '';
    for (const { canvas, label } of canvases) {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      pagesHtml += `
        <div class="page">
          <div class="page-header">
            <span class="page-brand">DRG Market Intelligence Tracker</span>
            <span class="page-label">${label}</span>
            <span class="page-date">${dateStr}</span>
          </div>
          <img src="${dataUrl}" />
        </div>`;
    }

    printWindow.document.write(`<!doctype html><html><head>
      <meta charset="UTF-8">
      <title>DRG Market Intelligence Tracker — ${dateStr}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #fff; font-family: 'Inter Tight', Arial, sans-serif; }
        .page { page-break-after: always; width: 100%; }
        .page:last-child { page-break-after: avoid; }
        .page-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 6px 16px; background: #18181b; color: #fff;
          font-size: 10px; font-weight: 600; letter-spacing: 0.04em;
        }
        .page-label { color: #e07050; }
        .page-date { color: #aaa; }
        img { width: 100%; display: block; }
        @media print {
          .page { page-break-after: always; }
          .page:last-child { page-break-after: avoid; }
        }
      </style>
    </head><body>${pagesHtml}<script>window.onload=()=>{window.print();}<\/script></body></html>`);
    printWindow.document.close();

    btn.innerHTML = origText;
    btn.disabled = false;
  }

  // ─── MARKET SNAPSHOT EXPORT ─────────────────────────────────────────────────
  async function exportMarketSnapshot() {
    const btn = document.getElementById('snapshotBtn');
    if (!btn) return;
    const origText = btn.innerHTML;
    btn.innerHTML = '&#9203; Capturing...';
    btn.disabled = true;

    if (typeof html2canvas === 'undefined') {
      alert('html2canvas library not loaded. Please refresh and try again.');
      btn.innerHTML = origText; btn.disabled = false; return;
    }

    // Make sure Tab 01 is active and data is loaded
    const savedTab = activeTab;
    if (activeTab !== 0) {
      setTab(0);
      await new Promise(r => setTimeout(r, 3500));
    }

    // Capture just the KPI bar element
    const kpiBar = document.querySelector('.lmh-kpi-bar');
    const sectionHdr = document.querySelector('.section-header');
    const captureEl = document.getElementById('app');

    let canvas;
    try {
      canvas = await html2canvas(captureEl, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FDFDFD',
        logging: false,
        windowWidth: 1280,
      });
    } catch (err) {
      alert('Snapshot capture failed: ' + err.message);
      btn.innerHTML = origText; btn.disabled = false;
      setTab(savedTab);
      return;
    }

    setTab(savedTab);

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const imgData = canvas.toDataURL('image/png');

    const printWindow = window.open('', '_blank', 'width=1280,height=900');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups for this site and try again.');
      btn.innerHTML = origText; btn.disabled = false; return;
    }

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Market Snapshot — ${dateStr}</title>
    <style>
      @page { size: letter landscape; margin: 0.5in; }
      body { margin: 0; font-family: 'Inter Tight', sans-serif; background: #fff; }
      .cover-header { display: flex; justify-content: space-between; align-items: flex-end;
        border-bottom: 3px solid #B8542E; padding-bottom: 8px; margin-bottom: 16px; }
      .cover-title { font-size: 18px; font-weight: 800; color: #18181B; letter-spacing: -0.01em; }
      .cover-sub { font-size: 10px; color: #71717A; letter-spacing: 0.06em; text-transform: uppercase; margin-top: 2px; }
      .cover-date { font-size: 10px; color: #71717A; font-family: monospace; }
      .snapshot-img { width: 100%; height: auto; display: block; }
      .cover-footer { margin-top: 12px; font-size: 8px; color: #A1A1AA; font-family: monospace;
        display: flex; justify-content: space-between; border-top: 1px solid #E4E4E7; padding-top: 6px; }
    </style></head><body>
    <div class="cover-header">
      <div><div class="cover-title">Market Intelligence Tracker — Local Market Snapshot</div>
      <div class="cover-sub">Stanislaus &amp; San Joaquin Counties · Residential Real Estate</div></div>
      <div class="cover-date">${dateStr}</div>
    </div>
    <img class="snapshot-img" src="${imgData}" />
    <div class="cover-footer">
      <span>The Del Real Group · PMZ Real Estate</span>
      <span>Redfin Data Center · Zillow Research · FRED · BLS · TrendVision™</span>
      <span>drgrealestatetrends.com</span>
    </div>
    <script>window.onload = function(){ window.print(); }<\/script>
    </body></html>`);
    printWindow.document.close();

    btn.innerHTML = origText;
    btn.disabled = false;
  }

  async function exportTab03Snapshot() {
    const btn = document.getElementById('snapshot03Btn');
    if (!btn) return;
    const origText = btn.innerHTML;
    btn.innerHTML = '&#9203; Capturing...';
    btn.disabled = true;

    if (typeof html2canvas === 'undefined') {
      alert('html2canvas library not loaded. Please refresh and try again.');
      btn.innerHTML = origText; btn.disabled = false; return;
    }

    // Switch to Tab 03 and wait for live data to load
    const savedTab = activeTab;
    if (activeTab !== 2) {
      setTab(2);
      await new Promise(r => setTimeout(r, 4000));
    } else {
      await new Promise(r => setTimeout(r, 500));
    }

    const captureEl = document.getElementById('app');
    let canvas;
    try {
      canvas = await html2canvas(captureEl, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FDFDFD',
        logging: false,
        windowWidth: 1280,
      });
    } catch (err) {
      alert('Snapshot capture failed: ' + err.message);
      btn.innerHTML = origText; btn.disabled = false;
      setTab(savedTab);
      return;
    }

    setTab(savedTab);

    const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const imgData = canvas.toDataURL('image/png');

    const printWindow = window.open('', '_blank', 'width=1280,height=900');
    if (!printWindow) {
      alert('Pop-up blocked. Please allow pop-ups for this site and try again.');
      btn.innerHTML = origText; btn.disabled = false; return;
    }

    printWindow.document.write(`<!DOCTYPE html><html><head><title>Rate & Economic Snapshot — ${dateStr}</title>
    <style>
      @page { size: letter landscape; margin: 0.5in; }
      body { margin: 0; font-family: 'Inter Tight', sans-serif; background: #fff; }
      .cover-header { display: flex; justify-content: space-between; align-items: flex-end;
        border-bottom: 3px solid #5A3A7C; padding-bottom: 8px; margin-bottom: 16px; }
      .cover-title { font-size: 18px; font-weight: 800; color: #18181B; letter-spacing: -0.01em; }
      .cover-sub { font-size: 10px; color: #71717A; letter-spacing: 0.06em; text-transform: uppercase; margin-top: 2px; }
      .cover-date { font-size: 10px; color: #71717A; font-family: monospace; }
      .snapshot-img { width: 100%; height: auto; display: block; }
      .cover-footer { margin-top: 12px; font-size: 8px; color: #A1A1AA; font-family: monospace;
        display: flex; justify-content: space-between; border-top: 1px solid #E4E4E7; padding-top: 6px; }
    </style></head><body>
    <div class="cover-header">
      <div><div class="cover-title">Market Intelligence Tracker — Rate &amp; Economic Environment</div>
      <div class="cover-sub">Stanislaus &amp; San Joaquin Counties · Macro Economic Indicators</div></div>
      <div class="cover-date">${dateStr}</div>
    </div>
    <img class="snapshot-img" src="${imgData}" />
    <div class="cover-footer">
      <span>The Del Real Group · PMZ Real Estate</span>
      <span>FRED · BLS · TrendVision™</span>
      <span>drgrealestatetrends.com</span>
    </div>
    <script>window.onload = function(){ window.print(); }<\/script>
    </body></html>`);
    printWindow.document.close();

    btn.innerHTML = origText;
    btn.disabled = false;
  }

  // ─── INIT ────────────────────────────────────────────────────────────────────
  setTab(activeTab);

  // Auto-update footer date
  const reportDateEl = document.getElementById('report-date');
  if (reportDateEl) {
    reportDateEl.textContent = 'Published ' + new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  // Wire PDF export button
  const exportPdfBtn = document.getElementById('exportPdfBtn');
  if (exportPdfBtn) {
    exportPdfBtn.addEventListener('click', exportAllTabsPDF);
  }

  // Wire Tab 01 snapshot button
  const snapshotBtn = document.getElementById('snapshotBtn');
  if (snapshotBtn) {
    snapshotBtn.addEventListener('click', exportMarketSnapshot);
  }

   // Wire Tab 03 snapshot button
  const snapshot03Btn = document.getElementById('snapshot03Btn');
  if (snapshot03Btn) {
    snapshot03Btn.addEventListener('click', exportTab03Snapshot);
  }

  // ── Touch support for .lmh-tip tooltips ─────────────────────────────────
  // On touch devices, CSS :hover never fires reliably. This block uses event
  // delegation on the document to:
  //   1. Toggle .lmh-tip--active on the tapped span (shows tooltip via CSS).
  //   2. Dismiss any open tooltip when the user taps anywhere else.
  //   3. Dismiss when the user scrolls (common on mobile).
  // The handler is attached once and works for dynamically rendered spans
  // because it uses event delegation rather than per-element listeners.
  (function initTouchTooltips() {
    let activeTip = null;
    let activeClass = null;

    function clearActive() {
      if (activeTip && activeClass) {
        activeTip.classList.remove(activeClass);
        activeTip = null;
        activeClass = null;
      }
    }

    document.addEventListener('touchstart', function (e) {
      // Match both narrative phrase spans and metric card divs
      const tip = e.target.closest('.lmh-tip') || e.target.closest('.lmh-metric-tip');
      if (tip) {
        e.preventDefault(); // prevent ghost click + scroll-jank
        const cls = tip.classList.contains('lmh-metric-tip')
          ? 'lmh-metric-tip--active'
          : 'lmh-tip--active';
        if (activeTip === tip) {
          // Second tap on same element — dismiss
          clearActive();
        } else {
          clearActive();
          tip.classList.add(cls);
          activeTip = tip;
          activeClass = cls;
        }
      } else {
        // Tapped outside — dismiss
        clearActive();
      }
    }, { passive: false });

    // Also dismiss on scroll so the tooltip doesn't float away from its anchor
    document.addEventListener('scroll', clearActive, { passive: true, capture: true });
  })();
})();
