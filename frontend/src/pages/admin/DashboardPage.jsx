import { useState } from 'react';
import { StatCard, MonthlyBookingChart, StatusChart, ReportFilter } from '../../components/booking';

export default function DashboardPage() {
  const [month, setMonth] = useState('2026-11');
  // Số liệu theo tháng: lấy từ API báo cáo
  const counts = { PENDING: 12, APPROVED: 201, REJECTED: 20, CANCELLED: 15 };
  return (
    <>
      <div className="row sp"><h2>Báo cáo</h2><ReportFilter month={month} onChange={setMonth} /></div>
      <div className="stats">
        <StatCard value={248} label="Tổng booking" />
        <StatCard value={12} label="Chờ duyệt" color="#b58500" />
        <StatCard value={201} label="Đã duyệt" color="var(--ok)" />
        <StatCard value={35} label="Từ chối / huỷ" color="var(--bad)" />
      </div>
      <div className="grid"><MonthlyBookingChart /><StatusChart counts={counts} /></div>
    </>
  );
}
