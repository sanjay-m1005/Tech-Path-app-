import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Search, Trash2, X, ShieldCheck, Plus } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getPlatformDisplayCategory } from '../data/catalog';
import { MAIN_CATEGORIES, MAIN_CATEGORY_MAP } from '../data/categories';
import CategoryIcon from '../components/CategoryIcon';
import PortalCard from '../components/PortalCard';
import EmptyState from '../components/EmptyState';
import './MyPortalPage.css';

export default function MyPortalPage() {
  const { myPortalPlatforms, clearPortal } = usePortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const presentCategories = useMemo(() => {
    const counts = new Map();
    for (const p of myPortalPlatforms) {
      const slug = p.mainCategorySlug || 'job-career-platforms';
      counts.set(slug, (counts.get(slug) || 0) + 1);
    }
    return MAIN_CATEGORIES.filter((cat) => counts.has(cat.slug)).map((cat) => ({
      slug: cat.slug,
      number: cat.number,
      name: cat.name,
      shortName: cat.shortName,
      icon: cat.icon,
      accent: cat.accent,
      route: cat.route,
      count: counts.get(cat.slug),
    }));
  }, [myPortalPlatforms]);

  // Group filtered platforms into neat separate category sections (Cat 1 -> Cat 10)
  const groupedSections = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const byCat = new Map();

    for (const p of myPortalPlatforms) {
      const slug = p.mainCategorySlug || 'job-career-platforms';
      if (selectedCat !== 'all' && slug !== selectedCat) continue;
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          getPlatformDisplayCategory(p).toLowerCase().includes(q) ||
          (MAIN_CATEGORY_MAP[slug]?.name || '').toLowerCase().includes(q) ||
          p.region.toLowerCase().includes(q);
        if (!matches) continue;
      }
      if (!byCat.has(slug)) byCat.set(slug, []);
      byCat.get(slug).push(p);
    }

    return MAIN_CATEGORIES.filter((cat) => byCat.has(cat.slug)).map((cat) => ({
      category: cat,
      platforms: byCat.get(cat.slug),
    }));
  }, [myPortalPlatforms, searchTerm, selectedCat]);

  const visibleCount = groupedSections.reduce((sum, s) => sum + s.platforms.length, 0);

  const handleConfirmClear = () => {
    clearPortal();
    setConfirmClear(false);
    setSearchTerm('');
    setSelectedCat('all');
  };

  return (
    <div className="my-portal-page page-enter">
      <header className="page-header">
        <div className="page-header__text">
          <span className="page-header__eyebrow">
            <LayoutGrid size={14} aria-hidden="true" />
            Personal Workspace
          </span>
          <h1 className="page-header__title">My Portal</h1>
          <p className="page-header__subtitle">
            Your saved platforms are neatly grouped into separate category sections—Job Platforms,
            AI Tools, Code Editors, and more—for clean, instant access.
          </p>
        </div>

        <div className="portal-header-actions">
          <Link to="/search" className="btn btn-primary">
            <Search size={16} aria-hidden="true" />
            Add More Platforms
          </Link>
          {myPortalPlatforms.length > 0 && !confirmClear && (
            <button
              type="button"
              className="btn btn-danger-outline"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={15} aria-hidden="true" />
              Clear All
            </button>
          )}
        </div>
      </header>

      {/* LocalStorage Status Strip */}
      <div className="portal-info-bar">
        <div className="portal-info-bar__stat">
          <strong>{myPortalPlatforms.length}</strong>{' '}
          {myPortalPlatforms.length === 1 ? 'platform saved' : 'platforms saved'} across{' '}
          <strong>{presentCategories.length}</strong>{' '}
          {presentCategories.length === 1 ? 'section' : 'sections'}
        </div>
        <div className="portal-info-bar__note">
          <ShieldCheck size={16} aria-hidden="true" />
          Automatically saved in your browser using LocalStorage
        </div>
      </div>

      {/* Inline Clear Confirmation */}
      {confirmClear && (
        <div className="confirm-banner" role="alertdialog" aria-labelledby="clear-portal-title">
          <div>
            <strong id="clear-portal-title">Clear all platforms from My Portal?</strong>
            <p>This removes all {myPortalPlatforms.length} selected platforms from your workspace.</p>
          </div>
          <div className="confirm-banner__actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setConfirmClear(false)}
            >
              Cancel
            </button>
            <button type="button" className="btn btn-danger-solid" onClick={handleConfirmClear}>
              Yes, Clear All
            </button>
          </div>
        </div>
      )}

      {/* Category Filter Pills (shown when 2+ categories saved) */}
      {presentCategories.length >= 2 && (
        <div className="search-tabs" role="group" aria-label="Filter saved platforms by category">
          <button
            type="button"
            className={`category-pill ${selectedCat === 'all' ? 'category-pill--active' : ''}`}
            onClick={() => setSelectedCat('all')}
          >
            <span>All Sections</span>
            <span className="category-pill__count">{myPortalPlatforms.length}</span>
          </button>
          {presentCategories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`category-pill ${selectedCat === cat.slug ? 'category-pill--active' : ''}`}
              onClick={() => setSelectedCat(cat.slug)}
            >
              <span>{cat.shortName}</span>
              <span className="category-pill__count">{cat.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Search within My Portal (shown when 3+ saved) */}
      {myPortalPlatforms.length >= 3 && (
        <div className="saved-search-bar">
          <div className="search-field">
            <label htmlFor="portal-search" className="sr-only">
              Filter My Portal platforms
            </label>
            <Search size={18} className="search-field__icon" aria-hidden="true" />
            <input
              id="portal-search"
              type="search"
              className="search-field__input"
              placeholder="Filter your saved portal platforms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="search-field__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear filter"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content — Grouped Category Sections */}
      {myPortalPlatforms.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Your Portal is empty"
          description="Start building your personal hub by clicking “Add to My Portal” on any platform card across all 10 categories. Each category will automatically get its own neat section here."
          actions={
            <>
              <Link to="/" className="btn btn-primary">
                Explore All 10 Categories
              </Link>
              <Link to="/platforms" className="btn btn-outline">
                Browse Job Platforms
              </Link>
            </>
          }
        />
      ) : visibleCount === 0 ? (
        <EmptyState
          icon={Search}
          title="No saved platforms match your filters"
          description="Clear the search or category filter to view all sections saved in My Portal."
          actions={
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setSearchTerm('');
                setSelectedCat('all');
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="portal-sections">
          {groupedSections.map(({ category, platforms }) => (
            <section
              key={category.slug}
              className={`portal-section portal-section--${category.accent}`}
              aria-labelledby={`portal-sec-${category.slug}`}
            >
              <div className="portal-section__header">
                <div className="portal-section__title-wrap">
                  <span className={`portal-section__icon accent-icon--${category.accent}`}>
                    <CategoryIcon name={category.icon} size={20} />
                  </span>
                  <div>
                    <h2 id={`portal-sec-${category.slug}`} className="portal-section__title">
                      {category.number}. {category.name}
                    </h2>
                    <span className="portal-section__meta">
                      {platforms.length} {platforms.length === 1 ? 'platform' : 'platforms'} selected
                    </span>
                  </div>
                </div>

                <Link
                  to={category.route}
                  className="portal-section__add-link"
                  aria-label={`Add more platforms to ${category.name}`}
                >
                  <Plus size={15} aria-hidden="true" />
                  Add more
                </Link>
              </div>

              <div className="cards-grid portal-section__grid">
                {platforms.map((platform) => (
                  <PortalCard key={platform.id} platform={platform} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
