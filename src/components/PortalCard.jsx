import { ExternalLink, Smartphone, Trash2, Globe } from 'lucide-react';
import PlatformLogo from './PlatformLogo';
import { getPlatformDisplayCategory, getPlatformCategoryAccent } from '../data/catalog';
import { usePortal } from '../context/PortalContext';
import './PortalCard.css';

export default function PortalCard({ platform }) {
  const { removeFromPortal } = usePortal();
  const categoryLabel = getPlatformDisplayCategory(platform);
  const accent = getPlatformCategoryAccent(platform);

  return (
    <article className="portal-card" data-portal-id={platform.id}>
      <div className="portal-card__top">
        <div className="portal-card__identity">
          <PlatformLogo platform={platform} size="lg" />
          <div className="portal-card__title-group">
            <h3 className="portal-card__name">{platform.name}</h3>
            <span className="portal-card__region">
              <Globe size={12} aria-hidden="true" />
              {platform.region}
            </span>
          </div>
        </div>

        <span className={`tag accent-tag--${accent}`}>{categoryLabel}</span>
      </div>

      <div className="portal-card__actions">
        <div className="portal-card__links">
          <a
            href={platform.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary portal-card__link-btn"
            aria-label={`Open ${platform.name} Website (opens in a new tab)`}
          >
            <ExternalLink size={15} aria-hidden="true" />
            Website
          </a>

          {platform.playStoreUrl && (
            <a
              href={platform.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-soft-blue portal-card__link-btn"
              aria-label={`Open ${platform.name} Play Store app (opens in a new tab)`}
            >
              <Smartphone size={15} aria-hidden="true" />
              Play Store
            </a>
          )}
        </div>

        <button
          type="button"
          className="btn btn-danger-outline portal-card__remove-btn"
          onClick={() => removeFromPortal(platform.id)}
          aria-label={`Remove ${platform.name} from My Portal`}
        >
          <Trash2 size={15} aria-hidden="true" />
          Remove from My Portal
        </button>
      </div>
    </article>
  );
}
