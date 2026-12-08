import { useState } from 'react';
import { EmptyState } from '../../components/ui';
import { SearchBar, SportFilter, VenueList } from '../../components/venue';
import { ALL_SPORTS_OPTION } from '../../constants';
import { useCatalog } from '../../context/CatalogContext';

export default function HomePage() {
  const { venues, categories } = useCatalog();
  const [query, setQuery] = useState<string>('');
  const [sport, setSport] = useState<string>(ALL_SPORTS_OPTION);

  const list = venues.filter(
    (venue) =>
      (sport === ALL_SPORTS_OPTION || venue.sport.split(', ').includes(sport)) &&
      `${venue.name}${venue.area}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="wrap">
      <SearchBar value={query} onChange={setQuery} />
      <SportFilter
        value={sport}
        onChange={setSport}
        sports={categories.map((category) => category.name)}
      />
      {list.length ? (
        <VenueList venues={list} />
      ) : (
        <EmptyState text="Không có sân phù hợp. Thử đổi môn hoặc từ khoá." />
      )}
    </div>
  );
}
