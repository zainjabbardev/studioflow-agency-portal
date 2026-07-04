export function getDisplayName(fullName: unknown, email?: string) {
  if (typeof fullName === 'string' && fullName.trim()) {
    return fullName.trim();
  }

  return email?.split('@')[0] ?? 'StudioFlow user';
}

export function getInitials(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return initials || 'SF';
}
