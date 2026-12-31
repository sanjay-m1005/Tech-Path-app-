import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Search,
  X,
  SlidersHorizontal,
  Smartphone,
  RotateCcw,
  Compass,
  LayoutGrid,
} from 'lucide-react';
import { getSubcategory, getPlatformsForSubcategory } from '../data/catalog';
import { usePortal } from '../context/PortalContext';
import SubcategoryIcon from '../components/SubcategoryIcon';
import PlatformCard from '../components/PlatformCard';
import EmptyState from '../components/EmptyState';
import './CategoryPage.css';

export default function SubcategoryPage() {
  const { categorySlug, subcategorySlug } = useParams();
  const data = getSubcategory(categorySlug, subcategorySlug);
  const { myPortalIds } = usePortal();

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [androidOnly, setAndroidOnly] = useState(false);

  const allPlatforms = useMemo(
    () => (data ? getPlatformsForSubcategory(data.subcategory) : []),
    [data]
  );

  const filteredPlatforms = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = allPlatforms.filter((p) => {
      if (androidOnly && !p.playStoreUrl) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.region.toLowerCase().includes(q)
        );
      }
      return true;
    });

    list = [...list];
    switch (sortBy) {
      case 'alpha-desc':
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'alpha-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'popular':
      default:
        list.sort((a, b) => Number(b.popular) - Number(a.popular) || a.name.localeCompare(b.name));
        break;
    }
    return list;
  }, [allPlatforms, query, sortBy, androidOnly]);

  if (!data) {
    return (
      <EmptyState
        icon={Compass}
        title="Subcategory not found"
        description="This subcategory does not exist in TechPath. Return home or browse our 10 main categories."
        actions={
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
        }
      />
    );
  }

  const { category, subcategory, index, prevSubcategory, nextSubcategory } = data;
  const hasActiveFilters = query.trim() !== '' || androidOnly || sortBy !== 'popular';

  const resetFilters = () => {
    setQuery('');
    setAndroidOnly(false);
    setSortBy('popular');
  };

  return (
    <div className="category-page page-enter">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to={category.route}>
          {category.number}. {category.shortName}
        </Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="breadcrumb__current">{subcategory.name}</span>
      </nav>

      <Link
        to={category.slug === 'job-career-platforms' ? '/category/job-career-platforms' : category.route}
        className="back-link"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to {category.name}
      </Link>

      {/* Header */}
      <header className="page-header">
        <div className="page-header__text">
          <span className="page-header__eyebrow">
            <SubcategoryIcon name={subcategory.icon || category.icon} size={14} />
            {category.name} · #{index + 1} of {category.subcategories.length}
          </span>
          <h1 className="page-header__title">{subcategory.name}</h1>
          <p className="page-header__subtitle">{subcategory.description}</p>
        </div>

        <Link to="/my-portal" className="btn btn-navy page-header__cta">
          <LayoutGrid size={16} aria-hidden="true" />
          My Portal ({myPortalIds.length})
        </Link>
      </header>

      {/* Search, Sort & Filter Toolbar */}
      <section className="filter-panel" aria-label="Search and filter platforms">
        <div className="filter-panel__top">
          <div className="search-field">
            <label htmlFor="subcat-search" className="sr-only">
              Search platforms in {subcategory.name}
            </label>
            <Search size={18} className="search-field__icon" aria-hidden="true" />
            <input
              id="subcat-search"
              type="search"
              className="search-field__input"
              placeholder={`Search platforms in ${subcategory.name}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setQuery('')}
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
              onClick={() => setAndroidOnly((prev) => !prev)}
              aria-pressed={androidOnly}
            >
              <Smartphone size={15} aria-hidden="true" />
              Android App Only
            </button>

            <div className="sort-control">
              <SlidersHorizontal size={15} className="sort-control__icon" aria-hidden="true" />
              <label htmlFor="subcat-sort" className="sr-only">
                Sort platforms
              </label>
              <select
                id="subcat-sort"
                className="sort-control__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="popular">Sort: Popular First</option>
                <option value="alpha-asc">Sort: A to Z</option>
                <option value="alpha-desc">Sort: Z to A</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Results Summary */}
      <div className="results-bar">
        <p className="results-bar__text" role="status" aria-live="polite">
          Showing <strong>{filteredPlatforms.length}</strong> of{' '}
          <strong>{allPlatforms.length}</strong>{' '}
          {allPlatforms.length === 1 ? 'platform' : 'platforms'}
        </p>

        {hasActiveFilters && (
          <button type="button" className="btn-reset" onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Platform Grid */}
      {filteredPlatforms.length > 0 ? (
        <div className="cards-grid">
          {filteredPlatforms.map((platform) => (
            <PlatformCard
              key={platform.id}
              platform={platform}
              contextTag={subcategory.name}
              scheduleContext={{ categorySlug: category.slug, subcategorySlug: subcategory.slug }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No matching platforms found"
          description="Try clearing your search or turning off the Android App filter to see all platforms in this subcategory."
          actions={
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              <RotateCcw size={16} aria-hidden="true" />
              Reset Filters
            </button>
          }
        />
      )}

      {/* Prev / Next Subcategory */}
      <nav className="adjacent-nav" aria-label="Adjacent subcategories">
        {prevSubcategory ? (
          <Link
            to={`/category/${category.slug}/${prevSubcategory.slug}`}
            className="adjacent-nav__card"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <div>
              <small>Previous Subcategory</small>
              <strong>{prevSubcategory.name}</strong>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextSubcategory && (
          <Link
            to={`/category/${category.slug}/${nextSubcategory.slug}`}
            className="adjacent-nav__card adjacent-nav__card--next"
          >
            <div>
              <small>Next Subcategory</small>
              <strong>{nextSubcategory.name}</strong>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
