import { CROPS, CROP_SUMMARY, MARKETS } from '../data/agriData.js';

export const RECORDED_DATES = [
  '2026-12-02',
  '2026-12-04',
  '2026-12-06',
  '2026-12-08',
  '2026-12-10',
  '2026-12-12',
];

export const LATEST_RECORDED_DATE = '2026-12-12';

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const HORIZON_OFFSETS = {
  7: [2, 4, 6, 7],
  14: [3, 7, 11, 14],
  30: [7, 14, 22, 30],
};

export function parseIsoDateParts(iso) {
  if (typeof iso !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() + 1 !== month ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function formatIsoDisplay(iso) {
  const parts = parseIsoDateParts(iso);
  if (!parts) return String(iso || '');
  const dd = String(parts.day).padStart(2, '0');
  const mon = MONTHS_SHORT[parts.month - 1];
  return `${dd} ${mon} ${parts.year}`;
}

export function formatIsoShort(iso) {
  const parts = parseIsoDateParts(iso);
  if (!parts) return String(iso || '');
  const dd = String(parts.day).padStart(2, '0');
  const mon = MONTHS_SHORT[parts.month - 1];
  return `${dd} ${mon}`;
}

export function addDaysIso(iso, deltaDays) {
  const parts = parseIsoDateParts(iso);
  if (!parts) return iso;
  const utc = Date.UTC(parts.year, parts.month - 1, parts.day + deltaDays);
  const d = new Date(utc);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toLocalIsoDate(ts) {
  if (!ts) return '';
  if (typeof ts === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ts.trim())) {
    return ts.trim();
  }
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function classifyMarketStatus(sdRatio) {
  if (sdRatio <= 0.72) return { status: 'Critical Shortage', statusTone: 'error' };
  if (sdRatio < 0.9) return { status: 'High Demand', statusTone: 'warning' };
  if (sdRatio <= 1.15) return { status: 'Balanced', statusTone: 'success' };
  if (sdRatio <= 1.32) return { status: 'Surplus', statusTone: 'warning' };
  return { status: 'Surplus Risk', statusTone: 'warning' };
}

export function rankMarketsListForLoad(marketsList, originId, qty) {
  const safeQty = Math.max(1, Number(qty) || 1);
  return marketsList
    .map((m) => {
      const transportPerQtl = m.transportByOrigin?.[originId] ?? 100;
      const distanceKm = m.distanceByOrigin?.[originId] ?? 100;
      const gross = safeQty * m.modalPrice;
      const transportTotal = safeQty * transportPerQtl;
      const loadingTotal = safeQty * m.loadingPerQtl;
      const cessTotal = safeQty * m.cessPerQtl;
      const totalCosts = transportTotal + loadingTotal + cessTotal;
      const net = gross - totalCosts;
      return {
        ...m,
        transportPerQtl,
        distanceKm,
        gross,
        transportTotal,
        loadingTotal,
        cessTotal,
        otherCosts: loadingTotal + cessTotal,
        totalCosts,
        net,
        netPerQtl: Math.round(net / safeQty),
      };
    })
    .sort((a, b) => b.net - a.net);
}

export function getCropSnapshotForDate({ cropId, selectedDate, csvRows = [], dateActivities = [] }) {
  const crop = CROPS.find((c) => c.id === cropId) || CROPS[0];
  const summary = CROP_SUMMARY[crop.id] || CROP_SUMMARY.tomato;
  const baseMarkets = MARKETS[crop.id] || MARKETS.tomato;
  const formattedDate = formatIsoDisplay(selectedDate);
  const shortDate = formatIsoShort(selectedDate);

  const matchingCsvRows = csvRows.filter((row) => {
    if (String(row.date || '').trim() !== selectedDate) return false;
    const rowCommodity = String(row.commodity || '').toLowerCase();
    return (
      rowCommodity.includes(crop.shortName.toLowerCase()) ||
      crop.name.toLowerCase().includes(rowCommodity)
    );
  });

  const firestoreMatches = dateActivities.filter((item) => {
    const itemDate = item?.metrics?.date || toLocalIsoDate(item?.createdAt);
    if (itemDate !== selectedDate) return false;
    return !item.cropId || item.cropId === crop.id;
  });

  const recordedIndex = RECORDED_DATES.indexOf(selectedDate);

  if (recordedIndex === -1 && matchingCsvRows.length === 0) {
    return {
      available: false,
      forecastAvailable: false,
      selectedDate,
      formattedDate,
      shortDate,
      crop,
      summary,
      observedSeries: [],
      forecastByHorizon: null,
      splitLabel: '',
      markets: [],
      kpis: null,
      matchingCsvRows: [],
      firestoreMatches,
      availableDates: RECORDED_DATES,
    };
  }

  // Case A: Date comes exclusively from uploaded CSV rows
  if (recordedIndex === -1 && matchingCsvRows.length > 0) {
    const csvPrices = matchingCsvRows.map((r) => Number(r.price) || 0).filter((p) => p > 0);
    const avgCsvPrice = csvPrices.length
      ? Math.round(csvPrices.reduce((a, b) => a + b, 0) / csvPrices.length)
      : summary.avgPrice;

    const marketsFromCsv = matchingCsvRows.map((r, idx) => {
      const modalPrice = Number(r.price) || avgCsvPrice;
      const arrivals = Number(r.arrivals) || 1500;
      const matchedBase = baseMarkets.find(
        (m) =>
          m.shortName.toLowerCase() === String(r.market || '').toLowerCase() ||
          m.name.toLowerCase().includes(String(r.market || '').toLowerCase())
      );
      const demand = matchedBase ? matchedBase.demand : arrivals;
      const sdRatio = Number((arrivals / Math.max(1, demand)).toFixed(2));
      const { status, statusTone } = classifyMarketStatus(sdRatio);
      return {
        id: matchedBase?.id || `csv_${idx}`,
        name: matchedBase?.name || r.market || `Market ${idx + 1}`,
        shortName: matchedBase?.shortName || r.market || `Market ${idx + 1}`,
        yard: matchedBase?.yard || `${r.market || 'APMC'} Market Yard`,
        region: matchedBase?.region || 'north',
        modalPrice,
        change24h: 0,
        arrivals,
        demand,
        storagePct: matchedBase?.storagePct ?? 55,
        storageCap: matchedBase?.storageCap ?? 4000,
        wastageRisk: sdRatio > 1.25 ? Math.round((arrivals - demand) * 0.25) : 0,
        sdRatio,
        status,
        statusTone,
        transportByOrigin: matchedBase?.transportByOrigin || { hubballi: 80, dharwad: 80, belagavi: 110 },
        distanceByOrigin: matchedBase?.distanceByOrigin || { hubballi: 120, dharwad: 120, belagavi: 160 },
        loadingPerQtl: matchedBase?.loadingPerQtl ?? 25,
        cessPerQtl: matchedBase?.cessPerQtl ?? 20,
      };
    });

    const surplusYards = marketsFromCsv.filter((m) => m.sdRatio > 1.15).length;
    const shortageYards = marketsFromCsv.filter((m) => m.sdRatio < 0.9).length;

    return {
      available: true,
      forecastAvailable: false,
      sourceKind: 'csv',
      sourceLabel: `Uploaded CSV records for ${formattedDate}`,
      selectedDate,
      formattedDate,
      shortDate,
      crop,
      summary,
      observedSeries: [{ label: shortDate, isoDate: selectedDate, price: avgCsvPrice }],
      forecastByHorizon: null,
      splitLabel: `Recorded ${shortDate}`,
      markets: marketsFromCsv,
      kpis: {
        avgPrice: avgCsvPrice,
        avgChangeLabel: 'CSV import',
        surplusYards,
        shortageYards,
        predictedChange7d: 'N/A',
        revenueOpportunity: 'N/A',
        opportunityNote: 'CSV historical snapshot only',
      },
      matchingCsvRows,
      firestoreMatches,
      availableDates: RECORDED_DATES,
    };
  }

  // Case B: Date exists in recorded APMC observed series (2026-12-02 .. 2026-12-12)
  const observedSlice = summary.observedSeries.slice(0, recordedIndex + 1).map((pt, idx) => {
    const isoDate = RECORDED_DATES[idx];
    return {
      ...pt,
      isoDate,
      label: formatIsoShort(isoDate),
    };
  });

  const baseLatest = summary.observedSeries[summary.observedSeries.length - 1].price;
  const selectedObserved = observedSlice[observedSlice.length - 1].price;
  const prevObserved = recordedIndex > 0 ? observedSlice[recordedIndex - 1].price : selectedObserved;
  const dateRatio = selectedObserved / Math.max(1, baseLatest);
  const obsChangePct =
    recordedIndex > 0
      ? Number((((selectedObserved - prevObserved) / Math.max(1, prevObserved)) * 100).toFixed(1))
      : baseMarkets[0].change24h;

  const markets = baseMarkets.map((m) => {
    const csvOverride = matchingCsvRows.find((r) =>
      String(r.market || '').toLowerCase().includes(m.shortName.toLowerCase()) ||
      m.name.toLowerCase().includes(String(r.market || '').toLowerCase())
    );

    const modalPrice =
      csvOverride && Number(csvOverride.price) > 0
        ? Math.round(Number(csvOverride.price))
        : recordedIndex === RECORDED_DATES.length - 1
        ? m.modalPrice
        : Math.max(100, Math.round((m.modalPrice * dateRatio) / 5) * 5);

    // Arrivals vary inversely with modal price shifts relative to baseline
    const supplyFactor = recordedIndex === RECORDED_DATES.length - 1 ? 1 : Math.max(0.72, Math.min(1.35, 1 + (1 - dateRatio) * 0.85));
    const arrivals =
      csvOverride && Number(csvOverride.arrivals) > 0
        ? Math.round(Number(csvOverride.arrivals))
        : Math.round(m.arrivals * supplyFactor);

    const demand = m.demand;
    const sdRatio = Number((arrivals / Math.max(1, demand)).toFixed(2));
    const { status, statusTone } =
      recordedIndex === RECORDED_DATES.length - 1 && !csvOverride
        ? { status: m.status, statusTone: m.statusTone }
        : classifyMarketStatus(sdRatio);

    const storagePct = Math.min(98, Math.max(20, Math.round(m.storagePct * supplyFactor)));
    const wastageRisk =
      recordedIndex === RECORDED_DATES.length - 1 && !csvOverride
        ? m.wastageRisk
        : sdRatio > 1.2
        ? Math.max(0, Math.round((arrivals - demand) * 0.35))
        : 0;

    return {
      ...m,
      modalPrice,
      arrivals,
      sdRatio,
      status,
      statusTone,
      storagePct,
      wastageRisk,
      change24h:
        recordedIndex === RECORDED_DATES.length - 1
          ? m.change24h
          : Number((m.change24h * 0.4 + obsChangePct * 0.6).toFixed(1)),
    };
  });

  const forecastByHorizon = {};
  [7, 14, 30].forEach((h) => {
    const rawSeries = summary.forecastSeries[h] || summary.forecastSeries[7];
    const offsets = HORIZON_OFFSETS[h] || HORIZON_OFFSETS[7];
    forecastByHorizon[h] = rawSeries.map((pt, idx) => {
      const targetIso = addDaysIso(selectedDate, offsets[idx] ?? (idx + 1) * 2);
      return {
        label: formatIsoShort(targetIso),
        isoDate: targetIso,
        price:
          recordedIndex === RECORDED_DATES.length - 1
            ? pt.price
            : Math.round((pt.price * dateRatio) / 5) * 5,
        low:
          recordedIndex === RECORDED_DATES.length - 1
            ? pt.low
            : Math.round((pt.low * dateRatio) / 5) * 5,
        high:
          recordedIndex === RECORDED_DATES.length - 1
            ? pt.high
            : Math.round((pt.high * dateRatio) / 5) * 5,
      };
    });
  });

  const avgMarketPrice = Math.round(markets.reduce((sum, m) => sum + m.modalPrice, 0) / markets.length);
  const surplusYards =
    recordedIndex === RECORDED_DATES.length - 1
      ? summary.surplusYards
      : Math.max(1, Math.round(summary.surplusYards * (1 + (1 - dateRatio) * 1.4)));
  const shortageYards =
    recordedIndex === RECORDED_DATES.length - 1
      ? summary.shortageYards
      : Math.max(1, Math.round(summary.shortageYards * (1 + (dateRatio - 1) * 1.4)));

  const horizon7Last = forecastByHorizon[7][forecastByHorizon[7].length - 1];
  const refMarketPrice = markets[0].modalPrice;
  const pred7Pct = (((horizon7Last.price - refMarketPrice) / Math.max(1, refMarketPrice)) * 100).toFixed(1);
  const ranked50 = rankMarketsListForLoad(markets, 'hubballi', 50);
  const localHubballi = ranked50.find((m) => m.id === 'hubballi') || ranked50[ranked50.length - 1];
  const oppAmt = Math.max(0, ranked50[0].net - localHubballi.net);

  const firstObserved = observedSlice[0].price;
  const windowChangePct = (((selectedObserved - firstObserved) / Math.max(1, firstObserved)) * 100).toFixed(1);

  return {
    available: true,
    forecastAvailable: true,
    sourceKind: recordedIndex === RECORDED_DATES.length - 1 ? 'snapshot' : 'historical',
    sourceLabel:
      recordedIndex === RECORDED_DATES.length - 1
        ? `Verified APMC snapshot (${formattedDate})`
        : `Historical observed record (${formattedDate})`,
    selectedDate,
    formattedDate,
    shortDate,
    crop,
    summary,
    observedSeries: observedSlice,
    forecastByHorizon,
    splitLabel: `Forecast Start (${formatIsoShort(addDaysIso(selectedDate, 1))})`,
    markets,
    kpis: {
      avgPrice: avgMarketPrice,
      avgChangeLabel:
        recordedIndex === RECORDED_DATES.length - 1
          ? summary.avgChange7d
          : `${Number(windowChangePct) >= 0 ? '+' : ''}${windowChangePct}% vs 02 Dec`,
      surplusYards,
      shortageYards,
      predictedChange7d: `${Number(pred7Pct) >= 0 ? '+' : ''}${pred7Pct}%`,
      revenueOpportunity:
        recordedIndex === RECORDED_DATES.length - 1
          ? summary.revenueOpportunity
          : `+₹${oppAmt.toLocaleString('en-IN')}`,
      opportunityNote: summary.opportunityNote,
    },
    matchingCsvRows,
    firestoreMatches,
    availableDates: RECORDED_DATES,
  };
}
