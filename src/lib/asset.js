// Files in public/ are served under Vite's base path (/ on the custom domain), so
// string paths in JSX must be prefixed or they 404 if the base ever changes.
export function asset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}

// Spotify serves the same cover at 64/300/640px (the prefix selects the size) and
// Deezer at any square size in the path, and SoundCloud at 300 or 500px, so all can be upgraded.
export function largeCover(url) {
  return url
    .replace('https://i.scdn.co/image/ab67616d00001e02', 'https://i.scdn.co/image/ab67616d0000b273')
    .replace(/(i1\.sndcdn\.com\/artworks-[\w-]+)-t300x300\./, '$1-t500x500.')
    .replace(/(cdn-images\.dzcdn\.net\/images\/cover\/\w+)\/500x500-/, '$1/1000x1000-');
}

// Some releases only link to the artist's Spotify page, not an album page.
export function isArtistLink(href) {
  try {
    const url = new URL(href);
    return url.hostname === 'open.spotify.com' && url.pathname.startsWith('/artist/');
  } catch {
    return false;
  }
}
