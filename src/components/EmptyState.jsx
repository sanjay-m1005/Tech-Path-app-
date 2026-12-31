export default function EmptyState({ icon: Icon, title, description, actions }) {
  return (
    <div className="empty-state" role="status">
      {Icon && (
        <div className="empty-state-icon" aria-hidden="true">
          <Icon size={28} />
        </div>
      )}
      <h3>{title}</h3>
      <p>{description}</p>
      {actions && <div className="empty-state-actions">{actions}</div>}
    </div>
  );
}
