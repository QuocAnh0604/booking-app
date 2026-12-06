import type { ReactNode } from 'react';
import { formatVnd } from '../utils';
import { Select } from './ui';

// ---- Period filter ----
export interface ReportPeriodFilterProps {
  readonly years: readonly number[];
  readonly year: number;
  readonly month: number | null;
  readonly onYear: (year: number) => void;
  readonly onMonth: (month: number | null) => void;
}

const MONTH_OPTIONS = [
  { value: '', label: 'Tổng' },
  ...Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `Tháng ${i + 1}` })),
];

export const ReportPeriodFilter = ({ years, year, month, onYear, onMonth }: ReportPeriodFilterProps) => (
  <div className="report-filter">
    <Select
      aria-label="Năm"
      value={String(year)}
      onChange={(e) => onYear(Number(e.target.value))}
      options={years.map((item) => ({ value: String(item), label: `Năm ${item}` }))}
    />
    <Select
      aria-label="Tháng"
      value={month ? String(month) : ''}
      onChange={(e) => onMonth(e.target.value ? Number(e.target.value) : null)}
      options={MONTH_OPTIONS}
    />
  </div>
);

// ---- Stat tiles ----
const ICON_PATHS = {
  clipboard: 'M9 4h6v3H9zM7 5H5v15h14V5h-2M9 12h6M9 16h4',
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  cross: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  calendarX: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M10 13l4 4M14 13l-4 4',
} as const;

export type StatIcon = keyof typeof ICON_PATHS;

export interface StatTileProps {
  readonly label: string;
  readonly value: number;
  readonly icon: StatIcon;
  /** CSS colour from the theme, e.g. var(--ok). */
  readonly color: string;
}

export const StatTile = ({ label, value, icon, color }: StatTileProps) => (
  <div className="report-card stat-tile">
    <span
      className="stat-icon"
      style={{ color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d={ICON_PATHS[icon]}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
    <span className="stat-label">{label}</span>
    <strong className="stat-value">{value.toLocaleString('vi-VN')}</strong>
  </div>
);

// ---- Revenue ----
export interface RevenueCardProps {
  readonly revenue: number;
  readonly caption: string;
  readonly large?: boolean;
}

export const RevenueCard = ({ revenue, caption, large = false }: RevenueCardProps) => (
  <div className={`report-card revenue-card${large ? ' large' : ''}`}>
    <h3>Tổng doanh thu</h3>
    <strong className="revenue-value">{formatVnd(revenue)}</strong>
    <p className="mute">{caption}</p>
  </div>
);

// ---- Charts ----
const ChartCard = ({ title, children }: { readonly title: string; readonly children: ReactNode }) => (
  <div className="report-card chart-card">
    <h3>{title}</h3>
    {children}
  </div>
);

export interface MonthlyBookingChartProps {
  readonly data: readonly { readonly month: number; readonly count: number }[];
}

export const MonthlyBookingChart = ({ data }: MonthlyBookingChartProps) => {
  const max = Math.max(...data.map((item) => item.count), 0);
  return (
    <ChartCard title="Booking theo tháng">
      {max === 0 && <p className="chart-empty">Chưa có booking nào trong năm này.</p>}
      <div className="month-bars">
        {data.map(({ month, count }) => (
          <div key={month} className="month-bar">
            <span className="bar-count">{count}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ height: max ? `${(count / max) * 100}%` : 0 }} />
            </div>
            <span className="bar-label">Tháng {month}</span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
};

export interface DailyRevenueChartProps {
  readonly data: readonly { readonly day: number; readonly revenue: number }[];
}

const CHART_W = 640;
const CHART_H = 220;
const PAD = { top: 36, right: 16, bottom: 28, left: 44 };

// Small SVG area chart; marks the best day with a dot and a label.
export const DailyRevenueChart = ({ data }: DailyRevenueChartProps) => {
  const max = Math.max(...data.map((item) => item.revenue), 0);
  const innerW = CHART_W - PAD.left - PAD.right;
  const innerH = CHART_H - PAD.top - PAD.bottom;
  const x = (day: number) => PAD.left + ((day - 1) / Math.max(data.length - 1, 1)) * innerW;
  const y = (revenue: number) => PAD.top + innerH - (max ? (revenue / max) * innerH : 0);
  const line = data.map((item, i) => `${i ? 'L' : 'M'}${x(item.day)},${y(item.revenue)}`).join(' ');
  const area = `${line} L${x(data.length)},${PAD.top + innerH} L${x(1)},${PAD.top + innerH} Z`;
  const best = data.reduce((top, item) => (item.revenue > top.revenue ? item : top), data[0]);
  const ticks = [0, 0.5, 1].map((share) => share * max);
  const millions = (amount: number) =>
    `${(amount / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}tr`;

  return (
    <ChartCard title="Doanh thu theo ngày">
      {max === 0 ? (
        <p className="chart-empty">Chưa có doanh thu trong tháng này.</p>
      ) : (
        <svg
          className="daily-chart"
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label={`Doanh thu theo ngày, cao nhất ngày ${best.day}: ${formatVnd(best.revenue)}`}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={CHART_W - PAD.right} y1={y(tick)} y2={y(tick)} className="grid-line" />
              <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" className="axis-text">
                {millions(tick)}
              </text>
            </g>
          ))}
          {data
            .filter((item) => item.day === 1 || item.day % 5 === 0 || item.day === data.length)
            .map((item) => (
              <text key={item.day} x={x(item.day)} y={CHART_H - 8} textAnchor="middle" className="axis-text">
                {item.day}
              </text>
            ))}
          <path d={area} className="area-fill" />
          <path d={line} className="area-line" />
          <circle cx={x(best.day)} cy={y(best.revenue)} r="5" className="best-dot" />
          <text
            x={Math.min(Math.max(x(best.day), PAD.left + 70), CHART_W - PAD.right - 70)}
            y={Math.max(y(best.revenue) - 12, 14)}
            textAnchor="middle"
            className="best-label"
          >
            Ngày {best.day}: {formatVnd(best.revenue)}
          </text>
        </svg>
      )}
    </ChartCard>
  );
};
