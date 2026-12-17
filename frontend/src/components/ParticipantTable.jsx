import { formatDate } from '../utils/dateFormatter';
import Button from './Button';

export default function ParticipantTable({
  participants = [],
  updatingId = null,
  onMarkAttendance,
}) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Roll No.</th>
            <th>Course &amp; Branch</th>
            <th>Registered On</th>
            <th>Reg. Status</th>
            <th>Attendance</th>
            <th>Points</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {participants.map((reg) => {
            const student = reg.userId || {};
            const isRegistered = reg.registrationStatus === 'registered';
            const isUpdating = updatingId === reg._id;

            return (
              <tr key={reg._id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{student.name || 'Student'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                    {student.email}
                  </div>
                </td>
                <td>{student.rollNumber || '—'}</td>
                <td>
                  {student.course} {student.branch ? `(${student.branch})` : ''}
                </td>
                <td>{formatDate(reg.registrationDate)}</td>
                <td>
                  <span
                    className={`chip ${
                      isRegistered ? 'chip-primary' : 'chip-neutral'
                    }`}
                  >
                    {reg.registrationStatus}
                  </span>
                </td>
                <td>
                  <span
                    className={`chip ${
                      reg.attendanceStatus === 'present'
                        ? 'chip-success'
                        : reg.attendanceStatus === 'absent'
                        ? 'chip-error'
                        : 'chip-warning'
                    }`}
                  >
                    {reg.attendanceStatus}
                  </span>
                </td>
                <td>
                  <strong>{reg.pointsAwarded || 0}</strong> pts
                </td>
                <td>
                  {isRegistered ? (
                    <div className="table-actions">
                      <Button
                        size="sm"
                        variant={reg.attendanceStatus === 'present' ? 'success' : 'outline'}
                        disabled={isUpdating || reg.attendanceStatus === 'present'}
                        onClick={() => onMarkAttendance(reg._id, 'present')}
                      >
                        Present
                      </Button>
                      <Button
                        size="sm"
                        variant={reg.attendanceStatus === 'absent' ? 'danger' : 'outline'}
                        disabled={isUpdating || reg.attendanceStatus === 'absent'}
                        onClick={() => onMarkAttendance(reg._id, 'absent')}
                      >
                        Absent
                      </Button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                      Cancelled
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

