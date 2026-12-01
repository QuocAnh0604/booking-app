import { Link } from 'react-router-dom';
import { useMockData } from '../../context/MockDataContext';
import { EmptyState, Table } from '../../components/ui';

export default function CourtsOverviewPage() {
  const { courts, venues } = useMockData();
  const rows = courts.map((court) => ({ ...court, venue: venues.find((venue) => venue.id === court.venueId) }));
  return (
    <>
      <h2>Quản lý sân</h2>
      {rows.length ? <Table rows={rows} columns={[
        { key: 'name', title: 'Tên sân' },
        { key: 'venue', title: 'Venue', render: (row) => row.venue?.name || 'Chưa gán' },
        { key: 'sport', title: 'Môn thể thao' },
        { key: 'active', title: 'Trạng thái', render: (row) => row.active ? 'Đang hoạt động' : 'Tạm ngưng' },
        { key: 'manage', title: '', render: (row) => <div className="row"><Link className="btn ghost sm" to={`/admin/venues/${row.venueId}/courts`}>Sửa sân</Link><Link className="btn ghost sm" to={`/admin/courts/${row.id}/schedule`}>Lịch & giá</Link></div> },
      ]} /> : <EmptyState text="Chưa có sân nào." />}
    </>
  );
}
