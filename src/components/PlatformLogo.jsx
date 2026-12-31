import { useState } from 'react';

export default function PlatformLogo({ platform, size = 'md' }) {
  const [hasError, setHasError] = useState(false);

  const sizeClass = `platform-logo platform-logo--${size}`;

  if (hasError || !platform.logo) {
    return (
      <div
        className={`${sizeClass} platform-logo--fallback`}
        style={{ backgroundColor: platform.brandColor || '#1D4ED8' }}
        aria-label={`${platform.name} logo`}
      >
        <span>{platform.initials || platform.name.slice(0, 2).toUpperCase()}</span>
      </div>
    );
  }

  return (
    <div className={sizeClass}>
      <img
        src={platform.logo}
        alt={`${platform.name} logo`}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
