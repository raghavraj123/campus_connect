import { useEffect, useState } from 'react';
import { toDateTimeLocalValue } from '../utils/dateFormatter';
import { EVENT_CATEGORIES } from '../utils/pointsCalculator';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import InputField from './InputField';

const POSTER_PRESETS = [
  { label: 'Default Event Poster', value: '/images/event-fallback.svg' },
  { label: 'Coding / Technical', value: '/images/event-codefest.svg' },
  { label: 'Hackathon', value: '/images/event-hackathon.svg' },
  { label: 'React / Web Workshop', value: '/images/event-workshop.svg' },
  { label: 'Cultural Carnival', value: '/images/event-cultural.svg' },
  { label: 'Music / Battle of Bands', value: '/images/event-music.svg' },
  { label: 'Sports / Cricket', value: '/images/event-sports.svg' },
  { label: 'Photography Contest', value: '/images/event-photography.svg' },
  { label: 'Startup Summit', value: '/images/event-startup.svg' },
  { label: 'Design Sprint', value: '/images/event-design.svg' },
  { label: 'Career Connect', value: '/images/event-career.svg' },
  { label: 'Robotics Workshop', value: '/images/event-robotics.svg' },
  { label: 'Debate Championship', value: '/images/event-debate.svg' },
  { label: 'Open Mic Night', value: '/images/event-openmic.svg' },
  { label: 'Cybersecurity Seminar', value: '/images/event-cyber.svg' },
  { label: 'Entrepreneurship Bootcamp', value: '/images/event-bootcamp.svg' },
];

export default function EventForm({
  initialData = null,
  isEdit = false,
  onSubmit,
  submitting = false,
  submitLabel = 'Publish Event',
}) {
  const [form, setForm] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: 'Technical',
    image: '/images/event-fallback.svg',
    startTime: '',
    endTime: '',
    venue: '',
    organizerName: '',
    organizerContact: '',
    eligibility: 'Open to all students',
    maxParticipants: 50,
    registrationDeadline: '',
    featured: false,
    status: 'published',
  });

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        shortDescription: initialData.shortDescription || '',
        description: initialData.description || '',
        category: initialData.category || 'Technical',
        image: initialData.image || '/images/event-fallback.svg',
        startTime: toDateTimeLocalValue(initialData.startTime),
        endTime: toDateTimeLocalValue(initialData.endTime),
        venue: initialData.venue || '',
        organizerName: initialData.organizerName || '',
        organizerContact: initialData.organizerContact || '',
        eligibility: initialData.eligibility || 'Open to all students',
        maxParticipants: initialData.maxParticipants || 50,
        registrationDeadline: toDateTimeLocalValue(initialData.registrationDeadline),
        featured: Boolean(initialData.featured),
        status: initialData.status || 'published',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    const capacity = Number(form.maxParticipants);
    if (!Number.isInteger(capacity) || capacity < 1) {
      setValidationError('Maximum participants must be a positive whole number.');
      return;
    }

    if (isEdit && initialData?.registeredCount && capacity < initialData.registeredCount) {
      setValidationError(
        `Capacity cannot be reduced below current active registrations (${initialData.registeredCount}).`
      );
      return;
    }

    const start = new Date(form.startTime);
    const end = new Date(form.endTime);
    const deadline = new Date(form.registrationDeadline);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || Number.isNaN(deadline.getTime())) {
      setValidationError('Please enter valid start time, end time, and registration deadline.');
      return;
    }

    if (end <= start) {
      setValidationError('Event end time must be after the start time.');
      return;
    }

    if (deadline > start) {
      setValidationError('Registration deadline must be before or equal to the event start time.');
      return;
    }

    await onSubmit({
      ...form,
      maxParticipants: capacity,
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="card">
      <ErrorMessage message={validationError} onDismiss={() => setValidationError('')} />

      <div className="grid-2">
        <InputField
          label="Event Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., WebCraft — React Workshop"
          required
        />

        <InputField
          label="Category"
          name="category"
          as="select"
          value={form.category}
          onChange={handleChange}
          required
        >
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </InputField>
      </div>

      <InputField
        label="Short Description"
        name="shortDescription"
        value={form.shortDescription}
        onChange={handleChange}
        placeholder="One-line summary displayed on event cards"
        required
      />

      <InputField
        label="Full Description"
        name="description"
        as="textarea"
        rows={5}
        value={form.description}
        onChange={handleChange}
        placeholder="Detailed agenda, what students will learn or experience, and rules..."
        required
      />

      <div className="grid-2">
        <InputField
          label="Event Poster URL or Local Asset Path"
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="/images/event-codefest.svg or https://..."
          hint="You can enter an image URL or pick a preset poster below."
        />

        <InputField
          label="Choose Built-In Poster Preset"
          name="posterPreset"
          as="select"
          value={POSTER_PRESETS.some((p) => p.value === form.image) ? form.image : ''}
          onChange={(e) => {
            if (e.target.value) {
              setForm((prev) => ({ ...prev, image: e.target.value }));
            }
          }}
        >
          <option value="">-- Optional quick poster --</option>
          {POSTER_PRESETS.map((preset) => (
            <option key={preset.value} value={preset.value}>
              {preset.label}
            </option>
          ))}
        </InputField>
      </div>

      <div className="grid-3">
        <InputField
          label="Start Date & Time"
          name="startTime"
          type="datetime-local"
          value={form.startTime}
          onChange={handleChange}
          required
        />
        <InputField
          label="End Date & Time"
          name="endTime"
          type="datetime-local"
          value={form.endTime}
          onChange={handleChange}
          required
        />
        <InputField
          label="Registration Deadline"
          name="registrationDeadline"
          type="datetime-local"
          value={form.registrationDeadline}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid-2">
        <InputField
          label="Venue"
          name="venue"
          value={form.venue}
          onChange={handleChange}
          placeholder="e.g., Main Auditorium, Block A"
          required
        />
        <InputField
          label="Maximum Participants"
          name="maxParticipants"
          type="number"
          min={isEdit && initialData?.registeredCount ? initialData.registeredCount : 1}
          value={form.maxParticipants}
          onChange={handleChange}
          required
        />
      </div>

      <div className="grid-2">
        <InputField
          label="Organizer Name"
          name="organizerName"
          value={form.organizerName}
          onChange={handleChange}
          placeholder="e.g., ACM Student Chapter"
          required
        />
        <InputField
          label="Organizer Contact"
          name="organizerContact"
          value={form.organizerContact}
          onChange={handleChange}
          placeholder="e.g., acm@campusconnect.edu"
          required
        />
      </div>

      <div className="grid-2">
        <InputField
          label="Eligibility"
          name="eligibility"
          value={form.eligibility}
          onChange={handleChange}
          placeholder="e.g., Open to all undergraduate students"
        />

        <InputField
          label="Event Status"
          name="status"
          as="select"
          value={form.status}
          onChange={handleChange}
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </InputField>
      </div>

      <div style={{ margin: '0.5rem 0 1.5rem' }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer', fontWeight: 500 }}>
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={handleChange}
          />
          <span>Feature this event on the CampusConnect homepage</span>
        </label>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

