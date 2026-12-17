import { AwardIcon } from './Icons';
import ProgressBar from './ProgressBar';

export default function BadgeCard({ badge }) {
  return (
    <div className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`}>
      <div className="badge-icon-wrap">
        <AwardIcon size={24} />
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            marginBottom: '0.25rem',
          }}
        >
          <h4 style={{ fontSize: '1rem' }}>{badge.name}</h4>
          <span className={`chip ${badge.unlocked ? 'chip-success' : 'chip-neutral'}`}>
            {badge.unlocked ? 'Unlocked' : 'Locked'}
          </span>
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', marginBottom: '0.6rem' }}>
          {badge.description}
        </p>
        <ProgressBar
          value={badge.current}
          max={badge.target}
          labelLeft="Progress"
          labelRight={`${badge.current} / ${badge.target}`}
          tone={badge.unlocked ? 'success' : 'primary'}
        />
      </div>
    </div>
  );
}

