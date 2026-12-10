import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Play, RotateCcw, X } from 'lucide-react';
import { ExperimentItem, ExperimentKind, ProjectItem } from '../types/portfolio';
import {
  Language,
  localizeExperiment,
  localizeProject,
  localizeTechnologyTag,
  UI_COPY,
  useLanguage,
} from '../lib/i18n';

interface ExperimentLabSectionProps {
  experiments: ExperimentItem[];
  projects: ProjectItem[];
  onOpenProject: (projectId: string) => void;
}

const SAMPLE_UNIT_ROWS = [
  { unit: 'BLDG-A / 101', unitAr: 'مبنى أ / 101', capacity: 4, occupied: 4, contractActive: true, rentVarPct: 0 },
  { unit: 'BLDG-A / 104', unitAr: 'مبنى أ / 104', capacity: 4, occupied: 5, contractActive: true, rentVarPct: 0 },
  { unit: 'BLDG-B / 202', unitAr: 'مبنى ب / 202', capacity: 6, occupied: 6, contractActive: true, rentVarPct: 3.5 },
  { unit: 'BLDG-C / 305', unitAr: 'مبنى ج / 305', capacity: 2, occupied: 2, contractActive: false, rentVarPct: 0 },
  { unit: 'BLDG-D / 110', unitAr: 'مبنى د / 110', capacity: 4, occupied: 3, contractActive: true, rentVarPct: 1.5 },
];

const BI_DATA_POINTS = {
  occupancy: {
    unitEn: '%',
    unitAr: '%',
    points: [
      { labelEn: 'Bldg A', labelAr: 'مبنى أ', value: 94, baseline: 90 },
      { labelEn: 'Bldg B', labelAr: 'مبنى ب', value: 82, baseline: 90 },
      { labelEn: 'Bldg C', labelAr: 'مبنى ج', value: 96, baseline: 90 },
      { labelEn: 'Bldg D', labelAr: 'مبنى د', value: 78, baseline: 90 },
      { labelEn: 'Bldg E', labelAr: 'مبنى هـ', value: 91, baseline: 90 },
    ],
  },
  manpower: {
    unitEn: 'Staff',
    unitAr: 'موظف',
    points: [
      { labelEn: 'Site 1', labelAr: 'موقع 1', value: 42, baseline: 35 },
      { labelEn: 'Site 2', labelAr: 'موقع 2', value: 28, baseline: 35 },
      { labelEn: 'Site 3', labelAr: 'موقع 3', value: 46, baseline: 35 },
      { labelEn: 'Site 4', labelAr: 'موقع 4', value: 31, baseline: 35 },
      { labelEn: 'Site 5', labelAr: 'موقع 5', value: 34, baseline: 35 },
    ],
  },
  yardDensity: {
    unitEn: 'TEU',
    unitAr: 'حاوية',
    points: [
      { labelEn: 'Zone A', labelAr: 'منطقة أ', value: 38, baseline: 35 },
      { labelEn: 'Zone B', labelAr: 'منطقة ب', value: 24, baseline: 35 },
      { labelEn: 'Zone C', labelAr: 'منطقة ج', value: 44, baseline: 35 },
      { labelEn: 'Zone D', labelAr: 'منطقة د', value: 29, baseline: 35 },
      { labelEn: 'Zone E', labelAr: 'منطقة هـ', value: 33, baseline: 35 },
    ],
  },
};

const VALIDATION_PROBS = [
  { prob: 0.91, actual: 1 },
  { prob: 0.84, actual: 1 },
  { prob: 0.76, actual: 0 },
  { prob: 0.68, actual: 1 },
  { prob: 0.61, actual: 1 },
  { prob: 0.52, actual: 0 },
  { prob: 0.44, actual: 1 },
  { prob: 0.37, actual: 0 },
  { prob: 0.25, actual: 0 },
  { prob: 0.14, actual: 0 },
];

type PriorityTier = 1 | 2 | 3;

