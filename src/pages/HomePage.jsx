import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Compass,
  LayoutGrid,
  CalendarClock,
  Layers,
  Sparkles,
  Clock,
  FolderOpen,
} from 'lucide-react';
import { PLATFORMS } from '../data/platforms';
import { MAIN_CATEGORIES } from '../data/categories';
import {
  ALL_PLATFORMS,
  TOTAL_SUBCATEGORIES,
  getPlatformsForCategory,
} from '../data/catalog';
import { usePortal } from '../context/PortalContext';
import { useSchedule } from '../context/ScheduleContext';
import CategoryIcon from '../components/CategoryIcon';
import PlatformCard from '../components/PlatformCard';
import './HomePage.css';

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { myPortalIds } = usePortal();
  const { stats } = useSchedule();

  const androidCount = useMemo(
    () => ALL_PLATFORMS.filter((p) => Boolean(p.playStoreUrl)).length,
    []
  );

  const popularPlatforms = useMemo(
    () => PLATFORMS.filter((p) => p.popular).slice(0, 6),
    []
  );

  const recentPlatforms = useMemo(
    () => [...PLATFORMS].sort((a, b) => b.addedOrder - a.addedOrder).slice(0, 6),
    []
  );

  const hubCards = useMemo(
    () =>
      MAIN_CATEGORIES.map((cat) => ({
        ...cat,
        platformCount: getPlatformsForCategory(cat).length,
      })),
    []
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <div className="home-page page-enter">
      {/* Welcome Hero Section */}
      <section className="hero-banner" aria-labelledby="hero-heading">
        <div className="hero-banner__content">
          <div className="hero-banner__eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            10 Career Hubs · {TOTAL_SUBCATEGORIES} Subcategories
          </div>
          <h1 id="hero-heading" className="hero-banner__title">
            Welcome to <span>TechPath</span>
            <br />
            Your Job &amp; Career Hub
          </h1>
          <p className="hero-banner__subtitle">
            Explore {ALL_PLATFORMS.length} verified platforms across job search, AI tools, coding
            editors, DSA practice, learning docs, projects, resumes, interviews, aptitude, and
            English communication—organized in one clean workspace.
          </p>

          <form className="hero-search" onSubmit={handleSearchSubmit} role="search">
            <label htmlFor="home-platform-search" className="sr-only">
              Search categories, subcategories, or platforms
            </label>
            <Search size={19} className="hero-search__icon" aria-hidden="true" />
            <input
              id="home-platform-search"
              type="search"
              className="hero-search__input"
              placeholder="Search ChatGPT, LeetCode, VS Code, LinkedIn, Resume, SQL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn-primary hero-search__btn">
              Search
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>

          <div className="hero-banner__quick-actions">
            <Link to="/platforms" className="btn hero-cta-secondary">
              <Compass size={16} aria-hidden="true" />
              Job Platforms (36)
            </Link>
            <Link to="/my-portal" className="btn hero-cta-ghost">
              <LayoutGrid size={16} aria-hidden="true" />
              Open My Portal ({myPortalIds.length})
            </Link>
          </div>
        </div>

        <div className="hero-banner__decor" aria-hidden="true">
          <div className="hero-decor-card">
            <span className="hero-decor-dot hero-decor-dot--blue" />
            <div>
              <strong>{MAIN_CATEGORIES.length} Main Categories</strong>
              <small>{TOTAL_SUBCATEGORIES} structured subcategories</small>
            </div>
          </div>
          <div className="hero-decor-card">
            <span className="hero-decor-dot hero-decor-dot--green" />
            <div>
              <strong>{ALL_PLATFORMS.length} Platforms</strong>
              <small>{androidCount} with Android apps</small>
            </div>
          </div>
          <div className="hero-decor-card">
            <span className="hero-decor-dot hero-decor-dot--sky" />
            <div>
              <strong>Saved Locally</strong>
              <small>My Portal &amp; Schedule persist</small>
            </div>
          </div>
        </div>
      </section>

      {/* All 10 Main Categories — Front & Center */}
      <section className="dashboard-section" aria-labelledby="all-categories-heading">
        <div className="section-header section-header--centered">
          <div>
            <h2 id="all-categories-heading" className="section-title">
              All 10 Career Categories
            </h2>
            <p className="section-subtitle">
              Tap any category below to explore its simple, student-friendly subcategories and verified tools.
            </p>
          </div>
        </div>

        <div className="hub-grid">
          {hubCards.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="hub-card"
            >
              <div className="hub-card__top">
                <span className={`hub-card__icon accent-icon--${cat.accent}`}>
                  <CategoryIcon name={cat.icon} size={22} />
                </span>
                <span className={`hub-card__num accent-tag--${cat.accent}`}>
                  Cat {cat.number}
                </span>
              </div>
              <h3 className="hub-card__title">{cat.name}</h3>
              <p className="hub-card__desc">{cat.description}</p>
              <div className="hub-card__footer">
                <span>
                  {cat.subcategories.length} subcategories · {cat.platformCount} tools
                </span>
                <ArrowRight size={15} className="hub-card__arrow" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats Grid */}
      <section className="stats-grid" aria-label="Directory summary">
        <Link to="/search" className="stat-card">
          <div className="stat-card__icon stat-card__icon--blue" aria-hidden="true">
            <Layers size={22} />
          </div>
          <div className="stat-card__body">
            <span className="stat-card__label">Total Platforms</span>
            <strong className="stat-card__value">{ALL_PLATFORMS.length}</strong>
            <span className="stat-card__hint">Across 10 categories</span>
          </div>
        </Link>

        <Link to="/search" className="stat-card">
          <div className="stat-card__icon stat-card__icon--emerald" aria-hidden="true">
            <FolderOpen size={22} />
          </div>
          <div className="stat-card__body">
            <span className="stat-card__label">Subcategories</span>
            <strong className="stat-card__value">{TOTAL_SUBCATEGORIES}</strong>
            <span className="stat-card__hint">Across 10 categories</span>
          </div>
        </Link>

        <Link to="/my-portal" className="stat-card">
          <div className="stat-card__icon stat-card__icon--navy" aria-hidden="true">
            <LayoutGrid size={22} />
          </div>
          <div className="stat-card__body">
            <span className="stat-card__label">My Portal</span>
            <strong className="stat-card__value">{myPortalIds.length}</strong>
            <span className="stat-card__hint">
              {myPortalIds.length === 0 ? 'Add your go-to sites' : 'Saved in your hub'}
            </span>
          </div>
        </Link>

        <Link to="/schedule" className="stat-card">
          <div className="stat-card__icon stat-card__icon--blue" aria-hidden="true">
            <CalendarClock size={22} />
          </div>
          <div className="stat-card__body">
            <span className="stat-card__label">My Schedule</span>
            <strong className="stat-card__value">{stats.pending}</strong>
            <span className="stat-card__hint">
              {stats.total === 0
                ? 'Schedule learning tasks'
                : `${stats.completed} done · ${stats.completionRate}%`}
            </span>
          </div>
        </Link>
      </section>

      {/* Popular Job Platforms (Category 1 preserved) */}
      <section className="dashboard-section" aria-labelledby="popular-heading">
        <div className="section-header">
          <div>
            <h2 id="popular-heading" className="section-title">
              Popular Job Platforms
            </h2>
            <p className="section-subtitle">
              Most widely used career networks from Category 1 — Job &amp; Career Platforms.
            </p>
          </div>
          <Link to="/platforms?sort=popular" className="section-link">
            Explore all {PLATFORMS.length}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="cards-grid">
          {popularPlatforms.map((platform) => (
            <PlatformCard key={platform.id} platform={platform} />
          ))}
        </div>
      </section>

      {/* Recently Added Platforms */}
      <section className="dashboard-section" aria-labelledby="recent-heading">
        <div className="section-header">
          <div>
            <h2 id="recent-heading" className="section-title section-title--with-icon">
              <Clock size={20} aria-hidden="true" />
              Recently Added Job Platforms
            </h2>
            <p className="section-subtitle">
              Fresh additions to keep your career toolkit modern and competitive.
            </p>
          </div>
          <Link to="/platforms?sort=recent" className="section-link">
            Sort by newest
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="cards-grid">
          {recentPlatforms.map((platform) => (
            <PlatformCard key={platform.id} platform={platform} />
          ))}
        </div>
      </section>
    </div>
  );
}
