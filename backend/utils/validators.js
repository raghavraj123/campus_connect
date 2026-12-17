import mongoose from 'mongoose';

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function isValidImagePathOrUrl(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.startsWith('/images/') || trimmed.startsWith('./') || trimmed.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long';
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number';
  }
  return null;
}

export function validateEventPayload(body, { isEdit = false, currentRegisteredCount = 0 } = {}) {
  const errors = [];
  const {
    title,
    shortDescription,
    description,
    category,
    image,
    startTime,
    endTime,
    venue,
    organizerName,
    organizerContact,
    maxParticipants,
    registrationDeadline,
  } = body;

  if (!title || String(title).trim().length < 3) {
    errors.push('Event title must be at least 3 characters.');
  }
  if (!shortDescription || String(shortDescription).trim().length < 5) {
    errors.push('Short description is required.');
  }
  if (!description || String(description).trim().length < 10) {
    errors.push('Full description must be at least 10 characters.');
  }
  if (!category) {
    errors.push('Event category is required.');
  }
  if (image && !isValidImagePathOrUrl(image)) {
    errors.push('Event poster must be a valid HTTP/HTTPS URL or local /images/ path.');
  }
  if (!venue || !String(venue).trim()) {
    errors.push('Venue is required.');
  }
  if (!organizerName || !String(organizerName).trim()) {
    errors.push('Organizer name is required.');
  }
  if (!organizerContact || !String(organizerContact).trim()) {
    errors.push('Organizer contact is required.');
  }

  const capacity = Number(maxParticipants);
  if (!Number.isInteger(capacity) || capacity < 1) {
    errors.push('Maximum participants must be a positive whole number.');
  } else if (isEdit && capacity < currentRegisteredCount) {
    errors.push(
      `Maximum participants (${capacity}) cannot be less than current active registrations (${currentRegisteredCount}).`
    );
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  const deadline = new Date(registrationDeadline);

  if (Number.isNaN(start.getTime())) {
    errors.push('Valid start date and time are required.');
  }
  if (Number.isNaN(end.getTime())) {
    errors.push('Valid end date and time are required.');
  }
  if (Number.isNaN(deadline.getTime())) {
    errors.push('Valid registration deadline is required.');
  }

  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end <= start) {
    errors.push('Event end time must be after start time.');
  }

  if (
    !Number.isNaN(start.getTime()) &&
    !Number.isNaN(deadline.getTime()) &&
    deadline > start
  ) {
    errors.push('Registration deadline must be before or equal to the event start time.');
  }

  return errors;
}

