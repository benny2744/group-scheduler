
export function generateGuestToken(): string {
  return `guest_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

export function getGuestToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage?.getItem('guest_token') ?? null;
}

export function setGuestToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage?.setItem('guest_token', token);
}

export function clearGuestToken(): void {
  if (typeof window === 'undefined') return;
  localStorage?.removeItem('guest_token');
}
