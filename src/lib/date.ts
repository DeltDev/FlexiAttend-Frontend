// The API works in Jakarta calendar dates. Never use new Date().toISOString()
// .slice(0,10): at 06:00 Jakarta that gives yesterday.
export function jakartaDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date); // -> YYYY-MM-DD
}

export function jakartaMonth(date = new Date()): string {
  return jakartaDate(date).slice(0, 7); // -> YYYY-MM
}

export type CheckInWindow = 'BEFORE_OPEN' | 'OPEN' | 'AFTER_CLOSE';

/** The server opens check-in at 08:00 and closes it at 09:00 Jakarta. */
export const CHECK_IN_OPEN = '08:00';
export const CHECK_IN_CLOSE = '09:00';

export function jakartaClock(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date); // -> HH:mm
}

/** The UI mirrors the server rule; the server is still the one that refuses. */
export function checkInWindow(date = new Date()): CheckInWindow {
  const clock = jakartaClock(date);
  if (clock < CHECK_IN_OPEN) return 'BEFORE_OPEN';
  if (clock > CHECK_IN_CLOSE) return 'AFTER_CLOSE';
  return 'OPEN';
}

export function formatTime(iso: string | null): string {
  if (!iso) return '--:--';
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function formatDay(isoDate: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${isoDate}T00:00:00+07:00`));
}

export function formatLongDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${isoDate}T00:00:00+07:00`));
}
