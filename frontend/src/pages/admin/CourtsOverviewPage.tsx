import { Link } from 'react-router-dom';
import { Button, EmptyState, Table, useToast } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';
import type { CourtView, VenueView } from '../../types';
import { courtHiddenBy, toastOutcome } from '../../utils';

interface CourtOverviewRow extends Omit<CourtView, 'venue'> {
  readonly venue?: VenueView;
}

export default function CourtsOverviewPage() {
  const toast = useToast();
  const { allCourts: courts, allVenues: venues, setCourtActive } = useCatalog();
  const toggle = (court: CourtOverviewRow) =>
    void toastOutcome(
      setCourtActive(court.id, !court.active),
      toast,
      court.active ? 'Đã ẩn sân.' : 'Đã hiện sân.',
      'Không thể đổi trạng thái.',
    );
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
              key: 'visibility',
              title: 'Hiển thị',
              render: (row) => {
                const parent = courtHiddenBy(row as CourtView);
                return (
                  <span className={row.active && !parent ? 'b-ok' : 'mute'}>
                    {!row.active ? 'Đang ẩn' : parent ? `Ẩn theo ${parent}` : 'Đang hiện'}
                  </span>
                );
              },
            },
            {
              key: 'manage',
              title: '',
              render: (row) => (
                <div className="row">
                  <Button size="sm" variant="ghost" onClick={() => toggle(row)}>
                    {row.active ? 'Ẩn' : 'Hiện'}
                  </Button>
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
