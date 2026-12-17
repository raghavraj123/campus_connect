export default function StatsCard({ label, value, subtext = '', icon = null }) {
  return (
    <div className="stats-card">
      <div>
        <div className="stats-label">{label}</div>
        <div className="stats-value">{value}</div>
        {subtext && <div className="stats-sub">{subtext}</div>}
      </div>
      {icon && <div className="stats-icon">{icon}</div>}
    </div>
  );
}

