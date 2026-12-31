import './BrandLogo.css';

export default function BrandLogo({ variant = 'light', compact = false }) {
  return (
    <div className={`brand-logo brand-logo--${variant}`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect
            width="40"
            height="40"
            rx="10"
            fill={variant === 'dark' ? '#1E3A5F' : '#0B1F3A'}
          />
          <path
            d="M11 13.5H24.5C26.433 13.5 28 15.067 28 17C28 18.933 26.433 20.5 24.5 20.5H15.5C13.567 20.5 12 22.067 12 24C12 25.933 13.567 27.5 15.5 27.5H26"
            stroke="#38BDF8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M24 23.5L28.5 27.5L24 31.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="13.5" r="2.6" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="brand-text">
        <span className="brand-name">
          Tech<span>Path</span>
        </span>
        {!compact && <span className="brand-tagline">Job &amp; Career Hub</span>}
      </span>
    </div>
  );
}
