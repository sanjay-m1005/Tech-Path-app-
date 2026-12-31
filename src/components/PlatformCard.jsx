import { ExternalLink, CalendarPlus, Plus, Check, Smartphone, Globe } from 'lucide-react';
import PlatformLogo from './PlatformLogo';
import { CATEGORY_META } from '../data/platforms';
import { getPlatformDisplayCategory, getPlatformCategoryAccent } from '../data/catalog';
import { usePortal } from '../context/PortalContext';
import { useSchedule } from '../context/ScheduleContext';
import './PlatformCard.css';

export default function PlatformCard({ platform, contextTag = null, scheduleContext = null }) {
  const { isInPortal, togglePortal } = usePortal();
  const { openScheduleForPlatform, getPendingCountForPlatform } = useSchedule();
  const added = isInPortal(platform.id);
  const pendingCount = getPendingCountForPlatform(platform.id);
  const hasJobCategories = Array.isArray(platform.categories) && platform.categories.length > 0;
  const fallbackAccent = getPlatformCategoryAccent(platform);
  const fallbackLabel = getPlatformDisplayCategory(platform);

  return (
    <article className="platform-card" data-platform-id={platform.id}>
      <div className="platform-card__header">
        <div className="platform-card__identity">
          <PlatformLogo platform={platform} size="md" />
          <div className="platform-card__title-group">
            <h3 className="platform-card__name">{platform.name}</h3>
            <div className="platform-card__meta">
              <span className="platform-card__region">
                <Globe size={12} aria-hidden="true" />
                {platform.region}
              </span>
              {platform.playStoreUrl && (
                <span className="platform-card__app-badge" title="Android app available on Google Play">
                  <Smartphone size={11} aria-hidden="true" />
                  Android App
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`schedule-card-btn ${pendingCount > 0 ? 'schedule-card-btn--has-tasks' : ''}`}
          onClick={() => openScheduleForPlatform(platform, scheduleContext || {})}
          aria-label={`Schedule learning task on ${platform.name}`}
          title={
            pendingCount > 0
              ? `${pendingCount} pending task${pendingCount > 1 ? 's' : ''} — click to add another`
              : `Schedule a task on ${platform.name}`
          }
        >
          <CalendarPlus size={15} aria-hidden="true" />
          <span>Schedule</span>
          {pendingCount > 0 && <span className="schedule-card-btn__badge">{pendingCount}</span>}
        </button>
      </div>

      <p className="platform-card__desc">{platform.description}</p>

      <div className="platform-card__tags" aria-label="Categories">
        {hasJobCategories ? (
          platform.categories.map((cat) => {
            const meta = CATEGORY_META[cat];
            return (
              <span key={cat} className={`tag ${meta?.tagClass || 'tag-neutral'}`}>
                {meta?.shortLabel || cat}
              </span>
            );
          })
        ) : (
          <span className={`tag accent-tag--${fallbackAccent}`}>{fallbackLabel}</span>
        )}
        {contextTag && <span className="tag tag-neutral">{contextTag}</span>}
      </div>

      <div className="platform-card__footer">
        <div className="platform-card__links">
          <a
            href={platform.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline platform-card__link-btn"
            aria-label={`Visit ${platform.name} Website (opens in a new tab)`}
          >
            <ExternalLink size={15} aria-hidden="true" />
            Website
          </a>

          {platform.playStoreUrl && (
            <a
              href={platform.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-soft-blue platform-card__link-btn"
              aria-label={`Open ${platform.name} on Google Play Store (opens in a new tab)`}
            >
              <Smartphone size={15} aria-hidden="true" />
              Play Store
            </a>
          )}
        </div>

        <button
          type="button"
          className={`btn platform-card__portal-btn ${added ? 'btn-added' : 'btn-navy'}`}
          onClick={() => togglePortal(platform.id)}
          aria-pressed={added}
        >
          {added ? (
            <>
              <Check size={16} aria-hidden="true" />
              Added to My Portal
            </>
          ) : (
            <>
              <Plus size={16} aria-hidden="true" />
              Add to My Portal
            </>
          )}
        </button>
      </div>
    </article>
  );
}
