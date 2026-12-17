import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import InputField from '../components/InputField';
import SuccessMessage from '../components/SuccessMessage';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { STUDENT_INTERESTS } from '../utils/pointsCalculator';

export default function Profile() {
  const { user, updateUserState, logout } = useAuth();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: '',
    rollNumber: '',
    course: '',
    branch: '',
    year: '1',
    interests: [],
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        rollNumber: user.rollNumber || '',
        course: user.course || '',
        branch: user.branch || '',
        year: String(user.year || 1),
        interests: user.interests || [],
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (interest) => {
    if (!isEditing) return;
    setForm((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((item) => item !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    try {
      setSaving(true);
      const res = await api.updateProfile({
        name: form.name.trim(),
        rollNumber: form.rollNumber.trim(),
        course: form.course.trim(),
        branch: form.branch.trim(),
        year: Number(form.year),
        interests: form.interests,
      });
      updateUserState(res.user);
      setIsEditing(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (user?.name || 'CC')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div>
      <div className="page-header">
        <div className="container page-header-row">
          <div>
            <h1 className="page-title">My Profile</h1>
            <p className="page-subtitle">
              Manage your academic information and event recommendation interests.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      <div className="container" style={{ maxWidth: '780px' }}>
        <ErrorMessage message={error} onDismiss={() => setError('')} />
        <SuccessMessage message={success} onDismiss={() => setSuccess('')} />

        <div className="card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid var(--color-border)',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span className="avatar-circle avatar-lg">{initials}</span>
              <div>
                <h2 style={{ fontSize: '1.35rem' }}>{user?.name}</h2>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                  {user?.email}
                </p>
                <span className="chip chip-primary" style={{ marginTop: '0.35rem' }}>
                  {user?.role === 'admin' ? 'Administrator' : `Student • ${user?.points || 0} Points`}
                </span>
              </div>
            </div>

            {!isEditing && (
              <Button variant="secondary" onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className="grid-2">
              <InputField
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                disabled={!isEditing}
                required
              />
              <InputField
                label="Email Address"
                name="email"
                value={user?.email || ''}
                disabled
                hint="Email cannot be changed."
              />
            </div>

            <div className="grid-2">
              <InputField
                label="Roll Number"
                name="rollNumber"
                value={form.rollNumber}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <InputField
                label="Course"
                name="course"
                value={form.course}
                onChange={handleChange}
                disabled={!isEditing}
              />
            </div>

            <div className="grid-2">
              <InputField
                label="Branch"
                name="branch"
                value={form.branch}
                onChange={handleChange}
                disabled={!isEditing}
              />
              <InputField
                label="Year of Study"
                name="year"
                as="select"
                value={form.year}
                onChange={handleChange}
                disabled={!isEditing}
              >
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
                <option value="5">5th Year</option>
              </InputField>
            </div>

            <div className="form-group">
              <span className="form-label">Selected Event Interests</span>
              <div className="interest-chips-grid">
                {STUDENT_INTERESTS.map((interest) => {
                  const selected = form.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      disabled={!isEditing}
                      className={`interest-toggle-chip ${selected ? 'selected' : ''}`}
                      onClick={() => toggleInterest(interest)}
                    >
                      {selected ? '✓ ' : ''}
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            {isEditing && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setForm({
                      name: user?.name || '',
                      rollNumber: user?.rollNumber || '',
                      course: user?.course || '',
                      branch: user?.branch || '',
                      year: String(user?.year || 1),
                      interests: user?.interests || [],
                    });
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

