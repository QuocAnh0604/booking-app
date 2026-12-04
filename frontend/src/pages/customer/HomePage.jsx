import { useState } from 'react';
import { SearchBar, SportFilter, VenueList } from '../../components/venue';
import { EmptyState } from '../../components/ui';
import { useCatalog } from '../../context/CatalogContext';

export default function HomePage() {
  const { venues } = useCatalog();
  const [q, setQ] = useState('');
  const [sport, setSport] = useState('Tất cả');
  const list = venues.filter((v) =>
    (sport === 'Tất cả' || v.sport === sport) && (v.name + v.area).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="wrap">
      <SearchBar value={q} onChange={setQ} />
      <SportFilter value={sport} onChange={setSport} />
      {list.length ? <VenueList venues={list} /> : <EmptyState text="Không có sân phù hợp. Thử đổi môn hoặc từ khoá." />}
    </div>
  );
}
