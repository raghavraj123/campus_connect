export default function SuccessMessage({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div className="alert alert-success" role="status">
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          style={{ border: 'none', background: 'transparent', color: 'inherit', fontWeight: 700 }}
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
}

