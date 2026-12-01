import { Link } from 'react-router-dom';
import { fmt, sports } from '../data/mock';
import { Button } from './ui';

export const SearchBar = ({ value, onChange }) => (
  <div className="row">
    <input style={{ flex: 1, minWidth: 200 }} placeholder="Tìm theo tên sân hoặc khu vực" value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

export const SportFilter = ({ value, onChange }) => (
  <div className="chips" style={{ margin: '16px 0' }}>
    {['Tất cả', ...sports].map((s) => (
      <button key={s} className={`chip ${value === s ? 'on' : ''}`} onClick={() => onChange(s)}>{s}</button>
    ))}
  </div>
);

export const VenueCard = ({ venue }) => (
  <Link to={`/venues/${venue.id}`} style={{ textDecoration: 'none' }}>
    <div className="card venue-card">
      <div className="vimg" />
      <h3>{venue.name}</h3>
      <p className="mute">{venue.area} · {venue.courts} sân · {venue.sport}</p>
      <b>{fmt(venue.price)}/giờ</b>
    </div>
  </Link>
);

export const VenueList = ({ venues }) => (
  <div className="grid">{venues.map((v) => <VenueCard key={v.id} venue={v} />)}</div>
);

export const VenueInfo = ({ venue }) => (
  <>
    <h2>{venue.name}</h2>
    <p className="mute">{venue.address}, {venue.area} · Mở cửa {venue.open}</p>
  </>
);

export const PriceTable = ({ venue }) => (
  <div className="card tw" style={{ margin: '16px 0' }}>
    <table>
      <thead><tr><th>Khung giờ</th><th>Thường</th><th>Cao điểm (17–21h)</th></tr></thead>
      <tbody><tr><td>Giá 1 giờ</td><td>{fmt(venue.price)}</td><td>{fmt(venue.peak)}</td></tr></tbody>
    </table>
  </div>
);

export const CourtList = ({ courts, value, onChange }) => (
  <div className="chips">
    {courts.map((c) => (
      <button key={c.id} className={`chip ${value === c.id ? 'on' : ''}`} onClick={() => onChange(c.id)}>{c.name}</button>
    ))}
  </div>
);

export const SelectedSlotSummary = ({ court, hours, total, onSubmit }) => (
  <aside className="card" style={{ alignSelf: 'start', position: 'sticky', top: 12 }}>
    <h3>Bạn đã chọn</h3>
    <p className="mute" style={{ margin: '8px 0' }}>
      {hours.length ? `${court?.name} · ${hours.map((h) => h + 'h').join(', ')}` : 'Chưa chọn khung giờ nào.'}
    </p>
    <div className="row sp"><b>Tạm tính</b><b>{fmt(total)}</b></div>
    <Button style={{ width: '100%', marginTop: 14 }} disabled={!hours.length} onClick={onSubmit}>Giữ chỗ 10 phút</Button>
  </aside>
);
