// Google Maps links: accepted from the invitation owner so the "open map" button goes exactly where they want.
// Shared by the browser (to warn the owner) and the server (to refuse anything that is not a Maps link).

const MAPS_SHORT_HOSTS = ['maps.app.goo.gl', 'goo.gl'];

export function isGoogleMapsUrl(text) {
  let url;
  try {
    url = new URL(text);
  } catch (error) {
    return false;
  }
  if (url.protocol !== 'https:' || text.length > 500) return false;
  const host = url.hostname.toLowerCase();
  if (MAPS_SHORT_HOSTS.includes(host)) return host === 'maps.app.goo.gl' || url.pathname.startsWith('/maps');
  const isGoogleHost = host === 'google.com' || host.endsWith('.google.com') || /^(www\.)?google\.[a-z.]{2,6}$/.test(host);
  return isGoogleHost && (host.startsWith('maps.') || url.pathname.startsWith('/maps'));
}

// The link the "open map" button uses: the owner's pasted link, else a Maps search for the address text.
export function buildMapsLink(config) {
  if (config.mapsUrl && isGoogleMapsUrl(config.mapsUrl)) return config.mapsUrl;
  if (config.address) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(config.address);
  return '';
}
