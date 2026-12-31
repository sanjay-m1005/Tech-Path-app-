import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, X, ArrowRight, FolderOpen, Layers, Compass, RotateCcw } from 'lucide-react';
import { globalSearch, ALL_PLATFORMS, TOTAL_SUBCATEGORIES } from '../data/catalog';
import { MAIN_CATEGORIES } from '../data/categories';
import CategoryIcon from '../components/CategoryIcon';
import PlatformCard from '../components/PlatformCard';
import EmptyState from '../components/EmptyState';
import './SearchPage.css';

const QUICK_SUGGESTIONS = [
  'ChatGPT',
  'VS Code',
  'LeetCode',
  'React',
  'Resume',
  'SQL',
  'Interview',
  'Aptitude',
  'English',
  'LinkedIn',
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [activeTab, setActiveTab] = useState('all');

  const setQuery = (nextVal) => {
    const next = new URLSearchParams(searchParams);
    if (nextVal) {
      next.set('q', nextVal);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const results = useMemo(() => globalSearch(query), [query]);
  const totalMatches =
    results.categories.length + results.subcategories.length + results.platforms.length;

  const showCategories = activeTab === 'all' || activeTab === 'categories';
  const showSubcategories = activeTab === 'all' || activeTab === 'subcategories';
  const showPlatforms = activeTab === 'all' || activeTab === 'platforms';

  return (
    <div className="global-search-page page-enter">
      <header className="page-header">
        <div className="page-header__text">
          <span className="page-header__eyebrow">
            <Search size={14} aria-hidden="true" />
            Global Directory Search
          </span>
          <h1 className="page-header__title">Search All of TechPath</h1>
          <p className="page-header__subtitle">
            Search across {MAIN_CATEGORIES.length} main categories, {TOTAL_SUBCATEGORIES}{' '}
            subcategories, and {ALL_PLATFORMS.length} verified platforms in one place.
          </p>
        </div>
      </header>

      {/* Search Box */}
      <section className="global-search-box" aria-label="Global search">
        <div className="search-field global-search-box__field">
          <label htmlFor="global-search-input" className="sr-only">
            Search categories, subcategories, or platforms
          </label>
          <Search size={20} className="search-field__icon" aria-hidden="true" />
          <input
            id="global-search-input"
            type="search"
            autoFocus
            className="search-field__input global-search-box__input"
            placeholder="Search ChatGPT, React, Resume Builders, SQL, Mock Interviews, LinkedIn..."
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
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="quick-chips" aria-label="Quick search suggestions">
          <span className="quick-chips__label">Popular:</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              className={`quick-chip ${
                query.toLowerCase() === term.toLowerCase() ? 'quick-chip--active' : ''
              }`}
              onClick={() => setQuery(term)}
            >
              {term}
            </button>
          ))}
        </div>
      </section>

      {!query.trim() ? (
        <section className="search-browse-prompt">
          <h2 className="section-title">Browse by Main Category</h2>
          <div className="search-cats-grid">
            {MAIN_CATEGORIES.map((cat) => (
              <Link key={cat.id} to={cat.route} className="search-cat-card">
                <div className={`search-cat-card__icon accent-icon--${cat.accent}`}>
                  <CategoryIcon name={cat.icon} size={20} />
                </div>
                <div className="search-cat-card__body">
                  <strong>
                    {cat.number}. {cat.name}
                  </strong>
                  <span>{cat.subcategories.length} subcategories</span>
                </div>
                <ArrowRight size={16} className="search-cat-card__arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      ) : totalMatches === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matches found across TechPath"
          description={`We couldn’t find any categories, subcategories, or platforms matching “${query.trim()}”. Try a broader keyword.`}
          actions={
            <button type="button" className="btn btn-primary" onClick={() => setQuery('')}>
              <RotateCcw size={16} aria-hidden="true" />
              Clear Search
            </button>
          }
        />
      ) : (
        <>
          {/* Result Tabs */}
          <div className="search-tabs" role="tablist" aria-label="Search result types">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`category-pill ${activeTab === 'all' ? 'category-pill--active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <span>All Results</span>
              <span className="category-pill__count">{totalMatches}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'platforms'}
              className={`category-pill ${
                activeTab === 'platforms' ? 'category-pill--active' : ''
              }`}
              onClick={() => setActiveTab('platforms')}
            >
              <span>Platforms</span>
              <span className="category-pill__count">{results.platforms.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'subcategories'}
              className={`category-pill ${
                activeTab === 'subcategories' ? 'category-pill--active' : ''
              }`}
              onClick={() => setActiveTab('subcategories')}
            >
              <span>Subcategories</span>
              <span className="category-pill__count">{results.subcategories.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'categories'}
              className={`category-pill ${
                activeTab === 'categories' ? 'category-pill--active' : ''
              }`}
              onClick={() => setActiveTab('categories')}
            >
              <span>Categories</span>
              <span className="category-pill__count">{results.categories.length}</span>
            </button>
          </div>

          {/* Matching Main Categories */}
          {showCategories && results.categories.length > 0 && (
            <section className="search-section">
              <h2 className="search-section__title">
                <Layers size={18} aria-hidden="true" />
                Main Categories ({results.categories.length})
              </h2>
              <div className="search-cats-grid">
                {results.categories.map((cat) => (
                  <Link key={cat.id} to={cat.route} className="search-cat-card">
                    <div className={`search-cat-card__icon accent-icon--${cat.accent}`}>
                      <CategoryIcon name={cat.icon} size={20} />
                    </div>
                    <div className="search-cat-card__body">
                      <strong>
                        {cat.number}. {cat.name}
                      </strong>
                      <span>{cat.subcategories.length} subcategories</span>
                    </div>
                    <ArrowRight size={16} className="search-cat-card__arrow" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching Subcategories */}
          {showSubcategories && results.subcategories.length > 0 && (
            <section className="search-section">
              <h2 className="search-section__title">
                <FolderOpen size={18} aria-hidden="true" />
                Subcategories ({results.subcategories.length})
              </h2>
              <div className="search-subs-grid">
                {results.subcategories.map(({ category, subcategory, platformCount }) => (
                  <Link
                    key={`${category.slug}/${subcategory.slug}`}
                    to={`/category/${category.slug}/${subcategory.slug}`}
                    className="search-sub-card"
                  >
                    <div className="search-sub-card__meta">
                      <span className={`tag accent-tag--${category.accent}`}>
                        {category.number}. {category.shortName}
                      </span>
                      <span className="search-sub-card__count">
                        {platformCount} {platformCount === 1 ? 'platform' : 'platforms'}
                      </span>
                    </div>
                    <h3>{subcategory.name}</h3>
                    <p>{subcategory.description}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Matching Platforms */}
          {showPlatforms && results.platforms.length > 0 && (
            <section className="search-section">
              <h2 className="search-section__title">
                <Compass size={18} aria-hidden="true" />
                Platforms ({results.platforms.length})
              </h2>
              <div className="search-platforms-grid">
                {results.platforms.map(({ platform, locations }) => (
                  <div key={platform.id} className="search-platform-item">
                    <PlatformCard platform={platform} />
                    {locations.length > 0 && (
                      <div className="search-platform-locs">
                        <span className="search-platform-locs__label">Found in:</span>
                        {locations.slice(0, 3).map((loc) => (
                          <Link
                            key={`${loc.categorySlug}-${loc.subcategorySlug}`}
                            to={`/category/${loc.categorySlug}/${loc.subcategorySlug}`}
                            className="search-loc-chip"
                          >
                            {loc.categoryShortName} › {loc.subcategoryName}
                          </Link>
                        ))}
                        {locations.length > 3 && (
                          <span className="search-loc-more">+{locations.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
