// Tells Soro that the blog is live on this page.
//
// Soro's embed script reports the address of the page it runs on, and Soro
// shows "Soro can't reach your blog" once those reports stop. /blog/ keeps the
// article list the edge function rendered instead of running that script (it
// would replace the searchable list with its own), so the page sends the same
// report itself. The request matches reportPage() in Soro's script. It is not
// a documented Soro API: if the warning returns, compare it with that function.

import { SITE_URL, SORO_SIGHTINGS_URL } from './soro';

/** Reports the current page to Soro. Previews and local builds stay silent. */
export function reportSoroSighting(): void {
  const { origin, pathname } = window.location;
  if (origin !== SITE_URL) return;
  // A string body is sent as text/plain, which needs no CORS preflight.
  const body = JSON.stringify({ url: origin + pathname });
  // Best effort: a failed report must never affect the page.
  try {
    if (navigator.sendBeacon?.(SORO_SIGHTINGS_URL, body)) return;
    fetch(SORO_SIGHTINGS_URL, { method: 'POST', body, mode: 'no-cors', keepalive: true }).catch(() => {});
  } catch {
    // Nothing to recover.
  }
}
