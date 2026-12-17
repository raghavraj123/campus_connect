export default function ErrorMessage({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          style={{ border: 'none', background: 'transparent', color: 'inherit', fontWeight: 700 }}
          aria-label="Dismiss error"
        >
          ×
        </button>
      )}
    </div>
  );
}

