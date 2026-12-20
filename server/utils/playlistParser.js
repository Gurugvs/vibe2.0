import https from 'https';

/**
 * Extracts a YouTube playlist ID from any YouTube or YouTube Music URL
 */
export function extractPlaylistId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.trim().match(/[?&]list=([a-zA-Z0-9_-]+)/i);
  return match ? match[1] : null;
}

/**
 * Parse duration string e.g. "3:45" or accessibility text "3 minutes, 45 seconds" into seconds and formatted string
 */
export function parseDuration(durStr) {
  if (!durStr) return { formatted: '3:30', seconds: 210 };

  // Format "3:45" or "1:02:15"
  if (/^\d+:\d+(:\d+)?$/.test(durStr.trim())) {
    const parts = durStr.trim().split(':').map(Number);
    let seconds = 0;
    if (parts.length === 3) {
      seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    } else if (parts.length === 2) {
      seconds = parts[0] * 60 + parts[1];
    }
    return { formatted: durStr.trim(), seconds };
  }

  // Format "4 minutes, 13 seconds" or "4 minutes"
  const mMatch = durStr.match(/(\d+)\s*minute/i);
  const sMatch = durStr.match(/(\d+)\s*second/i);
  const hMatch = durStr.match(/(\d+)\s*hour/i);

  const hours = hMatch ? parseInt(hMatch[1], 10) : 0;
  const minutes = mMatch ? parseInt(mMatch[1], 10) : 3;
  const seconds = sMatch ? parseInt(sMatch[1], 10) : 30;

  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  const formattedMins = hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}` : `${minutes}`;
  const formatted = `${formattedMins}:${String(seconds).padStart(2, '0')}`;

  return { formatted, seconds: totalSeconds };
}

/**
 * Clean track title by removing boilerplate tags like (Official Music Video), [Lyric Video], etc.
 */
function cleanTitle(rawTitle) {
  if (!rawTitle) return 'Untitled Track';
  return rawTitle
    .replace(/\s*[\(\[]\s*(?:Official\s*(?:Music\s*)?(?:Video|Audio|Visualizer|HD|4K)?|Lyric\s*Video|Audio|Stream|Visualizer)\s*[\)\]]/gi, '')
    .replace(/\s*[\(\[]\s*Remastered\s*[\)\]]/gi, '')
    .trim();
}

/**
 * Parses a YouTube playlist URL and returns all discovered songs
 */
export async function parseYouTubePlaylist(playlistUrl, defaultGenre = 'Pop') {
  const playlistId = extractPlaylistId(playlistUrl);
  if (!playlistId) {
    throw new Error('Invalid playlist URL: missing a valid ?list= parameter');
  }

  const options = {
    hostname: 'www.youtube.com',
    path: `/playlist?list=${playlistId}`,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
      'Cookie': 'SOCS=CAESEwgDEgk2MTQyODgyMzQaAmVuIAEaBgiA_LyaBg;'
    }
  };

  const MAX_HTML_BYTES = 5 * 1024 * 1024; // 5 MB cap

  return new Promise((resolve, reject) => {
    const req = https.get({ ...options, timeout: 8000 }, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return reject(new Error(`YouTube returned HTTP ${res.statusCode}`));
      }

      let html = '';
      let byteLength = 0;
      res.on('data', (chunk) => {
        byteLength += chunk.length;
        if (byteLength > MAX_HTML_BYTES) {
          req.destroy();
          return reject(new Error('YouTube playlist response exceeded size limit.'));
        }
        html += chunk;
      });
      res.on('end', () => {
        try {
          const idx = html.indexOf('ytInitialData = ');
          if (idx === -1) {
            return reject(new Error('Unable to extract YouTube playlist data. The playlist may be private or restricted.'));
          }

          const endIdx = html.indexOf(';</script>', idx);
          const jsonStr = html.slice(idx + 16, endIdx !== -1 ? endIdx : undefined);
          const json = JSON.parse(jsonStr);

          // Check for YouTube alerts/errors
          if (json.alerts && json.alerts.length > 0 && !json.contents) {
            const alertText = json.alerts[0]?.alertRenderer?.text?.runs?.[0]?.text || 'The playlist does not exist or is unavailable.';
            return reject(new Error(alertText));
          }

          // Extract Playlist Title
          const playlistTitle =
            json.metadata?.playlistMetadataRenderer?.title ||
            json.header?.playlistHeaderRenderer?.title?.simpleText ||
            json.header?.playlistHeaderRenderer?.title?.runs?.[0]?.text ||
            json.sidebar?.playlistSidebarRenderer?.items?.[0]?.playlistSidebarPrimaryInfoRenderer?.title?.runs?.[0]?.text ||
            'Imported Playlist';

          // Extract playlist items from tabs
          const tabs = json.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
          const sectionContents = tabs[0]?.tabRenderer?.content?.sectionListRenderer?.contents || [];
          const items = sectionContents[0]?.itemSectionRenderer?.contents?.[0]?.playlistVideoListRenderer?.contents ||
                        sectionContents[0]?.itemSectionRenderer?.contents ||
                        [];

          const tracks = [];

          for (const item of items) {
            // Modern lockupViewModel renderer (2025/2026 YouTube layout)
            if (item.lockupViewModel) {
              const vm = item.lockupViewModel;
              const videoId = vm.contentId;
              const rawTitle = vm.metadata?.lockupMetadataViewModel?.title?.content;
              const artist = vm.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content || 'Various Artists';
              const a11yLabel = vm.rendererContext?.accessibilityContext?.label || '';
              const { formatted: duration, seconds: durationSeconds } = parseDuration(a11yLabel);

              if (videoId && rawTitle) {
                tracks.push({
                  title: cleanTitle(rawTitle),
                  artist: artist.trim(),
                  album: playlistTitle,
                  audioUrl: `https://www.youtube.com/watch?v=${videoId}`,
                  coverUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                  duration,
                  durationSeconds,
                  genre: defaultGenre,
                  releaseYear: new Date().getFullYear(),
                  isPublished: true
                });
              }
            }
            // Classic playlistVideoRenderer layout fallback
            else if (item.playlistVideoRenderer) {
              const pvr = item.playlistVideoRenderer;
              const videoId = pvr.videoId;
              const rawTitle = pvr.title?.runs?.[0]?.text || pvr.title?.simpleText;
              const artist = pvr.shortBylineText?.runs?.[0]?.text || 'Various Artists';
              const rawDuration = pvr.lengthText?.simpleText || '3:30';
              const { formatted: duration, seconds: durationSeconds } = parseDuration(rawDuration);

              if (videoId && rawTitle) {
                tracks.push({
                  title: cleanTitle(rawTitle),
                  artist: artist.trim(),
                  album: playlistTitle,
                  audioUrl: `https://www.youtube.com/watch?v=${videoId}`,
                  coverUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                  duration,
                  durationSeconds,
                  genre: defaultGenre,
                  releaseYear: new Date().getFullYear(),
                  isPublished: true
                });
              }
            }
          }

          resolve({
            playlistId,
            title: playlistTitle,
            trackCount: tracks.length,
            tracks
          });
        } catch (err) {
          reject(new Error(`Failed to parse playlist structure: ${err.message}`));
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('YouTube playlist request timed out.'));
    });

    req.on('error', (err) => {
      reject(new Error(`Network error while fetching playlist: ${err.message}`));
    });
  });
}
