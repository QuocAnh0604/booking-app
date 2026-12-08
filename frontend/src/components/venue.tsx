import { Link } from 'react-router-dom';
import { ALL_SPORTS_OPTION, SPORTS } from '../constants';
import type { CourtView, VenueView } from '../types';
import { assetUrl } from '../utils';
import { Button } from './ui';

const fmt = (amount: number | string | null | undefined): string =>
  `${Number(amount || 0).toLocaleString('vi-VN')}đ`;

export interface SearchBarProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export const SearchBar = ({ value, onChange }: SearchBarProps) => (
  <div className="row">
    <input
      style={{ flex: 1, minWidth: 200 }}
      placeholder="Tìm theo tên sân hoặc khu vực"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

export interface SportFilterProps {
  readonly value: string;
  readonly onChange: (sport: string) => void;
  readonly sports?: readonly string[];
}

export const SportFilter = ({ value, onChange, sports = SPORTS }: SportFilterProps) => (
  <div className="chips" style={{ margin: '16px 0' }}>
    {[ALL_SPORTS_OPTION, ...sports].map((sport) => (
      <button
        key={sport}
        className={`chip ${value === sport ? 'on' : ''}`}
        onClick={() => onChange(sport)}
      >
        {sport}
      </button>
    ))}
  </div>
);

export const VenueCard = ({ venue }: { readonly venue: VenueView }) => (
  <Link to={`/venues/${venue.id}`} style={{ textDecoration: 'none' }}>
    <div className="card venue-card">
      {venue.imageUrl ? (
        <img className="vimg venue-photo" src={assetUrl(venue.imageUrl)} alt={venue.name} loading="lazy" />
      ) : (
        <div className="vimg" />
      )}
      <h3>{venue.name}</h3>
      <p className="mute">
        {venue.area} · {venue.courts} sân · {venue.sport}
      </p>
      {venue.provider?.phoneNumber && (
        <p className="mute" style={{ margin: '6px 0 0', fontSize: 13 }}>
          SĐT: {venue.provider.phoneNumber}
        </p>
      )}
      <b>{fmt(venue.price)}/giờ</b>
    </div>
  </Link>
);

export const VenueList = ({ venues }: { readonly venues: readonly VenueView[] }) => (
  <div className="grid">
    {venues.map((venue) => (
      <VenueCard key={venue.id} venue={venue} />
    ))}
  </div>
);

export const VenueInfo = ({ venue }: { readonly venue: VenueView }) => (
  <>
    {venue.imageUrl && (
      <img className="venue-banner" src={assetUrl(venue.imageUrl)} alt={venue.name} />
    )}
    <h2>{venue.name}</h2>
    <p className="mute">
      {venue.address}, {venue.area} · Mở cửa {venue.open}
    </p>
  </>
);

export interface PriceTableProps {
  readonly venue: VenueView;
  readonly court?: CourtView;
}

// Shows the selected court's prices; the venue's first-court price until one is picked.
export const PriceTable = ({ venue, court }: PriceTableProps) => {
  const hasPeak = court?.peakPrice != null && !!court.peakStart && !!court.peakEnd;
  return (
    <div className="card tw" style={{ margin: '16px 0' }}>
      <table>
        <thead>
          <tr>
            <th>Khung giờ</th>
            <th>Thường</th>
            <th>
              Cao điểm
              {hasPeak && ` (${court.peakStart?.slice(0, 5)}–${court.peakEnd?.slice(0, 5)})`}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Giá 1 giờ</td>
            <td>{fmt(court?.basePrice ?? venue.price)}</td>
            <td>{hasPeak ? fmt(court.peakPrice as number) : 'Không áp dụng'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export interface CourtListProps {
  readonly courts: readonly CourtView[];
  readonly value: string | undefined;
  readonly onChange: (courtId: string) => void;
}

export const CourtList = ({ courts, value, onChange }: CourtListProps) => (
  <div className="chips">
    {courts.map((court) => (
      <button
        key={court.id}
        className={`chip ${value === court.id ? 'on' : ''}`}
        onClick={() => onChange(court.id)}
      >
        {court.name}
      </button>
    ))}
  </div>
);

export interface SelectedSlotSummaryProps {
  readonly court: CourtView | undefined;
  readonly hours: readonly number[];
  readonly total: number;
  readonly onSubmit: () => void | Promise<void>;
}

export const SelectedSlotSummary = ({
  court,
  hours,
  total,
  onSubmit,
}: SelectedSlotSummaryProps) => (
  <aside className="card" style={{ alignSelf: 'start', position: 'sticky', top: 12 }}>
    <h3>Bạn đã chọn</h3>
    <p className="mute" style={{ margin: '8px 0' }}>
      {hours.length
        ? `${court?.name} · ${hours.map((hour) => `${hour}h`).join(', ')}`
        : 'Chưa chọn khung giờ nào.'}
    </p>
    <div className="row sp">
      <b>Tạm tính</b>
      <b>{fmt(total)}</b>
    </div>
    <Button
      style={{ width: '100%', marginTop: 14 }}
      disabled={!hours.length}
      onClick={() => {
        void onSubmit();
      }}
    >
      Giữ chỗ 10 phút
    </Button>
  </aside>
);
