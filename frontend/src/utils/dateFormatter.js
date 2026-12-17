export function formatDate(dateInput) {
  if (!dateInput) return 'TBD';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return 'TBD';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Invalid Date';
  return `${formatDate(date)} • ${formatTime(date)}`;
}

export function formatTimeRange(startInput, endInput) {
  if (!startInput || !endInput) return '';
  const start = new Date(startInput);
  const end = new Date(endInput);
  const sameDay = start.toDateString() === end.toDateString();

  if (sameDay) {
    return `${formatDate(start)} | ${formatTime(start)} - ${formatTime(end)}`;
  }
  return `${formatDateTime(start)} to ${formatDateTime(end)}`;
}

export function toDateTimeLocalValue(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

