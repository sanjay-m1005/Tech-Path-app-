import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X, SlidersHorizontal, Smartphone, RotateCcw, Compass, LayoutGrid } from 'lucide-react';
import { PLATFORMS, CATEGORIES } from '../data/platforms';
import { usePortal } from '../context/PortalContext';
import PlatformCard from '../components/PlatformCard';
import EmptyState from '../components/EmptyState';
import './PlatformsPage.css';

export default function PlatformsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { myPortalIds } = usePortal();

  const query = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || 'All';
  const sortBy = searchParams.get('sort') || 'alpha-asc';
  const androidOnly = searchParams.get('android') === 'true';

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (
        value === '' ||
        value === null ||
        value === undefined ||
        (key === 'category' && value === 'All') ||
        (key === 'sort' && value === 'alpha-asc') ||
        (key === 'android' && value === false)
      ) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const categoryCounts = useMemo(() => {
    const counts = { All: PLATFORMS.length };
    CATEGORIES.filter((c) => c.id !== 'All').forEach((cat) => {
      counts[cat.id] = PLATFORMS.filter((p) => p.categories.includes(cat.id)).length;
    });
    return counts;
  }, []);

  const filteredPlatforms = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    let list = PLATFORMS.filter((platform) => {
      if (selectedCategory !== 'All' && !platform.categories.includes(selectedCategory)) {
        return false;
      }
      if (androidOnly && !platform.playStoreUrl) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = [
          platform.name,
          platform.description,
          platform.region,
          ...platform.categories,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case 'alpha-desc':
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'popular':
        list.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
        break;
      case 'recent':
        list.sort((a, b) => b.addedOrder - a.addedOrder);
        break;
      case 'alpha-asc':
      default:
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return list;
  }, [query, selectedCategory, sortBy, androidOnly]);

  const hasActiveFilters =
    query.trim() !== '' || selectedCategory !== 'All' || sortBy !== 'alpha-asc' || androidOnly;

  return (
    <div className="platforms-page page-enter">
      <header className="page-header">
        <div className="page-header__text">
          <span className="page-header__eyebrow">
            <Compass size={14} aria-hidden="true" />
            Verified Directory
          </span>
          <h1 className="page-header__title">Job &amp; Career Platforms</h1>
          <p className="page-header__subtitle">
            Browse all {PLATFORMS.length} career platforms across general, startup, remote,
            internship, and freelance categories—zero duplicates.
          </p>
        </div>

        <Link to="/my-portal" className="btn btn-navy page-header__cta">
          <LayoutGrid size={16} aria-hidden="true" />
          My Portal ({myPortalIds.length})
        </Link>
      </header>

      {/* Search, Filter & Sort Toolbar */}
      <section className="filter-panel" aria-label="Search and filter platforms">
        <div className="filter-panel__top">
          <div className="search-field">
            <label htmlFor="platforms-search" className="sr-only">
              Search by platform name
            </label>
            <Search size={18} className="search-field__icon" aria-hidden="true" />
            <input
              id="platforms-search"
              type="search"
              className="search-field__input"
              placeholder="Search by platform name, category, or region..."
              value={query}
              onChange={(e) => updateParams({ q: e.target.value })}
            />
            {query && (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => updateParams({ q: '' })}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filter-controls">
            <button
              type="button"
              className={`toggle-chip ${androidOnly ? 'toggle-chip--active' : ''}`}
              onClick={() => updateParams({ android: !androidOnly })}
              aria-pressed={androidOnly}
            >
              <Smartphone size={15} aria-hidden="true" />
              Android App Only
            </button>

            <div className="sort-control">
              <SlidersHorizontal size={15} className="sort-control__icon" aria-hidden="true" />
              <label htmlFor="platforms-sort" className="sr-only">
                Sort platforms
              </label>
              <select
                id="platforms-sort"
                className="sort-control__select"
                value={sortBy}
                onChange={(e) => updateParams({ sort: e.target.value })}
              >
                <option value="alpha-asc">Sort: A to Z</option>
                <option value="alpha-desc">Sort: Z to A</option>
                <option value="popular">Sort: Popular First</option>
                <option value="recent">Sort: Recently Added</option>
              </select>
            </div>
          </div>
        </div>

        <div className="category-pills" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`category-pill ${active ? 'category-pill--active' : ''}`}
                onClick={() => updateParams({ category: cat.id })}
                aria-pressed={active}
              >
                <span>{cat.shortLabel}</span>
                <span className="category-pill__count">{categoryCounts[cat.id]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Bar */}
      <div className="results-bar">
        <p className="results-bar__text" role="status" aria-live="polite">
          Showing <strong>{filteredPlatforms.length}</strong> of{' '}
          <strong>{PLATFORMS.length}</strong> platforms
          {selectedCategory !== 'All' && (
            <>
              {' '}
              in <strong>{selectedCategory}</strong>
            </>
          )}
          {query.trim() && (
            <>
              {' '}
              matching <strong>“{query.trim()}”</strong>
            </>
          )}
        </p>

        {hasActiveFilters && (
          <button type="button" className="btn-reset" onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Platform Grid or Empty State */}
      {filteredPlatforms.length > 0 ? (
        <div className="cards-grid">
          {filteredPlatforms.map((platform) => (
            <PlatformCard key={platform.id} platform={platform} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No matching platforms found"
          description="We couldn’t find any job platforms matching your current search or filters. Try a different keyword or reset all filters to view the full directory."
          actions={
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              <RotateCcw size={16} aria-hidden="true" />
              Show All Platforms
            </button>
          }
        />
      )}
    </div>
  );
}
