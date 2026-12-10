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
