import { useState } from 'react';
import {
  MonthlyBookingChart,
  ReportFilter,
  StatCard,
  StatusChart,
} from '../../components/booking';
import { useAdmin } from '../../context/AdminContext';
import './dashboard.css';

const MONTHS_IN_YEAR = 3;

export default function DashboardPage() {
  const [month, setMonth] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const { statusReport, monthlyReport } = useAdmin();
  const counts: Record<string, number> = Object.fromEntries(
    statusReport.map((item) => [item.status, item.count]),
  );
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const monthlyCounts: Record<string, number> = Object.fromEntries(
    monthlyReport.map((item) => [item.month, item.count]),
  );
  const monthlyData: [string, number][] = Array.from({ length: MONTHS_IN_YEAR }, (_, index) => {
    const monthNumber = String(index + 1).padStart(2, '0');
    const monthKey = `${new Date().getFullYear()}-${monthNumber}`;
    return [monthKey, monthlyCounts[monthKey] || 0];
  });

  return (
    <div className="dashboard-page">
      <div className="row sp">
        <h2>Báo cáo</h2>
        <ReportFilter month={month} onChange={setMonth} />
      </div>
      <div className="stats dashboard-stats">
        <StatCard value={total} label="Tổng booking" />
        <StatCard value={counts.PENDING || 0} label="Chờ duyệt" color="#b58500" />
        <StatCard value={counts.CONFIRMED || 0} label="Đã xác nhận" color="var(--ok)" />
        <StatCard
          value={(counts.REJECTED || 0) + (counts.CANCELLED || 0)}
          label="Từ chối / huỷ"
          color="var(--bad)"
        />
      </div>
      <div className="grid dashboard-grid">
        <MonthlyBookingChart data={monthlyData} />
        <StatusChart counts={counts} />
      </div>
    </div>
  );
}
