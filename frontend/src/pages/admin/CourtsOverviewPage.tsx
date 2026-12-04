import { Link } from 'react-router-dom';
import { EmptyState, Table } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';
import type { CourtView, VenueView } from '../../types';

interface CourtOverviewRow extends Omit<CourtView, 'venue'> {
  readonly venue?: VenueView;
}

export default function CourtsOverviewPage() {
  const { courts, venues } = useCatalog();
  const rows: CourtOverviewRow[] = courts.map((court) => ({
    ...court,
    venue: venues.find((venue) => venue.id === court.venueId),
  }));

  return (
    <>
      <h2>Quản lý sân</h2>
      {rows.length ? (
        <Table<CourtOverviewRow>
          rows={rows}
          columns={[
            { key: 'name', title: 'Tên sân' },
            { key: 'venue', title: 'Venue', render: (row) => row.venue?.name || 'Chưa gán' },
            { key: 'sport', title: 'Môn thể thao' },
            {
              key: 'active',
              title: 'Trạng thái',
              render: (row) => (row.active ? 'Đang hoạt động' : 'Tạm ngưng'),
            },
            {
              key: 'manage',
              title: '',
              render: (row) => (
                <div className="row">
                  <Link className="btn ghost sm" to={`/admin/venues/${row.venueId}/courts`}>
                    Sửa sân
                  </Link>
                  <Link className="btn ghost sm" to={`/admin/courts/${row.id}/schedule`}>
                    Lịch & giá
                  </Link>
                </div>
              ),
            },
          ]}
        />
      ) : (
        <EmptyState text="Chưa có sân nào." />
      )}
    </>
  );
}