const ExperimentVisualPreview: React.FC<{ kind: ExperimentKind; lang: Language }> = ({
  kind,
  lang,
}) => {
  const labT = UI_COPY[lang].lab;
  if (kind === 'reconciliation-sandbox') {
    return (
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        className="h-32 w-full rounded-xl bg-[#111A32] border border-[#9565E8]/25 p-4 flex flex-col justify-between text-white"
      >
        <div className="flex items-center justify-between text-[10px] font-mono text-[#D8C8FA]/80">
          <span>{labT.previewUnitCheck}</span>
          <span className="text-[#38C9C3]">{labT.previewTolerance}</span>
        </div>
        <div className="space-y-2">
          {[
            { w: 'w-4/5', status: 'bg-[#38C9C3]' },
            { w: 'w-3/5', status: 'bg-[#9565E8]' },
            { w: 'w-5/6', status: 'bg-[#62BDEB]' },
          ].map((row, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className={`h-2.5 rounded-sm ${row.w} bg-white/15`} />
              <span className={`h-2.5 w-6 rounded-sm ${row.status}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (kind === 'bi-chart-studio') {
    return (
      <div className="h-32 w-full rounded-xl bg-[#F0EDFA] border border-[#D8C8FA] p-4 flex items-end justify-between gap-2">
        {[58, 42, 76, 48, 66].map((h, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-md transition-all"
            style={{
              height: `${h}%`,
              backgroundColor:
                idx % 3 === 0 ? '#9565E8' : idx % 3 === 1 ? '#38C9C3' : '#111A32',
            }}
          />
        ))}
      </div>
    );
  }

  if (kind === 'predictive-threshold') {
    return (
      <div className="h-32 w-full rounded-xl bg-[#111A32] border border-[#38C9C3]/25 p-4 flex items-center">
        <svg viewBox="0 0 180 64" className="w-full h-full">
          <path
            d="M 8 54 C 46 52, 72 18, 172 10"
            fill="none"
            stroke="#38C9C3"
            strokeWidth="2.4"
          />
          <line
            x1="96"
            y1="4"
            x2="96"
            y2="60"
            stroke="#9565E8"
            strokeWidth="1.8"
            strokeDasharray="3 3"
          />
          <circle cx="96" cy="24" r="4.5" fill="#D8C8FA" />
        </svg>
      </div>
    );
  }

  return (
    <div className="h-32 w-full rounded-xl bg-[#F0EDFA] border border-[#D8C8FA] p-4 grid grid-cols-4 gap-1.5">
      {[3, 2, 1, 1, 2, 3, 2, 1, 1, 1, 2, 3].map((tier, idx) => (
        <div
          key={idx}
          className="rounded-md"
          style={{
            backgroundColor:
              tier === 3 ? '#9565E8' : tier === 2 ? '#38C9C3' : '#62BDEB',
            opacity: tier === 1 ? 0.45 : tier === 2 ? 0.72 : 0.92,
          }}
        />
      ))}
    </div>
  );
};

export const ExperimentLabSection: React.FC<ExperimentLabSectionProps> = ({
  experiments,
  projects,
  onOpenProject,
}) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].lab;

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [varianceTolerancePct, setVarianceTolerancePct] = useState<number>(2);
  const [biDatasetKey, setBiDatasetKey] =
    useState<keyof typeof BI_DATA_POINTS>('occupancy');
  const [biChartMode, setBiChartMode] = useState<'bar' | 'profile'>('bar');
  const [threshold, setThreshold] = useState<number>(0.55);
  const [yardBays, setYardBays] = useState<PriorityTier[]>([
    3, 2, 1, 1,
    2, 3, 2, 1,
    1, 1, 2, 3,
  ]);

  const visibleExperiments = useMemo(
    () =>
      experiments
        .filter((exp) => !exp.hidden)
        .map((exp) => localizeExperiment(exp, lang)),
    [experiments, lang]
  );

  const reconciliationResults = useMemo(() => {
    return SAMPLE_UNIT_ROWS.map((row) => {
      const capDiff = row.occupied - row.capacity;
      const flagged =
        capDiff > 0 || !row.contractActive || row.rentVarPct > varianceTolerancePct;
      return { ...row, capDiff, flagged };
    });
  }, [varianceTolerancePct]);

  const mlMetrics = useMemo(() => {
    let tp = 0;
    let fp = 0;
    let tn = 0;
    let fn = 0;
    VALIDATION_PROBS.forEach((sample) => {
      const pred = sample.prob >= threshold ? 1 : 0;
      if (pred === 1 && sample.actual === 1) tp++;
      else if (pred === 1 && sample.actual === 0) fp++;
      else if (pred === 0 && sample.actual === 0) tn++;
      else fn++;
    });
    const precision = tp + fp === 0 ? 0 : Math.round((tp / (tp + fp)) * 100);
    const recall = tp + fn === 0 ? 0 : Math.round((tp / (tp + fn)) * 100);
    return { tp, fp, tn, fn, precision, recall };
  }, [threshold]);

  const yardStats = useMemo(() => {
    let penalty = 0;
    yardBays.forEach((tier, idx) => {
      const rowDepth = Math.floor(idx / 4);
      if (tier === 3) penalty += rowDepth * 2;
      if (tier === 2) penalty += rowDepth * 1;
    });
    const urgentCount = yardBays.filter((tier) => tier === 3).length;
    return { penalty, urgentCount };
  }, [yardBays]);

  const cycleBay = (index: number) => {
    setYardBays((prev) =>
      prev.map((val, i) => (i === index ? (((val % 3) + 1) as PriorityTier) : val))
    );
  };

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1800);
    } catch {
      // ignore
    }
  };

  const renderInteractiveCanvas = (exp: ExperimentItem) => {
    if (exp.kind === 'reconciliation-sandbox') {
      const flaggedCount = reconciliationResults.filter((r) => r.flagged).length;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#111A32]/10 bg-[#F8F8FC] p-4">
            <div>
              <label
                htmlFor="tolerance-slider"
                className="block text-xs font-semibold text-[#111A32]"
              >
                {t.reconcileTolerance}:{' '}
                <span className="font-mono tabular-nums text-[#9565E8]">
                  {varianceTolerancePct.toFixed(1)}%
                </span>
              </label>
              <p className="text-xs text-[#202B4A]/70">{t.reconcileHint}</p>
            </div>
            <div className="flex items-center gap-4">
              <input
                id="tolerance-slider"
                type="range"
                min={0}
                max={6}
                step={0.5}
                value={varianceTolerancePct}
                onChange={(e) => setVarianceTolerancePct(Number(e.target.value))}
                className="w-36 accent-[#9565E8]"
              />
              <span className="font-mono text-xs font-medium text-[#111A32] tabular-nums">
                {flaggedCount} / {reconciliationResults.length} {t.flaggedLabel}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#111A32]/10 bg-white">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-[#111A32]/10 bg-[#F0EDFA]/60 text-[#111A32]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">{t.unitId}</th>
                  <th className="px-3.5 py-2.5 font-semibold text-end">{t.capacity}</th>
                  <th className="px-3.5 py-2.5 font-semibold text-end">{t.occupied}</th>
                  <th className="px-3.5 py-2.5 font-semibold">{t.contract}</th>
                  <th className="px-3.5 py-2.5 font-semibold text-end">{t.variance}</th>
                  <th className="px-3.5 py-2.5 font-semibold">{t.auditCheck}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111A32]/8">
                {reconciliationResults.map((r) => (
                  <tr key={r.unit} className={r.flagged ? 'bg-[#9565E8]/8' : ''}>
                    <td
                      dir={lang === 'ar' ? 'rtl' : 'ltr'}
                      className="px-3.5 py-2.5 font-mono tabular-nums font-medium text-[#111A32]"
                    >
                      {lang === 'ar' ? r.unitAr : r.unit}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums text-end text-[#202B4A]/75">
                      {r.capacity}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums text-end text-[#202B4A]/75">
                      {r.occupied}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#111A32]">
                      {r.contractActive ? t.statusActive : t.statusPending}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums text-end text-[#202B4A]/75">
                      {r.rentVarPct.toFixed(1)}%
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold">
                      {r.flagged ? (
                        <span className="text-[#9565E8]">{t.reviewRequired}</span>
                      ) : (
                        <span className="text-[#289690]">{t.aligned}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (exp.kind === 'bi-chart-studio') {
      const ds = BI_DATA_POINTS[biDatasetKey];
      const maxVal = Math.max(...ds.points.map((p) => Math.max(p.value, p.baseline))) * 1.15;
      const unitLabel = lang === 'ar' ? ds.unitAr : ds.unitEn;
      const dsHeading =
        biDatasetKey === 'occupancy'
          ? t.occupancyDataset
          : biDatasetKey === 'manpower'
          ? t.manpowerDataset
          : t.yardDataset;

      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#111A32]/10 bg-[#F8F8FC] p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(BI_DATA_POINTS) as Array<keyof typeof BI_DATA_POINTS>).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setBiDatasetKey(k)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    biDatasetKey === k
                      ? 'bg-[#111A32] text-white'
                      : 'bg-white text-[#202B4A]/75 hover:text-[#111A32]'
                  }`}
                >
                  {k === 'occupancy'
                    ? t.occupancyDataset
                    : k === 'manpower'
                    ? t.manpowerDataset
                    : t.yardDataset}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-[#111A32]/10">
              <button
                type="button"
                onClick={() => setBiChartMode('bar')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  biChartMode === 'bar' ? 'bg-[#9565E8] text-white' : 'text-[#202B4A]/75'
                }`}
              >
                {t.barsMode}
              </button>
              <button
                type="button"
                onClick={() => setBiChartMode('profile')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  biChartMode === 'profile' ? 'bg-[#9565E8] text-white' : 'text-[#202B4A]/75'
                }`}
              >
                {t.profileMode}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#111A32]/10 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-[#202B4A]/75 mb-4">
              <span className="font-semibold text-[#111A32]">{dsHeading}</span>
              <span className="tabular-nums">
                {t.targetBaseline}: {ds.points[0].baseline} {unitLabel}
              </span>
            </div>

            <div dir="ltr">
              <svg viewBox="0 0 500 180" className="w-full h-44 overflow-visible">
              <line
                x1={30}
                x2={480}
                y1={150 - (ds.points[0].baseline / maxVal) * 125}
                y2={150 - (ds.points[0].baseline / maxVal) * 125}
                stroke="#9565E8"
                strokeWidth={1.75}
                strokeDasharray="4 4"
              />

              {biChartMode === 'bar' ? (
                ds.points.map((pt, idx) => {
                  const x = 55 + idx * 88;
                  const h = (pt.value / maxVal) * 125;
                  const y = 150 - h;
                  return (
                    <g key={pt.labelEn}>
                      <rect
                        x={x}
                        y={y}
                        width={42}
                        height={h}
                        rx={6}
                        fill={pt.value >= pt.baseline ? '#111A32' : '#38C9C3'}
                      />
                      <text
                        x={x + 21}
                        y={y - 6}
                        textAnchor="middle"
                        className="fill-[#111A32] text-[11px] font-mono"
                      >
                        {pt.value}
                      </text>
                      <text
                        x={x + 21}
                        y={168}
                        textAnchor="middle"
                        className="fill-[#202B4A]/75 text-[11px]"
                      >
                        {lang === 'ar' ? pt.labelAr : pt.labelEn}
                      </text>
                    </g>
                  );
                })
              ) : (
                <>
                  <polyline
                    fill="none"
                    stroke="#9565E8"
                    strokeWidth={2.5}
                    points={ds.points
                      .map((pt, idx) => {
                        const x = 76 + idx * 88;
                        const y = 150 - (pt.value / maxVal) * 125;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                  {ds.points.map((pt, idx) => {
                    const x = 76 + idx * 88;
                    const y = 150 - (pt.value / maxVal) * 125;
                    return (
                      <g key={pt.labelEn}>
                        <circle
                          cx={x}
                          cy={y}
                          r={5}
                          fill="#38C9C3"
                          stroke="#FFFFFF"
                          strokeWidth={2}
                        />
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          className="fill-[#111A32] text-[11px] font-mono"
                        >
                          {pt.value}
                        </text>
                        <text
                          x={x}
                          y={168}
                          textAnchor="middle"
                          className="fill-[#202B4A]/75 text-[11px]"
                        >
                          {lang === 'ar' ? pt.labelAr : pt.labelEn}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}
              </svg>
            </div>
          </div>
        </div>
      );
    }

    if (exp.kind === 'predictive-threshold') {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#111A32]/10 bg-[#F8F8FC] p-4">
            <div>
              <label htmlFor="ml-threshold" className="block text-xs font-semibold text-[#111A32]">
                {t.decisionCutoff}:{' '}
                <span className="font-mono tabular-nums text-[#9565E8]">
                  {threshold.toFixed(2)}
                </span>
              </label>
              <p className="text-xs text-[#202B4A]/70">{t.cutoffHint}</p>
            </div>
            <input
              id="ml-threshold"
              type="range"
              min={0.1}
              max={0.9}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-44 accent-[#9565E8]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[#111A32]/10 bg-white p-3.5">
              <div className="text-xs text-[#202B4A]/70">{t.precision}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#111A32] tabular-nums">
                {mlMetrics.precision}%
              </div>
            </div>
            <div className="rounded-xl border border-[#111A32]/10 bg-white p-3.5">
              <div className="text-xs text-[#202B4A]/70">{t.recall}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#111A32] tabular-nums">
                {mlMetrics.recall}%
              </div>
            </div>
            <div className="rounded-xl border border-[#111A32]/10 bg-white p-3.5">
              <div className="text-xs text-[#202B4A]/70">{t.truePositives}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#289690] tabular-nums">
                {mlMetrics.tp}
              </div>
            </div>
            <div className="rounded-xl border border-[#111A32]/10 bg-white p-3.5">
              <div className="text-xs text-[#202B4A]/70">{t.falsePositives}</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#9565E8] tabular-nums">
                {mlMetrics.fp}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (exp.kind === 'yard-optimizer') {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#111A32]/10 bg-[#F8F8FC] p-4">
            <div>
              <div className="text-xs font-semibold text-[#111A32]">{t.yardInstruction}</div>
              <p className="text-xs text-[#202B4A]/70">{t.yardHint}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold text-[#111A32] tabular-nums">
                {t.rehandleIndex}: {yardStats.penalty}
              </span>
              <button
                type="button"
                onClick={() => setYardBays([3, 2, 1, 1, 2, 3, 2, 1, 1, 1, 2, 3])}
                className="inline-flex items-center gap-1 rounded-lg border border-[#111A32]/15 bg-white px-2.5 py-1 text-xs font-medium text-[#111A32] hover:bg-[#F0EDFA]"
              >
                <RotateCcw className="h-3 w-3 text-[#9565E8]" />
                {t.reset}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[#111A32]/10 bg-white p-4">
            <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#202B4A]/70">
              <span>{t.gateCorridor}</span>
              <span className="tabular-nums">
                {t.urgentBays}: {yardStats.urgentCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {yardBays.map((tier, idx) => {
                const bg =
                  tier === 3
                    ? 'bg-[#9565E8]/20 border-[#9565E8] text-[#111A32]'
                    : tier === 2
                    ? 'bg-[#38C9C3]/20 border-[#38C9C3] text-[#111A32]'
                    : 'bg-[#62BDEB]/15 border-[#62BDEB]/45 text-[#111A32]/85';
                const label =
                  tier === 3
                    ? t.tierUrgent
                    : tier === 2
                    ? t.tierPriority
                    : t.tierStandard;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => cycleBay(idx)}
                    className={`rounded-xl border p-3 text-start transition-transform hover:scale-[1.02] ${bg}`}
                  >
                    <div className="font-mono text-[11px] opacity-75 tabular-nums">
                      {t.bay} {idx + 1}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold">{label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <section
      id="lab"
      className="border-b border-[#111A32]/8 bg-[#F0EDFA]/65 py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="pb-8 border-b border-[#111A32]/10">
          <div className="h-0.5 w-10 rounded-full bg-gradient-to-r from-[#9565E8] to-[#38C9C3] mb-3" />
          <h2
            className="font-display text-2xl sm:text-[32px] font-semibold leading-snug tracking-tight text-[#111A32]"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
          {visibleExperiments.map((exp) => {
            const isOpen = expandedId === exp.id;
            const linkedProjRaw = projects.find((p) => p.id === exp.relatedProjectId);
            const linkedProj = linkedProjRaw
              ? localizeProject(linkedProjRaw, lang)
              : undefined;

            return (
              <article
                key={exp.id}
                className={`flex flex-col justify-between rounded-2xl border bg-[#FFFFFF] transition-colors ${
                  isOpen
                    ? 'md:col-span-2 border-[#9565E8]'
                    : 'border-[#111A32]/10 hover:border-[#9565E8]/60'
                }`}
              >
                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-4">
                    {!isOpen && <ExperimentVisualPreview kind={exp.kind} lang={lang} />}

                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#202B4A]/70">
                        <span className="font-semibold text-[#289690]">{exp.domain}</span>
                      </div>

                      <h3 className="mt-2 font-display text-lg sm:text-xl font-semibold text-[#111A32]">
                        {exp.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#202B4A]/78 line-clamp-2 max-w-2xl">
                        {exp.summary}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#111A32]/8 flex items-center justify-between gap-3">
                    <span className="text-xs text-[#202B4A]/60 truncate">
                      {exp.technologies
                        .slice(0, 3)
                        .map((tech) => localizeTechnologyTag(tech, lang))
                        .join(' · ')}
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : exp.id)}
                      aria-expanded={isOpen}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isOpen
                          ? 'border border-[#111A32]/15 bg-[#F0EDFA] text-[#111A32] hover:bg-[#D8C8FA]'
                          : 'bg-[#111A32] text-[#FFFFFF] hover:bg-[#202B4A]'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          <X className="h-3.5 w-3.5" />
                          <span>{t.closeSandbox}</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 text-[#38C9C3] rtl:rotate-180" />
                          <span>{t.launchSandbox}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-6 pb-6 pt-5 border-t border-[#111A32]/10 space-y-6">
                    {renderInteractiveCanvas(exp)}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5 space-y-4">
                        <div>
                          <div className="text-xs font-semibold text-[#9565E8]">
                            {t.hypothesis}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[#202B4A]/85">
                            {exp.hypothesis}
                          </p>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#38C9C3]">
                            {t.observations}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[#202B4A]/85">
                            {exp.observations}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#202B4A]/72">
                          <span>
                            {t.focus}:{' '}
                            {exp.technologies
                              .map((tech) => localizeTechnologyTag(tech, lang))
                              .join(' · ')}
                          </span>
                          {linkedProj && (
                            <button
                              type="button"
                              onClick={() => onOpenProject(linkedProj.id)}
                              className="inline-flex items-center gap-1 font-semibold text-[#111A32] hover:text-[#9565E8]"
                            >
                              <span>{linkedProj.title}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 text-[#9565E8] rtl:-scale-x-100" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div
                        dir="ltr"
                        className="lg:col-span-7 overflow-hidden rounded-xl border border-[#111A32]/15 bg-[#111A32] text-[#FFFFFF] text-left"
                      >
                        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs text-[#D8C8FA]">
                          <span className="font-mono">python</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(exp.id, exp.pythonCode)}
                            className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] hover:bg-white/10"
                          >
                            {copiedId === exp.id ? (
                              <>
                                <Check className="h-3 w-3 text-[#38C9C3]" />
                                {t.copied}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                {t.copyCode}
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="overflow-x-auto p-4 text-xs leading-relaxed font-mono">
                          <code>{exp.pythonCode}</code>
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
