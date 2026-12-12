import { useState } from 'react';
import { formatINR } from '../data/agriData';

export function PriceForecastChart({ observed, forecast, width = 720, height = 260, splitLabel = 'Forecast Start (13 Dec)' }) {
  const [hovered, setHovered] = useState(null);

  const allVals = [
    ...observed.map((d) => d.price),
    ...forecast.flatMap((d) => [d.low, d.high, d.price]),
  ];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const pad = Math.max(120, Math.round((rawMax - rawMin) * 0.2));
  const minY = Math.floor((rawMin - pad) / 50) * 50;
  const maxY = Math.ceil((rawMax + pad) / 50) * 50;

  const leftPad = 68;
  const rightPad = 28;
  const topPad = 28;
  const bottomPad = 42;
  const plotW = width - leftPad - rightPad;
  const plotH = height - topPad - bottomPad;

  const totalPts = observed.length + forecast.length;
  const xFor = (idx) => leftPad + (idx / Math.max(1, totalPts - 1)) * plotW;
  const yFor = (val) => topPad + ((maxY - val) / Math.max(1, maxY - minY)) * plotH;

  const obsCoords = observed.map((d, i) => ({ ...d, x: xFor(i), y: yFor(d.price), kind: 'Observed' }));
  const lastObs = obsCoords[obsCoords.length - 1];
  const fcCoords = forecast.map((d, i) => {
    const idx = observed.length + i;
    return {
      ...d,
      x: xFor(idx),
      y: yFor(d.price),
      yLow: yFor(d.low),
      yHigh: yFor(d.high),
      kind: 'Simulated Forecast',
    };
  });

  const obsPoints = obsCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const fcPoints = [lastObs, ...fcCoords].map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const bandTop = [
    `${lastObs.x.toFixed(1)},${lastObs.y.toFixed(1)}`,
    ...fcCoords.map((p) => `${p.x.toFixed(1)},${p.yHigh.toFixed(1)}`),
  ];
  const bandBottom = [
    ...[...fcCoords].reverse().map((p) => `${p.x.toFixed(1)},${p.yLow.toFixed(1)}`),
    `${lastObs.x.toFixed(1)},${lastObs.y.toFixed(1)}`,
  ];
  const bandPolygon = [...bandTop, ...bandBottom].join(' ');

  const yTicks = [0, 1, 2, 3].map((i) => Math.round(maxY - ((maxY - minY) * i) / 3));

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-h-[190px] sm:min-h-[240px]" role="img" aria-label="Price history and forecast chart">
        {yTicks.map((tick, idx) => {
          const y = yFor(tick);
          return (
            <g key={idx}>
              <line x1={leftPad} y1={y} x2={width - rightPad} y2={y} stroke="#E2E8F0" strokeWidth="1" />
              <text x={leftPad - 8} y={y + 4} textAnchor="end" fill="#64748B" fontSize="12" fontFamily="Source Code Pro, monospace">
                {formatINR(tick)}
              </text>
            </g>
          );
        })}

        {/* Forecast split line */}
        <line x1={lastObs.x} y1={topPad - 8} x2={lastObs.x} y2={height - bottomPad + 8} stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" />
        <text x={lastObs.x + 8} y={topPad + 4} fill="#0D9488" fontSize="12" fontWeight="600" fontFamily="Instrument Sans, sans-serif">
          {splitLabel}
        </text>

        {/* Confidence Band */}
        <polygon points={bandPolygon} fill="#CCFBF1" opacity="0.75" />

        {/* Observed Line */}
        <polyline fill="none" stroke="#14532D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={obsPoints} />

        {/* Forecast Line */}
        <polyline fill="none" stroke="#0D9488" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" strokeLinejoin="round" points={fcPoints} />

        {/* Interactive Points + X Labels */}
        {obsCoords.map((p, i) => (
          <g
            key={`o-${i}`}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(p)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setHovered((prev) => (prev?.label === p.label && prev?.kind === p.kind ? null : p))}
          >
            <circle cx={p.x} cy={p.y} r={i === obsCoords.length - 1 ? 5.5 : 4} fill="#14532D" />
            <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
            {(i === 0 || i === Math.floor(obsCoords.length / 2) || i === obsCoords.length - 1) && (
              <text
                x={p.x}
                y={height - 14}
                textAnchor="middle"
                fill={i === obsCoords.length - 1 ? '#172033' : '#475569'}
                fontWeight={i === obsCoords.length - 1 ? '600' : '400'}
                fontSize="12"
                fontFamily="Instrument Sans, sans-serif"
              >
                {p.label}
              </text>
            )}
          </g>
        ))}

        {fcCoords.map((p, i) => (
          <g
            key={`f-${i}`}
            className="cursor-pointer"
            onMouseEnter={() => setHovered(p)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setHovered((prev) => (prev?.label === p.label && prev?.kind === p.kind ? null : p))}
          >
            <circle cx={p.x} cy={p.y} r={i === fcCoords.length - 1 ? 5.5 : 4} fill="#0D9488" />
            <circle cx={p.x} cy={p.y} r="16" fill="transparent" />
            {(i === 1 || i === fcCoords.length - 1) && (
              <text x={p.x} y={height - 14} textAnchor="middle" fill="#0D9488" fontSize="12" fontFamily="Instrument Sans, sans-serif">
                {p.label}
              </text>
            )}
          </g>
        ))}
      </svg>

      {hovered ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded bg-surface-container-low border border-outline-variant text-body-sm">
          <span className="font-label text-label-sm text-on-surface">{hovered.label}</span>
          <span className="font-mono text-mono-md text-primary font-semibold">{formatINR(hovered.price)}/qtl</span>
          {hovered.low && hovered.high && (
            <span className="font-mono text-mono-md text-on-accent-container">
              CI: {formatINR(hovered.low)} – {formatINR(hovered.high)}
            </span>
          )}
          <span className="text-on-surface-variant">({hovered.kind})</span>
        </div>
      ) : (
        <p className="mt-1 font-body text-body-sm text-on-surface-variant sm:hidden">
          Tap any chart point to inspect price and 95% confidence range.
        </p>
      )}
    </div>
  );
}
