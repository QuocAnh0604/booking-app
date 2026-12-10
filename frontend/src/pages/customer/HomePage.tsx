import { useState } from 'react';
import { EmptyState, Pagination } from '../../components/ui';
import { SearchBar, SportFilter, VenueList } from '../../components/venue';
import { ALL_SPORTS_OPTION } from '../../constants';
import { useCatalog } from '../../context/CatalogContext';

export default function HomePage() {
  const { venues, categories } = useCatalog();
  const [query, setQuery] = useState<string>('');
  const [sport, setSport] = useState<string>(ALL_SPORTS_OPTION);
  const [page, setPage] = useState<number>(1);

  const list = venues.filter(
    (venue) =>
      (sport === ALL_SPORTS_OPTION || venue.sport.split(', ').includes(sport)) &&
      `${venue.name}${venue.area}`.toLowerCase().includes(query.toLowerCase()),
  );
  const pageSize = 10;
  const pages = Math.ceil(list.length / pageSize);
  const currentPage = Math.min(page, Math.max(1, pages));
  const visibleVenues = list.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  return (
    <div className="wrap">
      <SearchBar
        value={query}
        onChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      <SportFilter
        value={sport}
        onChange={(value) => {
          setSport(value);
          setPage(1);
        }}
        sports={categories.map((category) => category.name)}
      />
      {list.length ? (
        <>
          <VenueList venues={visibleVenues} />
          {pages > 1 && (
            <Pagination page={currentPage} pages={pages} onChange={setPage} />
          )}
        </>
      ) : (
        <EmptyState text="Không có sân phù hợp. Thử đổi môn hoặc từ khoá." />
      )}
    </div>
  );
}
