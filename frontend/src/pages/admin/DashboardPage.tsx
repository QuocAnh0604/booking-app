import { useState } from 'react';
import {
  DailyRevenueChart,
  MonthlyBookingChart,
  ReportPeriodFilter,
  RevenueCard,
  StatTile,
} from '../../components/report';
import { ErrorState, Loading } from '../../components/ui';
import { useReportSummary } from '../../hooks/useReportSummary';
import './dashboard.css';

export default function DashboardPage() {
  const [year, setYear] = useState<number>(() => new Date().getFullYear());
  const [month, setMonth] = useState<number | null>(null);
  const { data, loading, error, reload } = useReportSummary(year, month);

  const counts = data?.statusCounts;
  const caption = month
    ? `Tháng ${month}/${year} · đơn đã chấp nhận`
    : `Cả năm ${year} · đơn đã chấp nhận`;

  return (
    <div className="dashboard-page">
      <header className="report-header">
        <div>
          <h2>Báo cáo</h2>
          <p className="mute">Thống kê tình hình booking của hệ thống</p>
        </div>
        <ReportPeriodFilter
          years={data?.years ?? [year]}
          year={year}
          month={month}
          onYear={setYear}
          onMonth={setMonth}
        />
      </header>

      {error ? (
        <div className="report-card">
          <ErrorState text="Không tải được báo cáo." onRetry={reload} />
        </div>
      ) : !data || !counts ? (
        <div className="report-card">
          <Loading />
        </div>
      ) : (
        <div className={`report-body${loading ? ' is-loading' : ''}`}>
          <div className="stat-row">
            <StatTile label="Tổng số đơn" value={data.total} icon="clipboard" color="var(--ink)" />
            <StatTile label="Đơn chấp nhận" value={counts.CONFIRMED} icon="check" color="var(--ok)" />
            <StatTile
              label="Đơn bị huỷ / từ chối"
              value={counts.CANCELLED + counts.REJECTED}
              icon="cross"
              color="var(--bad)"
            />
            <StatTile label="Đơn chờ duyệt" value={counts.PENDING} icon="clock" color="#b58500" />
            <StatTile label="Đơn bị hết hạn" value={counts.EXPIRED} icon="calendarX" color="var(--mute)" />
          </div>

          {data.monthly ? (
            <div className="report-row year-view">
              <MonthlyBookingChart data={data.monthly} />
              <RevenueCard revenue={data.revenue} caption={caption} />
            </div>
          ) : (
            <div className="report-row month-view">
              <RevenueCard revenue={data.revenue} caption={caption} large />
              <DailyRevenueChart data={data.dailyRevenue ?? []} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
