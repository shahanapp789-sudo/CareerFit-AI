import { useState } from 'react';
import type { AnalysisRecord, ScoreBreakdown } from '../types/career';

export function getFitTier(score: number): { label: string; colorClass: string; strokeColor: string } {
  if (score >= 80) {
    return { label: 'Strong Fit', colorClass: 'text-emerald-700', strokeColor: '#059669' };
  }
  if (score >= 60) {
    return { label: 'Moderate Fit', colorClass: 'text-blue-700', strokeColor: '#1D4ED8' };
  }
  return { label: 'Needs Alignment', colorClass: 'text-amber-700', strokeColor: '#D97706' };
}

export function ScoreRing({ score, size = 128 }: { score: number; size?: number }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;
  const tier = getFitTier(safeScore);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-label={`Match score ${safeScore} percent`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={tier.strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{safeScore}%</span>
        </div>
      </div>
      <span className={`mt-2 text-xs font-semibold ${tier.colorClass}`}>{tier.label}</span>
    </div>
  );
}

export function BreakdownBars({ breakdown }: { breakdown: ScoreBreakdown }) {
  const rows = [
    { label: 'Technical Skills', value: breakdown.technicalSkills, barClass: 'bg-blue-700' },
    { label: 'Experience Relevance', value: breakdown.experienceRelevance, barClass: 'bg-purple-700' },
    { label: 'Domain & Education', value: breakdown.educationAndDomain, barClass: 'bg-indigo-600' },
    { label: 'ATS Keywords', value: breakdown.atsKeywords, barClass: 'bg-sky-600' },
  ];

  return (
    <div className="space-y-3.5">
      {rows.map((row) => {
        const clamped = Math.max(0, Math.min(100, Math.round(row.value)));
        return (
          <div key={row.label}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">{row.label}</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{clamped}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full ${row.barClass} transition-all duration-500`}
                style={{ width: `${clamped}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MatchTrendChart({ analyses }: { analyses: AnalysisRecord[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  // Display chronological order (oldest -> newest) for up to 12 recent records
  const pointsData = [...analyses].slice(0, 12).reverse();

  if (pointsData.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-500">
        Complete an analysis to plot your match score trajectory.
      </div>
    );
  }

  const width = 620;
  const height = 220;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const coords = pointsData.map((item, idx) => {
    const x =
      pointsData.length === 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (pointsData.length - 1)) * innerW;
    const y = padTop + ((100 - item.matchScore) / 100) * innerH;
    return { x, y, item };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x},${padTop + innerH} L ${coords.map((c) => `${c.x},${c.y}`).join(' L ')} L ${coords[coords.length - 1].x},${padTop + innerH} Z`
      : '';

  const hovered = hoveredIdx !== null ? coords[hoveredIdx] : null;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 overflow-visible" role="img" aria-label="Match score trend chart">
        <defs>
          <linearGradient id="careerfitAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padTop + ((100 - tick) / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray={tick === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#careerfitAreaGrad)" />}

        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyline}
          />
        )}

        {coords.map((c, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g key={c.item.id}>
              <circle
                cx={c.x}
                cy={c.y}
                r={isHovered ? 6 : 4.5}
                fill={isHovered ? '#7C3AED' : '#1D4ED8'}
                stroke="#FFFFFF"
                strokeWidth="2"
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              <text
                x={c.x}
                y={height - 10}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-sans"
              >
                {c.item.jobTitle.length > 10 ? `${c.item.jobTitle.slice(0, 10)}…` : c.item.jobTitle}
              </text>
            </g>
          );
        })}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-2 right-2 bg-slate-900 text-white px-3 py-2 rounded-lg text-xs"
          role="status"
        >
          <p className="font-semibold">{hovered.item.jobTitle}</p>
          <p className="text-slate-300">
            {hovered.item.companyName} &middot;{' '}
            <span className="font-mono font-semibold text-white tabular-nums">{hovered.item.matchScore}%</span>
          </p>
        </div>
      )}
    </div>
  );
}

export function SkillGapOverviewChart({ analyses }: { analyses: AnalysisRecord[] }) {
  if (analyses.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-sm text-slate-500">
        Skill alignment metrics will populate after your first analysis.
      </div>
    );
  }

  const latestFive = analyses.slice(0, 5);
  return (
    <div className="space-y-4">
      {latestFive.map((item) => {
        const matched = item.matchingSkills?.length || 0;
        const missing = item.missingSkills?.length || 0;
        const total = Math.max(1, matched + missing);
        const matchPct = Math.round((matched / total) * 100);
        const gapPct = 100 - matchPct;

        return (
          <div key={item.id}>
            <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
              <span className="font-medium text-slate-800 truncate">{item.jobTitle}</span>
              <span className="font-mono text-slate-600 tabular-nums shrink-0">
                {matched} matched &middot; {missing} gaps
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="bg-blue-700 h-full transition-all duration-500"
                style={{ width: `${matchPct}%` }}
                title={`${matched} matching skills`}
              />
              <div
                className="bg-purple-400 h-full transition-all duration-500"
                style={{ width: `${gapPct}%` }}
                title={`${missing} missing skills`}
              />
            </div>
          </div>
        );
      })}
      <div className="pt-2 flex items-center gap-5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-blue-700 inline-block" />
          Matched Skills
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-purple-400 inline-block" />
          Skill Gaps
        </span>
      </div>
    </div>
  );
}
