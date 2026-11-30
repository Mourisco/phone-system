import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Phone } from '../types/phone';

interface BatteryComparisonChartProps {
  phones: Phone[];
}

interface BatteryDatum {
  id: number;
  name: string;
  shortName: string;
  brand: string;
  category: string;
  hours: number;
  basis: string;
  batterySpec: string;
  isLeader: boolean;
}

const SKU_BATTERY_HOURS: Record<string, { hours: number; basis: string }> = {
  'MRD-IPH-16PM': { hours: 33, basis: 'Rated video playback' },
  'MRD-IPH-16': { hours: 22, basis: 'Rated video playback' },
  'MRD-IPH-16E': { hours: 26, basis: 'Rated video playback' },
  'MRD-IPH-15PR': { hours: 23, basis: 'Rated video playback' },
  'MRD-FLG-16T': { hours: 26, basis: 'Estimated mixed use' },
  'MRD-FLD-7Z': { hours: 21, basis: 'Estimated dual-display use' },
  'MRD-RGD-X9': { hours: 68, basis: 'Estimated multi-day use' },
  'MRD-GAM-R8': { hours: 31, basis: 'Estimated mixed use' },
  'MRD-CMP-S4': { hours: 21, basis: 'Estimated mixed use' },
  'MRD-FLG-LM1': { hours: 28, basis: 'Estimated mixed use' },
  'MRD-FLD-FP2': { hours: 19, basis: 'Estimated foldable use' },
  'MRD-RGD-SL5': { hours: 48, basis: 'Estimated field endurance' },
  'MRD-GAM-P14': { hours: 27, basis: 'Estimated mixed use' },
  'MRD-CMP-EP1': { hours: 96, basis: 'Estimated E-Ink active use' },
  'MRD-CLS-4G': { hours: 42, basis: 'Estimated 4G active use' },
  'MRD-FLG-15R': { hours: 23, basis: 'Rated mixed endurance' },
};

export function estimateTypicalBatteryHours(phone: Phone): { hours: number; basis: string } {
  const known = SKU_BATTERY_HOURS[phone.sku];
  if (known) return known;

  const spec = phone.batterySpec || '';

  const hourMatch = spec.match(/(\d+(?:\.\d+)?)\s*h\b/i);
  if (hourMatch) {
    return {
      hours: Math.max(1, Math.round(Number(hourMatch[1]))),
      basis: 'Rated endurance',
    };
  }

  const dayMatch = spec.match(/(\d+(?:\.\d+)?)\s*-?\s*day/i);
  if (dayMatch) {
    return {
      hours: Math.max(1, Math.round(Number(dayMatch[1]) * 14)),
      basis: 'Estimated active hours',
    };
  }

  const mahMatch = spec.match(/([\d,]+)\s*mAh/i);
  if (mahMatch) {
    const mah = Number(mahMatch[1].replace(/,/g, ''));
    if (Number.isFinite(mah) && mah > 0) {
      const factor =
        phone.category === 'Classic'
          ? 0.018
          : phone.category === 'Rugged'
            ? 0.0062
            : phone.category === 'Foldable'
              ? 0.0043
              : phone.category === 'iPhone'
                ? 0.0064
                : 0.0054;
      return {
        hours: Math.max(8, Math.round(mah * factor)),
        basis: 'Estimated from battery capacity',
      };
    }
  }

  return {
    hours: phone.category === 'Rugged' ? 48 : phone.category === 'Classic' ? 40 : 24,
    basis: 'Category baseline estimate',
  };
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: BatteryDatum }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-white border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 shadow-sm text-xs max-w-[240px]">
      <div className="text-zinc-500">
        {item.brand} · {item.category}
      </div>
      <div className="font-semibold text-zinc-950 mt-0.5">{item.name}</div>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="text-base font-semibold text-[#1D4ED8] tabular-nums">
          {item.hours} hrs
        </span>
        <span className="text-zinc-500">({item.basis})</span>
      </div>
      <div className="mt-1 text-[11px] text-zinc-500 border-t border-[#E5E5E0] pt-1">
        {item.batterySpec}
      </div>
    </div>
  );
}

export function BatteryComparisonChart({ phones }: BatteryComparisonChartProps) {
  const { data, leader, averageHours } = useMemo(() => {
    const raw = phones.map((phone) => {
      const est = estimateTypicalBatteryHours(phone);
      const shortName =
        phone.name.length > 22 ? `${phone.name.slice(0, 20).trim()}…` : phone.name;
      return {
        id: phone.id,
        name: phone.name,
        shortName,
        brand: phone.brand,
        category: phone.category,
        hours: est.hours,
        basis: est.basis,
        batterySpec: phone.batterySpec,
      };
    });

    const maxHours = raw.reduce((max, item) => Math.max(max, item.hours), 0);
    const enriched: BatteryDatum[] = raw.map((item) => ({
      ...item,
      isLeader: item.hours === maxHours && maxHours > 0,
    }));

    const leaderItem = enriched.find((item) => item.isLeader) ?? null;
    const avg =
      enriched.length > 0
        ? Math.round(enriched.reduce((sum, d) => sum + d.hours, 0) / enriched.length)
        : 0;

    return { data: enriched, leader: leaderItem, averageHours: avg };
  }, [phones]);

  if (data.length === 0) return null;

  return (
    <div className="mt-6 bg-white rounded-xl border border-[#E5E5E0] p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base font-semibold text-zinc-950">
            Typical Battery Life Comparison (Hours)
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            Estimated single-charge endurance to gauge real-world power efficiency across selected devices.
          </p>
        </div>

        <div className="text-xs text-zinc-600 tabular-nums">
          {leader && (
            <>
              <span>
                Longest lasting: <strong className="font-semibold text-[#1D4ED8]">{leader.name}</strong> ({leader.hours}h)
              </span>
              {data.length > 1 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>Avg: {averageHours}h</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      <div className="w-full h-[260px]" role="img" aria-label="Bar chart comparing typical battery life in hours across selected phones">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
            barCategoryGap="28%"
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E0" />
            <XAxis
              dataKey="shortName"
              tickLine={false}
              axisLine={{ stroke: '#E5E5E0' }}
              tick={{ fill: '#52525B', fontSize: 12 }}
              interval={0}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#71717A', fontSize: 12 }}
              unit="h"
              width={44}
              domain={[0, (dataMax: number) => Math.ceil((dataMax + 6) / 5) * 5]}
            />
            <Tooltip
              cursor={{ fill: '#F7F7F5' }}
              content={<CustomTooltip />}
            />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={72}>
              {data.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={entry.isLeader ? '#1D4ED8' : '#18181B'}
                />
              ))}
              <LabelList
                dataKey="hours"
                position="top"
                formatter={(val: unknown) => `${val}h`}
                style={{ fill: '#18181B', fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
