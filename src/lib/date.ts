export function formatShortDate(value: string | null) {
  if (!value) {
    return 'No due date';
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return 'No due date';
  }

  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeDate(value: string) {
  const date = new Date(value);
  const now = new Date();
  const differenceInDays = Math.round(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (differenceInDays <= 0) {
    return 'Today';
  }

  if (differenceInDays === 1) {
    return 'Yesterday';
  }

  if (differenceInDays < 7) {
    return `${differenceInDays} days ago`;
  }

  return formatShortDate(value.slice(0, 10));
}
