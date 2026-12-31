import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Search,
  X,
  LayoutGrid,
  Compass,
  FolderOpen,
  RotateCcw,
} from 'lucide-react';
import {
  getCategoryBySlug,
  getPlatformsForCategory,
  getPlatformsForSubcategory,
} from '../data/catalog';
import { MAIN_CATEGORIES } from '../data/categories';
import CategoryIcon from '../components/CategoryIcon';
import SubcategoryIcon from '../components/SubcategoryIcon';
import PlatformCard from '../components/PlatformCard';
import PlatformLogo from '../components/PlatformLogo';
import EmptyState from '../components/EmptyState';
import './CategoryPage.css';

export default function CategoryPage() {
  const { categorySlug } = useParams();
  const category = getCategoryBySlug(categorySlug);

  const [viewMode, setViewMode] = useState('subcategories');
  const [searchTerm, setSearchTerm] = useState('');

  const allCategoryPlatforms = useMemo(
    () => (category ? getPlatformsForCategory(category) : []),
    [category]
  );

  const filteredSubcategories = useMemo(() => {
    if (!category) return [];
    const q = searchTerm.trim().toLowerCase();
    return category.subcategories
      .map((sub, idx) => ({
        sub,
        number: idx + 1,
        platforms: getPlatformsForSubcategory(sub),
      }))
      .filter(({ sub, platforms }) => {
        if (!q) return true;
        return (
          sub.name.toLowerCase().includes(q) ||
          sub.description.toLowerCase().includes(q) ||
          platforms.some((p) => p.name.toLowerCase().includes(q))
        );
      });
  }, [category, searchTerm]);

  const filteredPlatforms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = q
      ? allCategoryPlatforms.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        )
      : allCategoryPlatforms;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [allCategoryPlatforms, searchTerm]);

  if (!category) {
    return (
      <EmptyState
        icon={Compass}
        title="Category not found"
        description="We couldn’t find that TechPath category. Head back to Home to explore all 10 career hubs."
        actions={
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
        }
      />
    );
  }

  const catIndex = MAIN_CATEGORIES.findIndex((c) => c.slug === category.slug);
  const prevCat = catIndex > 0 ? MAIN_CATEGORIES[catIndex - 1] : null;
  const nextCat = catIndex < MAIN_CATEGORIES.length - 1 ? MAIN_CATEGORIES[catIndex + 1] : null;

  return (
    <div className="category-page page-enter">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="breadcrumb__current">
          Category {category.number}: {category.name}
        </span>
      </nav>

      {/* Category Hero */}
      <section className={`cat-hero cat-hero--${category.accent}`}>
        <div className="cat-hero__main">
          <div className={`cat-hero__icon accent-icon--${category.accent}`}>
            <CategoryIcon name={category.icon} size={28} />
          </div>
          <div className="cat-hero__text">
            <span className="cat-hero__badge">Category {category.number} of 10</span>
            <h1 className="cat-hero__title">{category.name}</h1>
            <p className="cat-hero__desc">{category.description}</p>
          </div>
        </div>

        <div className="cat-hero__stats">
          <div className="cat-hero__stat">
            <strong>{category.subcategories.length}</strong>
            <span>Subcategories</span>
          </div>
          <div className="cat-hero__stat">
            <strong>{allCategoryPlatforms.length}</strong>
            <span>Platforms</span>
          </div>
        </div>
      </section>

      {/* Controls Bar */}
      <div className="cat-toolbar">
        <div className="search-field cat-toolbar__search">
          <label htmlFor="category-search" className="sr-only">
            Search subcategories or platforms in {category.name}
          </label>
          <Search size={18} className="search-field__icon" aria-hidden="true" />
          <input
            id="category-search"
            type="search"
            className="search-field__input"
            placeholder={
              viewMode === 'subcategories'
                ? `Search ${category.subcategories.length} subcategories or tools in ${category.shortName}...`
                : `Search ${allCategoryPlatforms.length} platforms in ${category.shortName}...`
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="search-field__clear"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="view-switch" role="tablist" aria-label="View mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'subcategories'}
            className={`view-switch__btn ${
              viewMode === 'subcategories' ? 'view-switch__btn--active' : ''
            }`}
            onClick={() => setViewMode('subcategories')}
          >
            <FolderOpen size={15} aria-hidden="true" />
            Subcategories ({category.subcategories.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'platforms'}
            className={`view-switch__btn ${
              viewMode === 'platforms' ? 'view-switch__btn--active' : ''
            }`}
            onClick={() => setViewMode('platforms')}
          >
            <LayoutGrid size={15} aria-hidden="true" />
            All Platforms ({allCategoryPlatforms.length})
          </button>
        </div>
      </div>

      {/* Category 1 full directory shortcut */}
      {category.slug === 'job-career-platforms' && (
        <div className="cat-notice">
          <p>
            Looking for the full filterable directory of all 36 Job &amp; Career Platforms with
            multi-category tags?
          </p>
          <Link to="/platforms" className="btn btn-primary">
            Open Full Directory
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Subcategories View */}
      {viewMode === 'subcategories' ? (
        filteredSubcategories.length > 0 ? (
          <div className="subcat-grid">
            {filteredSubcategories.map(({ sub, number, platforms }) => (
              <Link
                key={sub.slug}
                to={`/category/${category.slug}/${sub.slug}`}
                className="subcat-card"
              >
                <div className="subcat-card__top">
                  <div className="subcat-card__icon-wrap">
                    <span className={`subcat-card__icon accent-icon--${category.accent}`}>
                      <SubcategoryIcon name={sub.icon} size={19} />
                    </span>
                    <span className={`subcat-card__num accent-tag--${category.accent}`}>
                      {String(number).padStart(2, '0')}
                    </span>
                  </div>
                  <span className="subcat-card__count">
                    {platforms.length} {platforms.length === 1 ? 'platform' : 'platforms'}
                  </span>
                </div>

                <h2 className="subcat-card__title">{sub.name}</h2>
                <p className="subcat-card__desc">{sub.description}</p>

                <div className="subcat-card__footer">
                  <div className="subcat-card__logos" aria-hidden="true">
                    {platforms.slice(0, 4).map((p) => (
                      <div key={p.id} className="subcat-mini-logo">
                        <PlatformLogo platform={p} size="sm" />
                      </div>
                    ))}
                    {platforms.length > 4 && (
                      <span className="subcat-mini-more">+{platforms.length - 4}</span>
                    )}
                  </div>
                  <span className="subcat-card__cta">
                    Explore
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="No matching subcategories found"
            description={`No subcategories in ${category.name} matched “${searchTerm.trim()}”.`}
            actions={
              <button type="button" className="btn btn-outline" onClick={() => setSearchTerm('')}>
                <RotateCcw size={15} aria-hidden="true" />
                Reset Search
              </button>
            }
          />
        )
      ) : filteredPlatforms.length > 0 ? (
        <div className="cards-grid">
          {filteredPlatforms.map((platform) => (
            <PlatformCard key={platform.id} platform={platform} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title="No matching platforms found"
          description={`No platforms in ${category.name} matched “${searchTerm.trim()}”.`}
          actions={
            <button type="button" className="btn btn-outline" onClick={() => setSearchTerm('')}>
              <RotateCcw size={15} aria-hidden="true" />
              Reset Search
            </button>
          }
        />
      )}

      {/* Adjacent Category Navigation */}
      <nav className="adjacent-nav" aria-label="Adjacent categories">
        {prevCat ? (
          <Link to={prevCat.route} className="adjacent-nav__card">
            <ArrowLeft size={18} aria-hidden="true" />
            <div>
              <small>Previous Category</small>
              <strong>
                {prevCat.number}. {prevCat.name}
              </strong>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextCat && (
          <Link to={nextCat.route} className="adjacent-nav__card adjacent-nav__card--next">
            <div>
              <small>Next Category</small>
              <strong>
                {nextCat.number}. {nextCat.name}
              </strong>
            </div>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
