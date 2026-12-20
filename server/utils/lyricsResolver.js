// Auto-fetch song lyrics from public lyrics APIs (LRCLIB + lyrics.ovh)

const cleanTitleForSearch = (raw = '') => {
  return String(raw)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\b(official|video|audio|lyric|lyrics|theme|ost|full song|reprise)\b/gi, ' ')
    .replace(/[-|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const cleanArtistForSearch = (raw = '') => {
  return String(raw)
    .replace(/\s*-\s*Topic$/i, '')
    .split(/[,&]|feat\.|ft\./i)[0]
    .replace(/\s+/g, ' ')
    .trim();
};

const stripLrcTimestamps = (synced = '') => {
  return String(synced)
    .split('\n')
    .map((line) => line.replace(/\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]/g, '').trim())
    .filter(Boolean)
    .join('\n');
};

const fetchFromLrcLib = async (title, artist) => {
  const queries = [
    `track_name=${encodeURIComponent(title)}${artist ? `&artist_name=${encodeURIComponent(artist)}` : ''}`,
    `q=${encodeURIComponent(`${title} ${artist}`.trim())}`,
    `q=${encodeURIComponent(title)}`
  ];

  for (const qs of queries) {
    try {
      const res = await fetch(`https://lrclib.net/api/search?${qs}`, {
        signal: AbortSignal.timeout(5000),
        headers: { 'User-Agent': 'VibeEntertainment/1.0' }
      });
      if (!res.ok) continue;
      const items = await res.json();
      if (!Array.isArray(items) || items.length === 0) continue;

      const match = items.find((item) => item?.plainLyrics || item?.syncedLyrics);
      if (match) {
        const text = (match.plainLyrics || stripLrcTimestamps(match.syncedLyrics) || '').trim();
        if (text) return text;
      }
    } catch {
      // Try next query/provider
    }
  }
  return '';
};

const fetchFromLyricsOvh = async (title, artist) => {
  if (!artist || !title) return '';
  try {
    const res = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return '';
    const data = await res.json();
    return (data?.lyrics || '').trim();
  } catch {
    return '';
  }
};

export const fetchAutoLyrics = async (rawTitle, rawArtist = '') => {
  const title = cleanTitleForSearch(rawTitle) || String(rawTitle || '').trim();
  const artist = cleanArtistForSearch(rawArtist);
  if (!title) return '';

  const fromLrcLib = await fetchFromLrcLib(title, artist);
  if (fromLrcLib) return fromLrcLib;

  const fromOvh = await fetchFromLyricsOvh(title, artist);
  if (fromOvh) return fromOvh;

  return '';
};
