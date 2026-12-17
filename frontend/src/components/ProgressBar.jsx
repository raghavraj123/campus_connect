export default function ProgressBar({
  value = 0,
  max = 100,
  labelLeft = '',
  labelRight = '',
  tone = 'primary',
}) {
  const safeMax = Math.max(1, Number(max) || 1);
  const percent = Math.min(100, Math.max(0, Math.round((Number(value) / safeMax) * 100)));

  return (
    <div className="progress-wrap">
      {(labelLeft || labelRight) && (
        <div className="progress-header">
          <span>{labelLeft}</span>
          <strong>{labelRight}</strong>
        </div>
      )}
      <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`progress-fill ${tone !== 'primary' ? tone : ''}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

