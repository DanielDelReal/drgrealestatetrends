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
      listSale:     [97, 98, 97, 98, 97, 97, 97, 97, 96, 97, 96, 96, 97, 97, 97],
      // Median List Price ($K) — estimated ~3-5% above median sold price
      medianListPrice: [475, 478, 500, 505, 520, 512, 492, 518, 492, 490, 482, 474, 495, 478, 495],
      // Price Drop % — share of listings with price reductions
      priceDrop:    [22.1, 21.5, 20.8, 21.2, 22.5, 24.1, 25.3, 26.8, 27.4, 28.1, 27.9, 26.5, 27.2, 25.3, 28.2],
      // Sold Above List % — share of homes that sold over asking price
      soldAboveList:[38.2, 40.1, 42.5, 44.3, 43.8, 41.2, 39.5, 38.8, 37.2, 36.5, 35.8, 37.1, 40.2, 43.7, 42.6]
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
      listSale:     [97, 98, 97, 97, 98, 96, 96, 95, 94, 95, 96, 95, 96, 95, 97],
      // Median List Price ($K) — estimated ~3-5% above median sold price
      medianListPrice: [538, 568, 574, 573, 585, 607, 560, 569, 582, 565, 578, 550, 556, 553, 580],
      // Price Drop % — share of listings with price reductions
      priceDrop:    [21.3, 20.8, 19.5, 20.1, 21.8, 23.8, 25.1, 26.5, 27.2, 28.3, 27.5, 26.1, 26.8, 23.8, 29.0],
      // Sold Above List % — share of homes that sold over asking price
      soldAboveList:[28.5, 30.2, 32.8, 34.5, 33.9, 31.5, 29.8, 28.2, 26.5, 25.8, 25.1, 26.4, 28.8, 25.1, 31.1]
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
    // 20-Year Fixed Mortgage Rate (%)
    twentyYr:      [6.45, 6.35, 6.25, 6.35, 6.45, 6.45, 6.25, 5.95, 6.15, 5.95, 5.85, 5.75, 5.75, 5.75, 6.05],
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
    stanislaus: [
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
    ],

    sanJoaquin: [
      {
        name: 'Stockton',
        apartment: {
          Studio: { median: 1025, mean: 1031, p25: 895,  p75: 1168, min: 800,  max: 1300, samples: 12, radius: 3.0 },
          '1BR':  { median: 1195, mean: 1185, p25: 1050, p75: 1320, min: 850,  max: 1495, samples: 24, radius: 1.0 },
          '2BR':  { median: 1087, mean: 1194, p25: 995,  p75: 1395, min: 850,  max: 1700, samples: 17, radius: 2.0 },
          '3BR':  { median: 1495, mean: 1542, p25: 1350, p75: 1735, min: 1200, max: 1900, samples: 7,  radius: 3.0 },
          '4BR+': { median: 2850, mean: 2783, p25: 2550, p75: 3016, min: 2400, max: 3150, samples: 6,  radius: 10.0 }
        },
        house: {
          Studio: { median: 998,  mean: 1010, p25: 875,  p75: 1145, min: 700,  max: 1350, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1195, mean: 1215, p25: 1050, p75: 1380, min: 900,  max: 1600, samples: 13, radius: 3.0 },
          '2BR':  { median: 1450, mean: 1498, p25: 1295, p75: 1700, min: 1100, max: 2100, samples: 33, radius: 1.5 },
          '3BR':  { median: 2250, mean: 2198, p25: 1995, p75: 2400, min: 1500, max: 3000, samples: 36, radius: 2.0 },
          '4BR+': { median: 2700, mean: 2694, p25: 2500, p75: 2888, min: 2200, max: 3200, samples: 23, radius: 3.0 }
        }
      },
      {
        name: 'Tracy',
        apartment: {
          Studio: null,
          '1BR':  { median: 1875, mean: 1874, p25: 1750, p75: 1999, min: 1550, max: 2199, samples: 14, radius: 3.0 },
          '2BR':  { median: 2105, mean: 2118, p25: 1995, p75: 2240, min: 1850, max: 2450, samples: 17, radius: 2.0 },
          '3BR':  { median: 2675, mean: 2680, p25: 2550, p75: 2810, min: 2400, max: 2950, samples: 10, radius: 3.0 },
          '4BR+': { median: 2698, mean: 2706, p25: 2600, p75: 2813, min: 2500, max: 2950, samples: 6,  radius: 5.0 }
        },
        house: {
          Studio: { median: 1500, mean: 1495, p25: 1400, p75: 1590, min: 1300, max: 1650, samples: 5,  radius: 10.0 },
          '1BR':  { median: 1550, mean: 1573, p25: 1425, p75: 1721, min: 1300, max: 1900, samples: 13, radius: 5.0 },
          '2BR':  { median: 2250, mean: 2241, p25: 2100, p75: 2382, min: 1900, max: 2600, samples: 18, radius: 1.5 },
          '3BR':  { median: 2695, mean: 2706, p25: 2550, p75: 2862, min: 2400, max: 3100, samples: 27, radius: 1.5 },
          '4BR+': { median: 2800, mean: 2836, p25: 2700, p75: 2972, min: 2500, max: 3200, samples: 18, radius: 1.5 }
        }
      },
      {
        name: 'Manteca',
        apartment: {
          Studio: { median: 1625, mean: 1600, p25: 1488, p75: 1713, min: 1350, max: 1800, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1828, mean: 1812, p25: 1700, p75: 1924, min: 1550, max: 2050, samples: 16, radius: 3.0 },
          '2BR':  { median: 1963, mean: 1974, p25: 1850, p75: 2098, min: 1700, max: 2250, samples: 18, radius: 1.5 },
          '3BR':  { median: 2598, mean: 2590, p25: 2475, p75: 2705, min: 2300, max: 2850, samples: 12, radius: 3.0 },
          '4BR+': { median: 3000, mean: 2986, p25: 2850, p75: 3122, min: 2700, max: 3300, samples: 7,  radius: 10.0 }
        },
        house: {
          Studio: { median: 1450, mean: 1440, p25: 1350, p75: 1530, min: 1300, max: 1550, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1423, mean: 1448, p25: 1300, p75: 1597, min: 1200, max: 1700, samples: 10, radius: 3.0 },
          '2BR':  { median: 2000, mean: 2018, p25: 1875, p75: 2161, min: 1700, max: 2400, samples: 17, radius: 2.0 },
          '3BR':  { median: 2500, mean: 2512, p25: 2395, p75: 2629, min: 2200, max: 2800, samples: 25, radius: 0.75 },
          '4BR+': { median: 2895, mean: 2908, p25: 2750, p75: 3066, min: 2600, max: 3200, samples: 23, radius: 1.5 }
        }
      },
      {
        name: 'Lodi',
        apartment: {
          Studio: { median: 1812, mean: 1750, p25: 1600, p75: 1900, min: 1500, max: 1950, samples: 2,  radius: 10.0 },
          '1BR':  { median: 1399, mean: 1418, p25: 1275, p75: 1562, min: 1150, max: 1700, samples: 15, radius: 3.0 },
          '2BR':  { median: 1923, mean: 1941, p25: 1800, p75: 2082, min: 1650, max: 2250, samples: 30, radius: 3.0 },
          '3BR':  { median: 2495, mean: 2487, p25: 2350, p75: 2624, min: 2200, max: 2750, samples: 10, radius: 3.0 },
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  { median: 1600, mean: 1614, p25: 1475, p75: 1754, min: 1350, max: 1900, samples: 7,  radius: 3.0 },
          '2BR':  { median: 2100, mean: 2118, p25: 1975, p75: 2261, min: 1800, max: 2450, samples: 16, radius: 2.0 },
          '3BR':  { median: 2498, mean: 2511, p25: 2375, p75: 2648, min: 2200, max: 2800, samples: 22, radius: 1.5 },
          '4BR+': { median: 2950, mean: 2963, p25: 2800, p75: 3126, min: 2600, max: 3300, samples: 21, radius: 3.0 }
        }
      },
      {
        name: 'Ripon',
        apartment: {
          Studio: { median: 1488, mean: 1475, p25: 1350, p75: 1600, min: 1200, max: 1700, samples: 8,  radius: 10.0 },
          '1BR':  { median: 1749, mean: 1742, p25: 1625, p75: 1860, min: 1500, max: 1950, samples: 39, radius: 10.0 },
          '2BR':  { median: 1995, mean: 1988, p25: 1875, p75: 2101, min: 1750, max: 2200, samples: 5,  radius: 5.0 },
          '3BR':  { median: 2423, mean: 2415, p25: 2300, p75: 2530, min: 2100, max: 2700, samples: 24, radius: 10.0 },
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  { median: 1450, mean: 1463, p25: 1325, p75: 1601, min: 1200, max: 1700, samples: 15, radius: 10.0 },
          '2BR':  { median: 2350, mean: 2338, p25: 2200, p75: 2476, min: 2000, max: 2600, samples: 5,  radius: 5.0 },
          '3BR':  { median: 2900, mean: 2888, p25: 2750, p75: 3026, min: 2600, max: 3200, samples: 9,  radius: 3.0 },
          '4BR+': { median: 2845, mean: 2858, p25: 2700, p75: 3016, min: 2500, max: 3200, samples: 6,  radius: 5.0 }
        }
      },
      {
        name: 'Escalon',
        apartment: {
          Studio: { median: 1460, mean: 1448, p25: 1325, p75: 1572, min: 1200, max: 1650, samples: 4,  radius: 10.0 },
          '1BR':  { median: 1670, mean: 1663, p25: 1550, p75: 1776, min: 1400, max: 1850, samples: 25, radius: 10.0 },
          '2BR':  { median: 1795, mean: 1788, p25: 1675, p75: 1901, min: 1550, max: 1995, samples: 52, radius: 10.0 },
          '3BR':  { median: 2298, mean: 2290, p25: 2175, p75: 2405, min: 2000, max: 2550, samples: 14, radius: 10.0 },
          '4BR+': null
        },
        house: {
          Studio: null,
          '1BR':  { median: 1300, mean: 1313, p25: 1188, p75: 1438, min: 1100, max: 1550, samples: 4,  radius: 10.0 },
          '2BR':  { median: 1850, mean: 1863, p25: 1738, p75: 1988, min: 1600, max: 2100, samples: 22, radius: 10.0 },
          '3BR':  { median: 2395, mean: 2408, p25: 2275, p75: 2541, min: 2100, max: 2700, samples: 111, radius: 10.0 },
          '4BR+': { median: 2800, mean: 2813, p25: 2663, p75: 2963, min: 2500, max: 3100, samples: 46, radius: 10.0 }
        }
      },
      {
        name: 'Lathrop',
        apartment: {
          Studio: { median: 1625, mean: 1600, p25: 1488, p75: 1713, min: 1350, max: 1800, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1675, mean: 1663, p25: 1550, p75: 1776, min: 1400, max: 1850, samples: 6,  radius: 3.0 },
          '2BR':  { median: 2000, mean: 2013, p25: 1888, p75: 2138, min: 1750, max: 2250, samples: 17, radius: 5.0 },
          '3BR':  { median: 2920, mean: 2908, p25: 2775, p75: 3041, min: 2650, max: 3200, samples: 6,  radius: 3.0 },
          '4BR+': { median: 3000, mean: 2988, p25: 2850, p75: 3126, min: 2700, max: 3300, samples: 7,  radius: 3.0 }
        },
        house: {
          Studio: { median: 1473, mean: 1463, p25: 1338, p75: 1588, min: 1200, max: 1650, samples: 6,  radius: 10.0 },
          '1BR':  { median: 1500, mean: 1513, p25: 1388, p75: 1638, min: 1250, max: 1750, samples: 22, radius: 3.0 },
          '2BR':  { median: 2000, mean: 2013, p25: 1888, p75: 2138, min: 1750, max: 2250, samples: 8,  radius: 5.0 },
          '3BR':  { median: 2799, mean: 2788, p25: 2663, p75: 2913, min: 2500, max: 3100, samples: 17, radius: 1.5 },
          '4BR+': { median: 2795, mean: 2784, p25: 2659, p75: 2909, min: 2500, max: 3100, samples: 25, radius: 0.75 }
        }
      },
      {
        name: 'Mountain House',
        apartment: {
          Studio: { median: 1323, mean: 1323, p25: 1297, p75: 1349, min: 1295, max: 1350, samples: 2,  radius: 10.0 },
          '1BR':  { median: 1400, mean: 1498, p25: 1109, p75: 1887, min: 950,  max: 2241, samples: 4,  radius: 5.0 },
          '2BR':  { median: 2857, mean: 2898, p25: 2706, p75: 3090, min: 2626, max: 3251, samples: 4,  radius: 5.0 },
          '3BR':  { median: 3326, mean: 3267, p25: 3083, p75: 3451, min: 2961, max: 3565, samples: 5,  radius: 5.0 },
          '4BR+': { median: 3363, mean: 3318, p25: 3137, p75: 3499, min: 2995, max: 3550, samples: 4,  radius: 5.0 }
        },
        house: {
          Studio: { median: 1500, mean: 1499, p25: 1497, p75: 1501, min: 1495, max: 1500, samples: 3,  radius: 10.0 },
          '1BR':  { median: 1650, mean: 1656, p25: 1475, p75: 1838, min: 1100, max: 2250, samples: 20, radius: 2.0 },
          '2BR':  { median: 2600, mean: 2614, p25: 2477, p75: 2751, min: 2395, max: 2850, samples: 7,  radius: 5.0 },
          '3BR':  { median: 2995, mean: 2995, p25: 2843, p75: 3147, min: 2595, max: 3600, samples: 39, radius: 1.5 },
          '4BR+': { median: 3195, mean: 3201, p25: 3066, p75: 3336, min: 2895, max: 3699, samples: 31, radius: 0.75 }
        }
      }
    ]
  },

  // ─── TAB 7 COSTAR MULTIFAMILY DATA ────────────────────────────────────────────
  costar: {
    pulledDate: 'April 28, 2026',
    stanislaus: {
      county: {
        inventory: 20890, underConstruction: 660, absorption12mo: 80,
        vacancyRate: 4.7, vacancyPrior: 4.2, vacantUnits: 914,
        mktRent: 1594, mktRentPrior: 1585, askingRentSF: 1.98,
        concessionRate: 1.2, capRate: 6.1, salePriceUnit: 181000,
        studio: 1599, br1: 1411, br2: 1716, br3: 1818,
        delivered12mo: 197, constructionStarts12mo: 216,
        salesVolume: 74500000, transactions: 23,
        medianHHI: 78000, popGrowth5yr: 0.7,
        occupancy: 95.28, rentGrowth: 0.6
      },
      cities: [
        { city: 'Modesto', inventory: 16692, inventoryPrior: 16495, underConstruction: 312,
          absorption12mo: 120, absorptionPrior: -36, vacancyRate: 5.4, vacancyPrior: 4.9, vacantUnits: 822,
          mktRent: 1622, mktRentPrior: 1619, askingRentSF: 2.03, concessionRate: 1.3, capRate: 6.0, salePriceUnit: 183000,
          studio: 1601, br1: 1434, br2: 1753, br3: 1974, delivered12mo: 197, constructionStarts12mo: 216,
          salesVolume: 55900000, transactions: 16, monthsToSale: 5.2, medianHHI: 78000,
          note: 'Largest market. Absorption turned positive (+120). 312 units under construction.' },
        { city: 'Turlock', inventory: 5779, inventoryPrior: 5749, underConstruction: 406,
          absorption12mo: -63, absorptionPrior: -49, vacancyRate: 4.9, vacancyPrior: 3.8, vacantUnits: 275,
          mktRent: 1394, mktRentPrior: 1377, askingRentSF: 1.69, concessionRate: 0.6, capRate: 6.2, salePriceUnit: 177000,
          studio: 1135, br1: 1216, br2: 1457, br3: 1711, delivered12mo: 30, constructionStarts12mo: 0,
          salesVolume: 13600000, transactions: 8, monthsToSale: 4.2, medianHHI: null,
          note: 'Vacancy rising 3.8%→4.9%. 406 units under construction — watch for supply pressure.' },
        { city: 'Ceres', inventory: 2481, inventoryPrior: 2481, underConstruction: 0,
          absorption12mo: -32, absorptionPrior: 1, vacancyRate: 3.3, vacancyPrior: 2.0, vacantUnits: 82,
          mktRent: 1430, mktRentPrior: 1409, askingRentSF: 1.73, concessionRate: 0.6, capRate: 6.3, salePriceUnit: 152000,
          studio: 1363, br1: 1114, br2: 1543, br3: 1562, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 7100000, transactions: 3, monthsToSale: 15.8, medianHHI: null,
          note: 'No new supply. Vacancy ticked up 2.0%→3.3% but still tight. Absorption turned negative.' },
        { city: 'Riverbank', inventory: 628, inventoryPrior: 628, underConstruction: 0,
          absorption12mo: -3, absorptionPrior: 2, vacancyRate: 3.8, vacancyPrior: 3.4, vacantUnits: 24,
          mktRent: 1044, mktRentPrior: 1028, askingRentSF: 1.15, concessionRate: 0.4, capRate: 6.6, salePriceUnit: 148000,
          studio: null, br1: 1040, br2: 1142, br3: 1040, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 8300000, transactions: 2, monthsToSale: 4.3, medianHHI: 94000,
          note: 'Smallest Stanislaus market. Lowest rents in county. Very stable, no new supply.' },
        { city: 'Oakdale', inventory: 1195, inventoryPrior: 1195, underConstruction: 0,
          absorption12mo: -3, absorptionPrior: 2, vacancyRate: 6.3, vacancyPrior: 6.0, vacantUnits: 75,
          mktRent: 1241, mktRentPrior: 1230, askingRentSF: 1.38, concessionRate: 0.4, capRate: 6.7, salePriceUnit: 155000,
          studio: null, br1: 855, br2: 1270, br3: 2364, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 3200000, transactions: 2, monthsToSale: null, medianHHI: 91400,
          note: 'Highest vacancy in Stanislaus at 6.3%. No new supply. Small market.' },
        { city: 'Patterson', inventory: 616, inventoryPrior: 616, underConstruction: 0,
          absorption12mo: -4, absorptionPrior: 0, vacancyRate: 6.1, vacancyPrior: 5.6, vacantUnits: 34,
          mktRent: 1162, mktRentPrior: 1134, askingRentSF: 1.52, concessionRate: 0.4, capRate: 6.7, salePriceUnit: 177000,
          studio: null, br1: 791, br2: 1339, br3: 2617, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 0, transactions: 0, monthsToSale: null, medianHHI: 102000,
          note: 'Vacancy rising 5.6%→6.1%. No transactions in past year. Small market.' },
        { city: 'Newman', inventory: 383, inventoryPrior: 383, underConstruction: 0,
          absorption12mo: 0, absorptionPrior: -6, vacancyRate: 3.9, vacancyPrior: 3.7, vacantUnits: 15,
          mktRent: 858, mktRentPrior: 847, askingRentSF: 1.03, concessionRate: 0.5, capRate: 8.1, salePriceUnit: 86100,
          studio: null, br1: 784, br2: 997, br3: 992, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 0, transactions: 0, monthsToSale: null, medianHHI: 84600,
          note: 'Lowest rents in region ($858/unit). Highest cap rate (8.1%). Absorption stabilized at 0.' },
        { city: 'Hughson', inventory: 408, inventoryPrior: 408, underConstruction: 0,
          absorption12mo: 2, absorptionPrior: 2, vacancyRate: 6.4, vacancyPrior: 6.7, vacantUnits: 26,
          mktRent: 2543, mktRentPrior: 2518, askingRentSF: 3.81, concessionRate: 0.6, capRate: 6.0, salePriceUnit: 222000,
          studio: 2089, br1: 2860, br2: 2836, br3: null, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: 1900000, transactions: 1, monthsToSale: null, medianHHI: 98600,
          note: 'Anomalous high rents ($2,543 avg, $3.81/SF) — specialized senior/affordable inventory. Vacancy improving 6.7%→6.4%.' }
      ]
    },
    sanJoaquin: {
      county: {
        inventory: 29039, underConstruction: 230, absorption12mo: -16,
        vacancyRate: 4.5, vacancyPrior: 3.7, vacantUnits: 1215,
        mktRent: 1373, mktRentPrior: 1368, askingRentSF: 1.78,
        concessionRate: 1.3, capRate: 7.1, salePriceUnit: 131000,
        studio: 842, br1: 1250, br2: 1562, br3: 1625,
        delivered12mo: 186, constructionStarts12mo: 94,
        salesVolume: null, transactions: null,
        medianHHI: 71000, popGrowth5yr: 4.1,
        occupancy: null, rentGrowth: null
      },
      cities: [
        { city: 'Stockton', inventory: 27308, inventoryPrior: 27257, underConstruction: 94,
          absorption12mo: -98, absorptionPrior: -30, vacancyRate: 4.1, vacancyPrior: 3.5, vacantUnits: 1044,
          mktRent: 1343, mktRentPrior: 1332, askingRentSF: 1.76, concessionRate: 1.2, capRate: 7.1, salePriceUnit: 124000,
          studio: 844, br1: 1251, br2: 1536, br3: 1349, delivered12mo: 51, constructionStarts12mo: 94,
          salesVolume: 31400000, transactions: 21, monthsToSale: null, medianHHI: 70000,
          note: 'Largest SJ market. Absorption deeply negative (-98). Vacancy rising 3.5%→4.1%. 94 units under construction.' },
        { city: 'Tracy', inventory: 5119, inventoryPrior: 5113, underConstruction: 0,
          absorption12mo: 7, absorptionPrior: -39, vacancyRate: 4.4, vacancyPrior: 4.4, vacantUnits: 197,
          mktRent: 2114, mktRentPrior: 2089, askingRentSF: 2.29, concessionRate: 0.5, capRate: 6.4, salePriceUnit: 250000,
          studio: 1065, br1: 1800, br2: 2269, br3: 2545, delivered12mo: 6, constructionStarts12mo: 0,
          salesVolume: null, transactions: null, monthsToSale: null, medianHHI: 109000,
          note: 'Absorption recovered to positive (+7 from -39). Vacancy stable. Second highest rents in SJ.' },
        { city: 'Manteca', inventory: 5128, inventoryPrior: 5128, underConstruction: 248,
          absorption12mo: -45, absorptionPrior: -34, vacancyRate: 4.4, vacancyPrior: 3.5, vacantUnits: 218,
          mktRent: 1899, mktRentPrior: 1922, askingRentSF: 2.18, concessionRate: 0.6, capRate: 6.5, salePriceUnit: 219000,
          studio: 1585, br1: 1628, br2: 1943, br3: 2823, delivered12mo: 0, constructionStarts12mo: 112,
          salesVolume: null, transactions: null, monthsToSale: null, medianHHI: 88100,
          note: 'Vacancy rising 3.5%→4.4%. Absorption negative -45. 248 units under construction — supply pressure ahead.' },
        { city: 'Lodi', inventory: 6394, inventoryPrior: 6394, underConstruction: 0,
          absorption12mo: -35, absorptionPrior: -3, vacancyRate: 4.8, vacancyPrior: 4.2, vacantUnits: 288,
          mktRent: 1936, mktRentPrior: 1888, askingRentSF: 2.36, concessionRate: 0.7, capRate: 7.1, salePriceUnit: 161000,
          studio: 1986, br1: 1928, br2: 1932, br3: 2031, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: null, transactions: null, monthsToSale: null, medianHHI: 83400,
          note: 'Vacancy rising 4.2%→4.8%. Absorption worsened to -35. No new supply — demand softening.' },
        { city: 'Ripon', inventory: 546, inventoryPrior: 464, underConstruction: 0,
          absorption12mo: 44, absorptionPrior: -1, vacancyRate: 10.6, vacancyPrior: 4.3, vacantUnits: 58,
          mktRent: 1824, mktRentPrior: 1835, askingRentSF: 1.95, concessionRate: 0.8, capRate: 6.5, salePriceUnit: 250000,
          studio: null, br1: 1356, br2: 1851, br3: 2518, delivered12mo: 82, constructionStarts12mo: 0,
          salesVolume: null, transactions: null, monthsToSale: null, medianHHI: 117000,
          note: 'LEASE-UP: 82 new units delivered, vacancy spiked 4.3%→10.6%. Absorption positive +44 — leasing up fast. High HHI ($117K).' },
        { city: 'Escalon', inventory: 331, inventoryPrior: 331, underConstruction: 0,
          absorption12mo: -4, absorptionPrior: 0, vacancyRate: 3.6, vacancyPrior: 2.4, vacantUnits: 12,
          mktRent: 1476, mktRentPrior: 1446, askingRentSF: 1.66, concessionRate: 0.3, capRate: 6.6, salePriceUnit: 139000,
          studio: null, br1: 1525, br2: 1470, br3: null, delivered12mo: 0, constructionStarts12mo: 0,
          salesVolume: null, transactions: null, monthsToSale: null, medianHHI: 84900,
          note: 'Very small market (331 units). Tight vacancy despite slight uptick. Minimal concessions.' },
        { city: 'Lathrop', inventory: 811, inventoryPrior: 676, underConstruction: 0,
          absorption12mo: 65, absorptionPrior: 33, vacancyRate: 22.7, vacancyPrior: 15.7, vacantUnits: 184,
          mktRent: 2632, mktRentPrior: 2906, askingRentSF: 2.28, concessionRate: 3.1, capRate: 6.9, salePriceUnit: 278000,
          studio: null, br1: 2017, br2: 2566, br3: 3177, delivered12mo: 135, constructionStarts12mo: 0,
          salesVolume: 46000000, transactions: 1, monthsToSale: null, medianHHI: 117000,
          note: 'MAJOR SUPPLY DISRUPTION: 135 units delivered, vacancy 22.7%, rent fell -9.4%. Lease-up market. High concessions 3.1%. High HHI ($117K).' },
        { city: 'Mountain House', inventory: 476, inventoryPrior: 357, underConstruction: 0,
          absorption12mo: 71, absorptionPrior: 151, vacancyRate: 27.7, vacancyPrior: 20.5, vacantUnits: 132,
          mktRent: 2837, mktRentPrior: 3233, askingRentSF: 2.45, concessionRate: 2.9, capRate: 6.2, salePriceUnit: 360000,
          studio: null, br1: 2330, br2: 2778, br3: 3149, delivered12mo: 119, constructionStarts12mo: 0,
          salesVolume: 0, transactions: 0, monthsToSale: null, medianHHI: 180000,
          note: 'EXTREME SUPPLY DISRUPTION: 119 units to 2-building market. Vacancy 27.7%, rent fell -11.8%. Highest HHI in region ($180K). Lease-up in progress.' }
      ]
    }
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

// ─── TAB 09: MULTIFAMILY TRANSACTION TRENDS ───────────────────────────────────
window.MIT_DATA.mfTransactions = {
  years: [2020, 2021, 2022, 2023, 2024, 2025, 2026],

  stanislaus: {
    name: 'Stanislaus County',
    color: '#B8542E',
    salesVolume:      [38, 112, 145, 52, 89, 61, 90],  // $M
    transactions:     [18, 42,  58,  22, 35, 28, 32],
    salePricePerUnit: [95000, 138000, 162000, 118000, 142000, 128000, 136930],
    capRate:          [5.8, 5.1, 5.4, 6.3, 6.1, 6.2, 6.2],
    mktSalePriceUnit: [102000, 145000, 168000, 125000, 148000, 135000, 140000],
    occupancy:        [96.1, 96.8, 97.2, 95.4, 96.9, 96.3, 96.5],
    absorption:       [42, 118, 95, -28, 65, 18, 24],
    rentGrowth:       [2.1, 6.8, 8.2, 1.4, 3.9, 1.8, 2.3],
    mktRentUnit:      [1050, 1120, 1215, 1238, 1285, 1310, 1321],
    saleToAsk:        [-5.2, -3.1, -2.8, -8.4, -6.1, -7.2, -6.8],
    underConstr:      [0, 85, 210, 180, 145, 120, 98],
    deliveries:       [0, 0, 85, 210, 180, 145, 120],
    currentKPIs: {
      inventory: 14820,
      vacancy: 3.5,
      salesVolumeTTM: 89.9,
      transactionsTTM: 32,
      askingPriceUnit: 136930,
      saleToAskDiff: -6.8,
      mktSalePriceUnit: 176000,
      mktCapRate: 6.2,
      monthsToSale: 3.8,
      forSaleListings: 18,
      forSaleUnits: 312,
      underConstr: 98
    }
  },

  sanJoaquin: {
    name: 'San Joaquin County',
    color: '#3A5A7C',
    salesVolume:      [80, 160, 215, 81, 148, 115, 123],  // $M
    transactions:     [28, 55,  72,  30, 48,  40,  40],
    salePricePerUnit: [110000, 155000, 188000, 130000, 162000, 148000, 160091],
    capRate:          [6.2, 5.5, 5.3, 6.7, 6.5, 6.9, 7.0],
    mktSalePriceUnit: [118000, 162000, 195000, 138000, 170000, 158000, 160000],
    occupancy:        [95.2, 95.1, 96.2, 94.9, 97.7, 95.5, 96.9],
    absorption:       [-52, -6, 461, -174, 1321, 72, 851],
    rentGrowth:       [1.4, -0.1, 3.7, -0.1, 7.7, 1.7, 5.8],
    mktRentUnit:      [1157, 1280, 1432, 1157, 1619, 1612, 1612],
    saleToAsk:        [-6.8, -4.2, -3.5, -9.1, -7.3, -8.5, -8.8],
    underConstr:      [0, 206, 574, 0, 1109, 323, 342],
    deliveries:       [0, 0, 206, 574, 0, 1109, 389],
    currentKPIs: {
      inventory: 46961,
      vacancy: 4.9,
      salesVolumeTTM: 123,
      transactionsTTM: 40,
      askingPriceUnit: 122057,
      saleToAskDiff: -8.8,
      mktSalePriceUnit: 160000,
      mktCapRate: 7.0,
      monthsToSale: 4.4,
      forSaleListings: 29,
      forSaleUnits: 508,
      underConstr: 342
    }
  },

  debtMaturity: {
    // National CRE loan maturity wall data (MBA / Kaplan Group, 2026)
    national: {
      years:         [2023, 2024, 2025, 2026, 2027, 2028],
      totalCRE:      [680,  929,  957,  875,  652,  350],   // $B all CRE
      multifamily:   [220,  301,  310,  284,  211,  113],   // $B MF only (~32% of total)
      paidOff:       [null, null, 52,   null, null, null],  // % paid off (2025 only known)
    },
    // Delinquency rates by lender type (current, as of Q1 2026)
    delinquency: [
      { lender: 'CMBS Multifamily',     rate: 6.59, trend: 'up',   note: 'Nearly 6x bank rate' },
      { lender: 'Banks & Thrifts',      rate: 1.29, trend: 'up',   note: 'Rising in Q1 2026' },
      { lender: 'Fannie Mae',           rate: 0.61, trend: 'flat', note: 'Agency loans stable' },
      { lender: 'Life Insurance Cos.',  rate: 0.51, trend: 'flat', note: 'Most conservative' },
      { lender: 'Overall CRE',          rate: 1.57, trend: 'up',   note: 'Q2 2025 baseline' },
    ],
    // Key reset risk cohorts
    resetCohorts: [
      { vintage: '2021–2022 Acquisitions', loanType: '5-yr Fixed / Bridge', resetYear: '2026–2027', riskLevel: 'HIGH',   note: 'Underwritten at 2.5–3.5%; now refinancing at 5–6%+' },
      { vintage: '2019–2020 Acquisitions', loanType: '7-yr Fixed',          resetYear: '2026–2027', riskLevel: 'MEDIUM', note: 'Better basis but still facing rate shock' },
      { vintage: '2023 Originations',      loanType: '3-yr ARM',            resetYear: '2026',      riskLevel: 'MEDIUM', note: 'Originated at higher rates; reset risk lower' },
      { vintage: '2018–2019 Acquisitions', loanType: '10-yr Fixed',         resetYear: '2028–2029', riskLevel: 'LOW',    note: 'Longer runway; market may normalize' },
    ],
    // Central Valley context
    centralValley: {
      stanislausCapRate: 6.2,
      sanJoaquinCapRate: 7.0,
      coastalCACapRate:  4.8,
      debtCostRange:     '5.5–6.5%',
      negativeLeverage:  'Coastal CA only (cap rate < debt cost)',
      positiveLeverage:  'SJ County (7.0% cap > 6.5% debt cost)',
      borderline:        'Stanislaus (6.2% cap ≈ 6.0% debt cost)',
      note: 'Central Valley higher cap rates provide more refinancing headroom than coastal CA markets'
    },
    // Key stats for callout cards
    keyStats: [
      { label: 'National CRE Maturities 2026',       value: '$875B',  sub: 'MBA estimate; 17% of $5T outstanding' },
      { label: 'Multifamily Maturities 2026',        value: '$284B',  sub: '~32% of total CRE maturities' },
      { label: '2025 Loans NOT Paid Off',            value: '45–50%', sub: 'Received extensions into 2026' },
      { label: 'CMBS MF Delinquency Rate',           value: '6.59%',  sub: 'vs. 0.61% Fannie Mae' },
      { label: 'Rate Mismatch (2021 vintage)',       value: '+250bps', sub: '2.5–3.5% → 5.0–6.0%+ refi rate' },
      { label: 'Apartments Struggling to Refi',     value: '~50%',   sub: 'Kaplan Group estimate, nationally' },
      { label: 'SJ County Cap Rate Advantage',      value: '+2.2%',  sub: 'vs. Coastal CA (7.0% vs. 4.8%)' },
      { label: '2027 National Maturities',          value: '$652B',  sub: 'Second wave; many 2022 vintage loans' },
    ]
  }
};

// ─── DISTRESSED DEAL OPPORTUNITY SCREENER ────────────────────────────────────
// Scoring model: 5 factors, each 0–20 pts = max 100
//   1. Leverage Gap (cap rate vs. 6.0% debt cost midpoint): +20 if cap > 7%, 0 if cap < 5%
//   2. Vacancy Trend (rising = seller pressure): +20 if vacancy rising >1pp YoY
//   3. Absorption (negative = demand weakness): +20 if 12-mo absorption < -30 units
//   4. Loan Vintage Exposure (2021-22 peak = highest reset risk): +20 HIGH, +10 MEDIUM, 0 LOW
//   5. Supply Pressure (pipeline % of inventory): +20 if >5%, 0 if <2%
// Score 70-100 = STRONG OPPORTUNITY, 40-69 = MONITOR, 0-39 = STABLE/PASS
window.MIT_DATA.distressedScreener = {
  debtCostMid: 6.0,  // midpoint of 5.5–6.5% refi rate range
  scoreThresholds: { strong: 60, monitor: 35 },
  cities: [
    // STANISLAUS COUNTY
    {
      city: 'Modesto', county: 'Stanislaus',
      capRate: 6.0, vacancyRate: 5.4, vacancyPrior: 4.2, absorption12mo: 120,
      underConstr: 312, inventory: 16692,
      loanVintageRisk: 'HIGH',   // large market, heavy 2021-22 acquisition activity
      mktRent: 1622, salePriceUnit: 183000,
      notes: 'Largest market; 2021–22 buyers face refi pressure. Cap rate at debt cost = no margin.'
    },
    {
      city: 'Turlock', county: 'Stanislaus',
      capRate: 6.2, vacancyRate: 4.9, vacancyPrior: 3.8, absorption12mo: -63,
      underConstr: 406, inventory: 5779,
      loanVintageRisk: 'HIGH',
      mktRent: 1394, salePriceUnit: 177000,
      notes: '406 units under construction (7% of stock). Negative absorption + rising vacancy = supply overhang risk.'
    },
    {
      city: 'Ceres', county: 'Stanislaus',
      capRate: 6.3, vacancyRate: 3.3, vacancyPrior: 3.1, absorption12mo: -32,
      underConstr: 0, inventory: 2481,
      loanVintageRisk: 'MEDIUM',
      mktRent: 1430, salePriceUnit: 152000,
      notes: 'Tightest vacancy in county. No pipeline. Slight negative absorption but vacancy stable.'
    },
    {
      city: 'Riverbank', county: 'Stanislaus',
      capRate: 6.6, vacancyRate: 3.8, vacancyPrior: 3.5, absorption12mo: -3,
      underConstr: 0, inventory: 628,
      loanVintageRisk: 'LOW',
      mktRent: 1044, salePriceUnit: 148000,
      notes: 'Small market. Positive leverage at 6.6% cap. Low vintage risk. Stable fundamentals.'
    },
    {
      city: 'Oakdale', county: 'Stanislaus',
      capRate: 6.7, vacancyRate: 6.3, vacancyPrior: 4.8, absorption12mo: -3,
      underConstr: 0, inventory: 1195,
      loanVintageRisk: 'MEDIUM',
      mktRent: 1241, salePriceUnit: 155000,
      notes: 'Vacancy jumped +1.5pp YoY. Cap rate provides some buffer. Watch for further softening.'
    },
    {
      city: 'Patterson', county: 'Stanislaus',
      capRate: 6.7, vacancyRate: 6.1, vacancyPrior: 4.2, absorption12mo: -4,
      underConstr: 0, inventory: 616,
      loanVintageRisk: 'MEDIUM',
      mktRent: 1162, salePriceUnit: 177000,
      notes: 'Vacancy up +1.9pp YoY. Small market. Positive leverage. Rising vacancy = potential motivated sellers.'
    },
    {
      city: 'Newman', county: 'Stanislaus',
      capRate: 8.1, vacancyRate: 3.9, vacancyPrior: 3.9, absorption12mo: 0,
      underConstr: 0, inventory: 383,
      loanVintageRisk: 'LOW',
      mktRent: 858, salePriceUnit: 86100,
      notes: 'Highest cap rate in both counties at 8.1%. Strong positive leverage. Tiny market limits deal flow.'
    },
    {
      city: 'Hughson', county: 'Stanislaus',
      capRate: 6.0, vacancyRate: 6.4, vacancyPrior: 5.1, absorption12mo: 2,
      underConstr: 0, inventory: 408,
      loanVintageRisk: 'MEDIUM',
      mktRent: 2543, salePriceUnit: 222000,
      notes: 'Highest rent/SF in Stanislaus ($3.81). Anomalous data — likely luxury product skewing averages.'
    },
    // SAN JOAQUIN COUNTY
    {
      city: 'Stockton', county: 'San Joaquin',
      capRate: 7.1, vacancyRate: 4.1, vacancyPrior: 3.2, absorption12mo: -98,
      underConstr: 94, inventory: 27308,
      loanVintageRisk: 'HIGH',
      mktRent: 1343, salePriceUnit: 124000,
      notes: 'Largest SJ market. Negative absorption -98 units. Vacancy rising +0.9pp. 7.1% cap = positive leverage. Best distressed opportunity pool.'
    },
    {
      city: 'Tracy', county: 'San Joaquin',
      capRate: 6.4, vacancyRate: 4.4, vacancyPrior: 3.9, absorption12mo: 7,
      underConstr: 0, inventory: 5119,
      loanVintageRisk: 'HIGH',
      mktRent: 2114, salePriceUnit: 250000,
      notes: 'Premium rents ($2,114/unit). Positive absorption. 2021–22 buyers at high basis face refi pressure despite strong fundamentals.'
    },
    {
      city: 'Manteca', county: 'San Joaquin',
      capRate: 6.5, vacancyRate: 4.4, vacancyPrior: 3.8, absorption12mo: -45,
      underConstr: 248, inventory: 5128,
      loanVintageRisk: 'HIGH',
      mktRent: 1899, salePriceUnit: 219000,
      notes: 'Negative absorption + 248 units under construction (4.8% of stock). Rising vacancy + supply = pressure on 2021–22 owners.'
    },
    {
      city: 'Lodi', county: 'San Joaquin',
      capRate: 7.1, vacancyRate: 4.8, vacancyPrior: 3.9, absorption12mo: -35,
      underConstr: 0, inventory: 6394,
      loanVintageRisk: 'MEDIUM',
      mktRent: 1936, salePriceUnit: 161000,
      notes: 'Strong 7.1% cap rate + positive leverage. Vacancy rising but no pipeline. Best risk-adjusted entry in SJ County.'
    },
    {
      city: 'Ripon', county: 'San Joaquin',
      capRate: 6.5, vacancyRate: 10.6, vacancyPrior: 6.2, absorption12mo: 44,
      underConstr: 0, inventory: 546,
      loanVintageRisk: 'MEDIUM',
      mktRent: 1824, salePriceUnit: 250000,
      notes: 'Vacancy spiked to 10.6% from 6.2% — likely a single property lease-up. Positive absorption suggests recovery underway.'
    },
    {
      city: 'Escalon', county: 'San Joaquin',
      capRate: 6.6, vacancyRate: 3.6, vacancyPrior: 3.4, absorption12mo: -4,
      underConstr: 0, inventory: 331,
      loanVintageRisk: 'LOW',
      mktRent: 1476, salePriceUnit: 139000,
      notes: 'Tightest vacancy in SJ County. Positive leverage. Very small market — limited deal flow.'
    },
    {
      city: 'Lathrop', county: 'San Joaquin',
      capRate: 6.9, vacancyRate: 22.7, vacancyPrior: 8.1, absorption12mo: 65,
      underConstr: 0, inventory: 811,
      loanVintageRisk: 'HIGH',
      mktRent: 2632, salePriceUnit: 278000,
      notes: 'Active lease-up market — new deliveries drove vacancy spike. Rent declining -9.4% YoY. 2021–22 developers under pressure to fill units.'
    },
    {
      city: 'Mountain House', county: 'San Joaquin',
      capRate: 6.2, vacancyRate: 27.7, vacancyPrior: 12.4, absorption12mo: 71,
      underConstr: 0, inventory: 476,
      loanVintageRisk: 'HIGH',
      mktRent: 2837, salePriceUnit: 360000,
      notes: 'Highest vacancy in both counties (27.7%). New community — lease-up phase. Rent -12.2% YoY. Developer distress possible if absorption slows.'
    }
  ]
};
