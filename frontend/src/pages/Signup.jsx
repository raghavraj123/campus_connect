import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import InputField from '../components/InputField';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { STUDENT_INTERESTS } from '../utils/pointsCalculator';

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    rollNumber: '',
    course: 'B.Tech',
    branch: '',
    year: '1',
    password: '',
    confirmPassword: '',
    interests: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleInterest = (interest) => {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.rollNumber.trim() || !form.course.trim() || !form.branch.trim()) {
      setError('Please complete all required student profile fields.');
      return;
    }

    if (form.password.length < 6 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError('Password must be at least 6 characters and include both a letter and a number.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        rollNumber: form.rollNumber.trim(),
        course: form.course.trim(),
        branch: form.branch.trim(),
        year: Number(form.year),
        password: form.password,
        interests: form.interests,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-block', marginBottom: '0.75rem' }}>
            <Logo />
          </div>
          <h1 style={{ fontSize: '1.65rem' }}>Create Your Student Account</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.94rem', marginTop: '0.25rem' }}>
            Join CampusConnect to register for events and unlock your Event Passport.
          </p>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError('')} />

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <InputField
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Raghav"
              required
            />
            <InputField
              label="College Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="student@college.edu"
              required
            />
          </div>

          <div className="grid-2">
            <InputField
              label="Roll Number"
              name="rollNumber"
              value={form.rollNumber}
              onChange={handleChange}
              placeholder="e.g., 202510116100176"
              required
            />
            <InputField
              label="Course"
              name="course"
              value={form.course}
              onChange={handleChange}
              placeholder="e.g., B.Tech, BCA, MBA"
              required
            />
          </div>

          <div className="grid-2">
            <InputField
              label="Branch / Department"
              name="branch"
              value={form.branch}
              onChange={handleChange}
              placeholder="e.g., Computer Science"
              required
            />
            <InputField
              label="Year of Study"
              name="year"
              as="select"
              value={form.year}
              onChange={handleChange}
              required
            >
              <option value="1">1st Year</option>
              <option value="2">2nd Year</option>
              <option value="3">3rd Year</option>
              <option value="4">4th Year</option>
              <option value="5">5th Year</option>
            </InputField>
          </div>

          <div className="grid-2">
            <InputField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min 6 chars, letter & number"
              required
            />
            <InputField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              required
            />
          </div>

          <div className="form-group">
            <span className="form-label">Select Your Event Interests (for personalized recommendations)</span>
            <div className="interest-chips-grid">
              {STUDENT_INTERESTS.map((interest) => {
                const selected = form.interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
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

          <Button type="submit" block disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.92rem', color: 'var(--color-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}

