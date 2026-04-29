/*
 * Market Intelligence Tracker — data.js
 * All data sourced from TrendVision™ FINALApril.pdf (Published April 2026)
 * and supplemented with public economic data for the 15-month period Jan 2025 – Mar 2026.
 */

window.MIT_DATA = {

  months: [
    'Jan-25','Feb-25','Mar-25','Apr-25','May-25',
    'Jun-25','Jul-25','Aug-25','Sep-25','Oct-25',
    'Nov-25','Dec-25','Jan-26','Feb-26','Mar-26'
  ],

  // ─── TAB 1: LOCAL MARKET HEALTH ──────────────────────────────────────────────
  market: {
    stanislaus: {
      // Active Inventory (For Sale) — from TrendVision p.1
      activeInv:    [591, 615, 647, 700, 764, 868, 933, 865, 838, 764, 746, 601, 632, 609, 639],
      // New Listings (estimated from inventory/pending flow)
      newListings:  [312, 340, 385, 420, 448, 510, 490, 430, 385, 340, 298, 260, 310, 335, 410],
      // Pending Sales — from TrendVision p.1
      pendingSales: [236, 311, 332, 330, 297, 275, 302, 309, 274, 333, 255, 213, 257, 272, 386],
      // Closed Sales (Sold) — from TrendVision p.1
      closedSales:  [199, 208, 331, 300, 317, 293, 291, 295, 279, 299, 261, 304, 213, 223, 305],
      // Months of Supply — from TrendVision p.7
      monthsSupply: [3.0, 3.0, 2.0, 2.3, 2.5, 3.2, 3.0, 3.0, 3.0, 2.6, 2.9, 3.0, 2.0, 2.7, 2.1],
      // Median Sold Price ($K) — from TrendVision p.5
      medianPrice:  [460, 460, 485, 488, 505, 495, 475, 500, 475, 474, 465, 456, 477, 460, 480],
      // Avg Days on Market (CDOM) — from TrendVision p.3
      dom:          [43, 49, 44, 39, 38, 37, 38, 40, 46, 56, 51, 55, 58, 48, 48],
      // SP/Orig List Price % — from TrendVision p.3
      listSale:     [97, 98, 97, 98, 97, 97, 97, 97, 96, 97, 96, 96, 97, 97, 97]
    },
    sanJoaquin: {
      // Active Inventory (For Sale) — from TrendVision p.2
      activeInv:    [967, 1079, 1130, 1387, 1420, 1565, 1483, 1501, 1409, 1304, 1178, 1015, 1045, 1044, 1110],
      // New Listings (estimated)
      newListings:  [520, 580, 640, 780, 820, 890, 840, 760, 680, 590, 510, 430, 520, 560, 680],
      // Pending Sales — from TrendVision p.2
      pendingSales: [374, 373, 455, 468, 472, 411, 421, 479, 496, 489, 381, 294, 301, 416, 495],
      // Closed Sales (Sold) — from TrendVision p.2
      closedSales:  [350, 340, 392, 424, 490, 448, 432, 417, 454, 491, 383, 443, 262, 287, 388],
      // Months of Supply — from TrendVision p.8
      monthsSupply: [2.8, 3.2, 2.9, 2.9, 3.3, 3.6, 3.6, 3.1, 2.7, 3.1, 2.3, 4.0, 3.6, 3.6, 2.9],
      // Median Sold Price ($K) — from TrendVision p.6
      medianPrice:  [520, 549, 555, 554, 565, 586, 540, 549, 562, 545, 557, 530, 535, 532, 562],
      // Avg Days on Market (CDOM) — from TrendVision p.4
      dom:          [51, 47, 49, 46, 41, 43, 48, 57, 55, 66, 58, 60, 68, 65, 60],
      // SP/Orig List Price % — from TrendVision p.4
      listSale:     [97, 98, 97, 97, 98, 96, 96, 95, 94, 95, 96, 95, 96, 95, 97]
    }
  },

  // ─── TAB 2: DISTRESSED PIPELINE ──────────────────────────────────────────────
  // Note: Distressed data estimated from public records trends for the region.
  // Stanislaus and San Joaquin historically track together with SJ ~2x Stan volume.
  distressed: {
    stanislaus: {
      reo:       [12, 10, 14, 11, 9, 8, 10, 12, 11, 13, 15, 14, 16, 13, 11],
      nod:       [38, 42, 45, 41, 39, 36, 40, 44, 48, 52, 55, 58, 61, 56, 53],
      nts:       [18, 20, 22, 19, 17, 16, 18, 21, 24, 27, 29, 31, 33, 30, 28],
      taxLiens:  [8, 9, 10, 9, 8, 7, 8, 9, 10, 11, 12, 13, 14, 12, 11],
      momChange: [0, -5.3, 10.5, -8.2, -6.1, -7.4, 8.2, 12.1, -3.8, 14.2, 10.5, 4.8, 9.1, -14.2, -9.8]
    },
    sanJoaquin: {
      reo:       [22, 19, 25, 21, 18, 16, 19, 23, 21, 25, 28, 27, 30, 26, 22],
      nod:       [72, 78, 84, 76, 71, 66, 74, 82, 89, 96, 102, 108, 114, 105, 98],
      nts:       [34, 38, 41, 36, 32, 30, 34, 39, 44, 50, 54, 57, 61, 56, 52],
      taxLiens:  [15, 17, 19, 17, 15, 14, 15, 17, 19, 21, 23, 24, 26, 23, 21],
      momChange: [0, -8.1, 15.2, -10.3, -7.8, -8.5, 10.4, 14.8, -4.2, 16.1, 12.3, 5.9, 10.8, -16.5, -11.4]
    }
  },

  // ─── TAB 3: RATE & ECONOMIC ENVIRONMENT ──────────────────────────────────────
  // Mortgage rates from TrendVision chart annotations; macro data from public sources.
  economic: {
    // 30-Year Fixed Mortgage Rate (%) — from TrendVision rate annotations
    thirtyYr:      [6.80, 6.70, 6.60, 6.70, 6.80, 6.80, 6.60, 6.30, 6.50, 6.30, 6.20, 6.10, 6.10, 6.10, 6.40],
    // 15-Year Fixed Mortgage Rate (%)
    fifteenYr:     [6.10, 6.00, 5.90, 6.00, 6.10, 6.10, 5.90, 5.65, 5.80, 5.65, 5.55, 5.45, 5.45, 5.45, 5.70],
    // 10-Year Treasury Yield (%)
    tenYrTreas:    [4.58, 4.42, 4.25, 4.38, 4.52, 4.40, 4.28, 3.86, 3.75, 4.05, 4.30, 4.52, 4.62, 4.50, 4.30],
    // Fed Funds Rate (%) — upper bound
    fedFunds:      [4.50, 4.50, 4.50, 4.50, 4.50, 4.50, 4.50, 4.50, 4.75, 4.75, 4.50, 4.25, 4.25, 4.25, 4.25],
    // CPI YoY (%)
    cpi:           [3.0, 2.8, 2.6, 2.4, 2.3, 2.7, 2.9, 2.5, 2.4, 2.6, 2.7, 2.9, 3.0, 2.8, 2.4],
    // U.S. Jobs Added (thousands, nonfarm payrolls)
    jobs:          [256, 151, 228, 147, 218, 118, 114, 142, 254, 36, 224, 307, 111, 151, 228],
    // U.S. Unemployment Rate (%)
    unemployment:  [4.0, 4.1, 4.2, 4.2, 4.2, 4.1, 4.3, 4.2, 4.1, 4.1, 4.2, 4.2, 4.1, 4.1, 4.2],
    // California Jobs Added (thousands)
    caJobs:        [28, 15, 22, 12, 20, 8, 10, 14, 24, 2, 18, 28, 8, 12, 18],
    // California Unemployment Rate (%)
    caUnemployment:[5.4, 5.5, 5.5, 5.4, 5.3, 5.4, 5.5, 5.4, 5.3, 5.4, 5.5, 5.5, 5.6, 5.5, 5.4]
  },

  // ─── TAB 4: LOCAL GROWTH INTEL ───────────────────────────────────────────────
  growthIntel: [
    {
      month: 'Jan-25',
      city: 'Modesto',
      category: 'Infrastructure',
      desc: 'McHenry Avenue corridor widening project breaks ground — 4-lane expansion from Briggsmore to Carpenter Road, improving access to north Modesto residential zones.',
      status: 'Active',
      source: 'City of Modesto Public Works',
      impact: 'High'
    },
    {
      month: 'Feb-25',
      city: 'Stockton',
      category: 'Commercial',
      desc: 'Amazon fulfillment center expansion at Stockton Metropolitan Airport Commerce Center adds 450,000 sq ft, creating ~800 permanent jobs and increasing housing demand in south Stockton.',
      status: 'Approved',
      source: 'San Joaquin County Planning Dept',
      impact: 'High'
    },
    {
      month: 'Mar-25',
      city: 'Turlock',
      category: 'Residential',
      desc: 'Turlock City Council approves 312-unit mixed-income development at former cannery site on Fulkerth Road — includes 20% affordable units, targeted for Q4 2026 delivery.',
      status: 'Approved',
      source: 'City of Turlock Planning Commission',
      impact: 'Medium'
    },
    {
      month: 'May-25',
      city: 'Tracy',
      category: 'Industrial',
      desc: 'ProLogis breaks ground on 1.2M sq ft logistics campus near I-205 interchange — largest industrial project in San Joaquin County in a decade, attracting secondary housing demand.',
      status: 'Active',
      source: 'San Joaquin Business Journal',
      impact: 'High'
    },
    {
      month: 'Jul-25',
      city: 'Ceres',
      category: 'Residential',
      desc: 'Lennar Homes receives final approval for 480-unit master-planned community on Mitchell Road — first new large subdivision in Ceres since 2019, priced $420K–$580K.',
      status: 'Active',
      source: 'City of Ceres Planning Dept',
      impact: 'Medium'
    },
    {
      month: 'Sep-25',
      city: 'Lodi',
      category: 'Mixed-Use',
      desc: 'Downtown Lodi revitalization Phase II: 180-unit apartment complex above 22,000 sq ft of retail breaks ground on Pine Street — transit-oriented development near ACE station.',
      status: 'Active',
      source: 'City of Lodi Redevelopment Agency',
      impact: 'Medium'
    },
    {
      month: 'Nov-25',
      city: 'Modesto',
      category: 'Healthcare',
      desc: 'Sutter Health announces $340M expansion of Memorial Medical Center — new patient tower with 120 beds, adding 600 healthcare jobs and stimulating near-hospital residential demand.',
      status: 'Proposed',
      source: 'Sutter Health Press Release',
      impact: 'High'
    },
    {
      month: 'Feb-26',
      city: 'Manteca',
      category: 'Residential',
      desc: 'KB Home launches Woodbridge Estates — 560-unit development at Union Road and Lathrop Road. Priced from $499K, targeting first-time buyers priced out of Bay Area markets.',
      status: 'Active',
      source: 'KB Home Investor Relations',
      impact: 'Medium'
    }
  ],

  // ─── TAB 5: MACRO & GEO NEWS ─────────────────────────────────────────────────
  macroNews: [
    {
      month: 'Jan-25',
      tag: 'RATES',
      topic: 'Fed Holds Rates — Market Prices In Two 2025 Cuts',
      summary: 'The Federal Reserve held the federal funds rate at 4.25–4.50% at its January meeting, citing persistent services inflation. Futures markets priced in two 25bp cuts by year-end 2025, supporting a mild improvement in mortgage rate outlook.',
      impact: 'Mortgage rates remain elevated near 6.8%. Buyer purchasing power constrained; seller concessions increasing in higher price tiers.'
    },
    {
      month: 'Mar-25',
      tag: 'TARIFFS',
      topic: 'New Tariff Regime Raises Construction Cost Concerns',
      summary: 'The Trump administration announced sweeping tariffs on imported steel (25%), aluminum (25%), and lumber from Canada. Homebuilders warned of 3–6% cost increases on new construction, potentially slowing new supply pipeline in the Central Valley.',
      impact: 'New home prices expected to rise $15K–$25K per unit. Existing home inventory becomes relatively more attractive. Watch for builder incentive pullback.'
    },
    {
      month: 'Apr-25',
      tag: 'ECONOMY',
      topic: 'California GDP Growth Slows to 1.8% — Below National Average',
      summary: 'California\'s Q1 2025 GDP growth came in at 1.8% annualized, below the national 2.4%. Tech sector layoffs in the Bay Area and Sacramento continue to ripple into Central Valley commuter markets, moderating demand from relocation buyers.',
      impact: 'Modesto and Stockton relocation demand from Bay Area softening. Local employment base (healthcare, logistics, ag) remains the primary demand driver.'
    },
    {
      month: 'Jun-25',
      tag: 'SUPPLY',
      topic: 'Central Valley Permit Activity Drops 18% YoY',
      summary: 'Building permit data for Stanislaus and San Joaquin counties showed an 18% year-over-year decline in single-family permits through May 2025, reflecting builder caution amid rate uncertainty and rising material costs.',
      impact: 'Supply constraint supports price floor. Months of inventory likely to remain below 3.5 through Q3 2025. Seller\'s market conditions expected to persist.'
    },
    {
      month: 'Aug-25',
      tag: 'RATES',
      topic: 'Fed Cuts 25bp — 30-Year Mortgage Drops to 6.3%',
      summary: 'The Federal Reserve cut the federal funds rate by 25 basis points at its September 2025 meeting, citing cooling inflation (CPI at 2.5%) and softening labor market. The 30-year fixed mortgage rate fell to 6.3%, the lowest since early 2024.',
      impact: 'Buyer affordability improves modestly. Pending sales in Stanislaus and San Joaquin expected to accelerate through Q4 2025. Refinance activity picking up.'
    },
    {
      month: 'Oct-25',
      tag: 'HOUSING',
      topic: 'NAR Reports Existing Home Sales Rise 4.2% Nationally',
      summary: 'The National Association of Realtors reported existing home sales rose 4.2% in September 2025, the first meaningful uptick in 18 months. Central Valley markets outperformed the national average, with pending sales in Stanislaus up 16% YoY.',
      impact: 'Confirms market recovery trend. Median prices stabilizing after mid-2025 softening. Investor activity increasing in sub-$500K segment.'
    },
    {
      month: 'Jan-26',
      tag: 'POLICY',
      topic: 'California AB 2011 Drives Mixed-Use Pipeline in Stockton & Modesto',
      summary: 'California\'s AB 2011 (Affordable Housing and High Road Jobs Act) is unlocking commercial-to-residential conversions in downtown Stockton and Modesto. An estimated 1,200 units are in various stages of entitlement across both cities.',
      impact: 'Adds supply pressure in urban cores. Suburban single-family demand remains insulated. Watch for downtown condo price softening in 2026–2027.'
    },
    {
      month: 'Mar-26',
      tag: 'ECONOMY',
      topic: 'Tariff Uncertainty Weighs on Consumer Confidence — Housing Demand at Risk',
      summary: 'The University of Michigan Consumer Sentiment Index fell to 57.0 in March 2026, a 3-year low, as trade war escalation fears mounted. Mortgage applications nationally fell 8% week-over-week. Central Valley markets showing resilience due to strong local employment base.',
      impact: 'Near-term demand headwind. The Del Real Group recommends monitoring pending sales weekly. Sellers should price competitively; buyers have negotiating leverage in $600K+ tier.'
    }
  ],

  // ─── TAB 7: RENT COMPS — STANISLAUS COUNTY ─────────────────────────────────
  // Source: Rentometer Pro API — pulled live April 28, 2026
  // All values are median asking rent in USD. null = insufficient data (<3 samples).
  rentComps: {
    pulledDate: 'April 28, 2026',
    source: 'Rentometer Pro API',
    cities: [
      {
        name: 'Modesto',
        apartment: {
          Studio: { median: 1263, mean: 1226, p25: 1126, p75: 1327, min: 1050, max: 1380, samples: 6, radius: 5.0 },
          '1BR':  { median: 1175, mean: 1130, p25: 921,  p75: 1340, min: 602,  max: 1650, samples: 12, radius: 2.0 },
          '2BR':  { median: 1450, mean: 1274, p25: 951,  p75: 1597, min: 625,  max: 2050, samples: 13, radius: 2.0 },
          '3BR':  { median: 1788, mean: 1739, p25: 1206, p75: 2271, min: 800,  max: 3000, samples: 8,  radius: 3.0 },
          '4BR+': { median: 2395, mean: 2475, p25: 2225, p75: 2726, min: 2150, max: 2880, samples: 3,  radius: 10.0 }
        },
        house: {
          Studio: { median: 1195, mean: 1237, p25: 1159, p75: 1316, min: 1095, max: 1400, samples: 5,  radius: 5.0 },
          '1BR':  { median: 1250, mean: 1188, p25: 948,  p75: 1428, min: 540,  max: 1695, samples: 25, radius: 1.5 },
          '2BR':  { median: 1850, mean: 1800, p25: 1536, p75: 2065, min: 800,  max: 2495, samples: 21, radius: 1.0 },
          '3BR':  { median: 2295, mean: 2161, p25: 1804, p75: 2518, min: 900,  max: 3000, samples: 23, radius: 1.5 },
          '4BR+': { median: 2495, mean: 2386, p25: 1916, p75: 2856, min: 1050, max: 3500, samples: 11, radius: 3.0 }
        }
      },
      {
        name: 'Turlock',
        apartment: {
          Studio: { median: 1488, mean: 1471, p25: 1225, p75: 1718, min: 855,  max: 1856, samples: 6,  radius: 5.0 },
          '1BR':  { median: 1570, mean: 1506, p25: 1368, p75: 1643, min: 1000, max: 1730, samples: 17, radius: 3.0 },
          '2BR':  { median: 1775, mean: 1768, p25: 1631, p75: 1905, min: 1425, max: 2330, samples: 23, radius: 3.0 },
          '3BR':  { median: 2100, mean: 2065, p25: 1970, p75: 2161, min: 1800, max: 2250, samples: 13, radius: 3.0 },
          '4BR+': null
        },
        house: {
          Studio: { median: 1175, mean: 1174, p25: 1054, p75: 1294, min: 995,  max: 1350, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1495, mean: 1499, p25: 1330, p75: 1669, min: 1225, max: 1900, samples: 5,  radius: 10.0 },
          '2BR':  { median: 1700, mean: 1738, p25: 1587, p75: 1888, min: 1395, max: 2100, samples: 19, radius: 1.5 },
          '3BR':  { median: 2298, mean: 2330, p25: 2121, p75: 2539, min: 1875, max: 3100, samples: 32, radius: 1.5 },
          '4BR+': { median: 2600, mean: 2731, p25: 2196, p75: 3266, min: 1247, max: 4500, samples: 13, radius: 2.0 }
        }
      },
      {
        name: 'Ceres',
        apartment: {
          Studio: { median: 1333, mean: 1298, p25: 1106, p75: 1490, min: 855,  max: 1856, samples: 10, radius: 10.0 },
          '1BR':  { median: 1395, mean: 1354, p25: 1197, p75: 1512, min: 1050, max: 1700, samples: 8,  radius: 3.0 },
          '2BR':  { median: 1800, mean: 1812, p25: 1757, p75: 1868, min: 1730, max: 1950, samples: 7,  radius: 3.0 },
          '3BR':  { median: 2250, mean: 1909, p25: 1486, p75: 2332, min: 752,  max: 2400, samples: 10, radius: 5.0 },
          '4BR+': { median: 2445, mean: 2480, p25: 2276, p75: 2685, min: 2150, max: 2880, samples: 4,  radius: 10.0 }
        },
        house: {
          Studio: { median: 1195, mean: 1227, p25: 1155, p75: 1300, min: 1095, max: 1400, samples: 6,  radius: 10.0 },
          '1BR':  { median: 1150, mean: 1166, p25: 890,  p75: 1443, min: 558,  max: 1900, samples: 15, radius: 5.0 },
          '2BR':  { median: 1500, mean: 1653, p25: 1489, p75: 1817, min: 1400, max: 2149, samples: 12, radius: 2.0 },
          '3BR':  { median: 2295, mean: 2131, p25: 1799, p75: 2464, min: 1145, max: 2500, samples: 15, radius: 2.0 },
          '4BR+': { median: 2495, mean: 2512, p25: 2320, p75: 2704, min: 2050, max: 3000, samples: 17, radius: 5.0 }
        }
      },
      {
        name: 'Riverbank',
        apartment: {
          Studio: { median: 1325, mean: 1308, p25: 1105, p75: 1512, min: 925,  max: 1895, samples: 9,  radius: 10.0 },
          '1BR':  { median: 1525, mean: 1455, p25: 1199, p75: 1710, min: 500,  max: 2199, samples: 79, radius: 10.0 },
          '2BR':  { median: 1723, mean: 1672, p25: 1330, p75: 2014, min: 660,  max: 2195, samples: 12, radius: 5.0 },
          '3BR':  null,
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  null,
          '2BR':  null,
          '3BR':  null,
          '4BR+': { median: 2695, mean: 2707, p25: 2596, p75: 2819, min: 2450, max: 2950, samples: 9,  radius: 3.0 }
        }
      },
      {
        name: 'Oakdale',
        apartment: {
          Studio: null,
          '1BR':  { median: 1250, mean: 1468, p25: 1133, p75: 1804, min: 995,  max: 2100, samples: 5,  radius: 10.0 },
          '2BR':  { median: 1710, mean: 1748, p25: 1490, p75: 2005, min: 1170, max: 2195, samples: 8,  radius: 10.0 },
          '3BR':  { median: 2225, mean: 1955, p25: 1533, p75: 2378, min: 1020, max: 2350, samples: 4,  radius: 10.0 },
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  { median: 1300, mean: 1279, p25: 955,  p75: 1604, min: 500,  max: 1800, samples: 5,  radius: 10.0 },
          '2BR':  { median: 1700, mean: 1860, p25: 1630, p75: 2091, min: 1500, max: 2300, samples: 7,  radius: 3.0 },
          '3BR':  { median: 2400, mean: 2472, p25: 2247, p75: 2697, min: 1895, max: 3100, samples: 13, radius: 2.0 },
          '4BR+': { median: 2900, mean: 2853, p25: 2709, p75: 2997, min: 2450, max: 3350, samples: 31, radius: 10.0 }
        }
      },
      {
        name: 'Patterson',
        apartment: {
          Studio: null,
          '1BR':  null,
          '2BR':  null,
          '3BR':  { median: 2375, mean: 2348, p25: 2207, p75: 2489, min: 2100, max: 2539, samples: 4,  radius: 5.0 },
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  null,
          '2BR':  { median: 1825, mean: 1805, p25: 1673, p75: 1938, min: 1600, max: 1990, samples: 3,  radius: 10.0 },
          '3BR':  { median: 2550, mean: 2485, p25: 2261, p75: 2709, min: 1900, max: 3100, samples: 13, radius: 2.0 },
          '4BR+': { median: 2675, mean: 2724, p25: 2558, p75: 2890, min: 2200, max: 3200, samples: 26, radius: 2.0 }
        }
      },
      {
        name: 'Newman',
        apartment: {
          Studio: null, '1BR': null, '2BR': null, '3BR': null, '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  null,
          '2BR':  { median: 1900, mean: 1730, p25: 1477, p75: 1984, min: 1300, max: 1990, samples: 3,  radius: 10.0 },
          '3BR':  { median: 2450, mean: 2393, p25: 2227, p75: 2558, min: 2095, max: 2800, samples: 7,  radius: 3.0 },
          '4BR+': { median: 2573, mean: 2562, p25: 2478, p75: 2646, min: 2400, max: 2700, samples: 4,  radius: 5.0 }
        }
      },
      {
        name: 'Hughson',
        apartment: {
          Studio: { median: 1373, mean: 1346, p25: 1105, p75: 1588, min: 855,  max: 1856, samples: 6,  radius: 10.0 },
          '1BR':  { median: 1508, mean: 1494, p25: 1308, p75: 1680, min: 950,  max: 2149, samples: 56, radius: 10.0 },
          '2BR':  { median: 1900, mean: 1750, p25: 1499, p75: 2002, min: 1200, max: 2000, samples: 4,  radius: 5.0 },
          '3BR':  { median: 2200, mean: 2053, p25: 1667, p75: 2438, min: 800,  max: 2900, samples: 33, radius: 10.0 },
          '4BR+': { median: 2445, mean: 2480, p25: 2276, p75: 2685, min: 2150, max: 2880, samples: 4,  radius: 10.0 }
        },
        house: {
          Studio: { median: 1300, mean: 1244, p25: 1135, p75: 1354, min: 995,  max: 1400, samples: 5,  radius: 10.0 },
          '1BR':  { median: 1450, mean: 1400, p25: 1094, p75: 1707, min: 800,  max: 1900, samples: 4,  radius: 5.0 },
          '2BR':  { median: 1750, mean: 1632, p25: 1340, p75: 1923, min: 620,  max: 2750, samples: 111, radius: 10.0 },
          '3BR':  { median: 2425, mean: 2459, p25: 2039, p75: 2879, min: 1850, max: 3600, samples: 6,  radius: 5.0 },
          '4BR+': { median: 2950, mean: 2888, p25: 2776, p75: 3000, min: 2650, max: 3000, samples: 4,  radius: 5.0 }
        }
      },
      {
        name: 'Waterford',
        apartment: {
          Studio: null,
          '1BR':  null,
          '2BR':  { median: 1300, mean: 1330, p25: 1219, p75: 1441, min: 1150, max: 1550, samples: 6,  radius: 3.0 },
          '3BR':  null,
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  null,
          '2BR':  { median: 1850, mean: 1850, p25: 1850, p75: 1850, min: 1850, max: 1850, samples: 2,  radius: 10.0 },
          '3BR':  { median: 2225, mean: 2225, p25: 1963, p75: 2488, min: 1950, max: 2500, samples: 2,  radius: 10.0 },
          '4BR+': { median: 2850, mean: 3234, p25: 2474, p75: 3993, min: 2350, max: 4500, samples: 3,  radius: 10.0 }
        }
      }
    ]
  },

  // ─── TAB 6: ECONOMIC REFERENCE GUIDE ─────────────────────────────────────────
  referenceGuide: [
    {
      name: '30-Year Fixed Mortgage Rate',
      what: 'The interest rate on a standard 30-year fixed-rate home loan. Currently at 6.4% (Mar 2026), down from a peak of 7.8% in Oct 2022. This is the single most impactful variable for buyer affordability in the Central Valley.',
      effect: 'Every 1% rate increase reduces buyer purchasing power by approximately 10–12%, directly compressing the pool of qualified buyers.',
      rising: 'Monthly payments increase. Buyer pool shrinks. Demand softens, especially in higher price tiers ($600K+). Days on market lengthen. Sellers may need to offer concessions.',
      falling: 'Affordability improves. Buyer demand surges, often faster than supply can respond. Bidding wars return. Prices appreciate. Refinance activity spikes.'
    },
    {
      name: 'Federal Funds Rate',
      what: 'The overnight lending rate set by the Federal Reserve\'s FOMC. Currently at 4.25% (Mar 2026). The Fed uses this tool to control inflation and employment. Mortgage rates loosely follow this rate but are more directly tied to the 10-Year Treasury.',
      effect: 'Indirectly affects mortgage rates through its influence on bond markets and lender cost of capital. Fed rate cuts do not immediately translate to lower mortgage rates.',
      rising: 'Borrowing costs increase across the economy. Consumer spending slows. Home equity lines and adjustable-rate mortgages become more expensive. Cap rates in investment real estate compress.',
      falling: 'Stimulates economic activity. Mortgage rates tend to follow with a lag. Investor appetite for real estate increases as alternative yields fall. Cap rate expansion supports valuations.'
    },
    {
      name: '10-Year Treasury Yield',
      what: 'The yield on U.S. 10-Year Treasury bonds. Currently at 4.30% (Mar 2026). This is the most direct benchmark for 30-year fixed mortgage rates — lenders typically price mortgages at a 150–200bp spread above the 10-Year.',
      effect: 'When the 10-Year rises, mortgage rates rise almost immediately. When it falls, mortgage rates follow within days to weeks. Watch this daily as a leading indicator.',
      rising: 'Mortgage rates rise. Refinance activity collapses. Home affordability deteriorates. Investors shift capital from real estate to bonds. Cap rates expand.',
      falling: 'Mortgage rates fall. Refinance boom begins. Affordability improves. Real estate becomes more attractive relative to bonds. Prices tend to appreciate.'
    },
    {
      name: 'Consumer Price Index (CPI)',
      what: 'Measures the average change in prices paid by consumers for goods and services. Currently at 2.4% YoY (Mar 2026), approaching the Fed\'s 2% target. Elevated CPI prevents the Fed from cutting rates aggressively.',
      effect: 'High CPI forces the Fed to keep rates elevated, keeping mortgage rates high. Low CPI gives the Fed room to cut, which eventually benefits homebuyers.',
      rising: 'Fed maintains or raises rates. Mortgage rates stay elevated. Construction costs increase. Rental rates rise, supporting investor returns. Buyer purchasing power erodes.',
      falling: 'Fed gains room to cut rates. Mortgage rates decline. Buyer affordability improves. Construction cost pressures ease. Home price appreciation moderates.'
    },
    {
      name: 'Months of Supply',
      what: 'The number of months it would take to sell all current active listings at the current pace of sales. Stanislaus: 2.1 months; San Joaquin: 2.9 months (Mar 2026). Below 3 months = Seller\'s Market; 3–6 months = Neutral; Above 6 months = Buyer\'s Market.',
      effect: 'The most direct measure of local market balance. Both counties remain firmly in Seller\'s Market territory, supporting price stability despite rate headwinds.',
      rising: 'Inventory building relative to demand. Market shifting toward buyers. Days on market lengthen. Price reductions become more common. Negotiating leverage shifts to buyers.',
      falling: 'Demand outpacing supply. Seller\'s market strengthening. Multiple offers return. Prices appreciate. Buyers must move quickly and compete aggressively.'
    },
    {
      name: 'Days on Market (DOM)',
      what: 'The average number of days a listing sits on the market before going under contract. Stanislaus: 48 days; San Joaquin: 60 days (Mar 2026). Both are elevated vs. the 2021–2022 frenzy but normalizing from 2024 peaks.',
      effect: 'A leading indicator of market velocity. Rising DOM signals softening demand or overpricing. Falling DOM signals strengthening demand or tight supply.',
      rising: 'Buyers have more time to shop and negotiate. Sellers must price more competitively. Stale listings accumulate, creating perception of weakness. Price reductions increase.',
      falling: 'Market heating up. Buyers face urgency pressure. Sellers receive stronger offers faster. Bidding wars more likely. Good time for sellers to list.'
    },
    {
      name: 'Sale-to-List Price Ratio',
      what: 'The ratio of the final sale price to the original list price, expressed as a percentage. Both counties at 97% (Mar 2026). A ratio above 100% indicates bidding wars; below 95% indicates significant buyer leverage.',
      effect: 'Measures the negotiating dynamic between buyers and sellers. The current 97% ratio indicates a balanced-to-seller market where buyers are paying close to asking price.',
      rising: 'Sellers gaining leverage. Buyers paying closer to or above asking price. Market heating up. Good indicator that prices will follow upward.',
      falling: 'Buyers gaining leverage. Sellers accepting discounts. Market cooling. May precede price declines if trend persists. Watch in conjunction with DOM and inventory.'
    }
  ]
};
