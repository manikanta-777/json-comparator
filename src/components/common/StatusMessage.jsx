export default function StatusMessage({ variant, children, icon }) {
  return (
    <div className={`status status-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      {icon !== false && (
        <span className="status-icon" aria-hidden="true">
          {variant === 'error' ? '!' : variant === 'success' ? '✓' : 'i'}
        </span>
      )}
      <span className="status-text">{children}</span>
    </div>
  );
}
