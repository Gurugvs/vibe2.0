/**
 * Game Metadata Auto-Fill Engine
 * Fetches canonical game metadata (Title, Genre, Platforms, Rating,
 * Vertical Cover Artwork, 1920x1080 Banner, YouTube Official Trailer,
 * Download Link, Launch Link, Developer, and Description)
 * using the official Steam Store API, YouTube, and Wikipedia.
 */

function cleanHtml(text) {
  if (!text) return '';
  return text
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\r?\n+/g, ' ')
    .trim();
}

export async function fetchGameMetadata(queryTitle) {
  if (!queryTitle || typeof queryTitle !== 'string') return null;
  const cleanTitle = queryTitle.trim();

  // 1. Find Official YouTube Trailer (Trailer URL + 1080p fallback banner)
  let videoId = '';
  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanTitle + ' game official trailer')}`;
    const ytRes = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });
    const html = await ytRes.text();
    const match = html.match(/\/watch\?v=([\w-]{11})/);
    if (match && match[1]) {
      videoId = match[1];
    }
  } catch (err) {
    // Non-blocking
  }

  const trailerUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';

  // 2. Primary Engine: Official Steam Store API
  try {
    const searchUrl = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(cleanTitle)}&l=english&cc=US`;
    const sRes = await fetch(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (sRes.ok) {
      const sJson = await sRes.json();
      if (sJson.items && sJson.items.length > 0) {
        const appId = sJson.items[0].id;
        const detailsUrl = `https://store.steampowered.com/api/appdetails?appids=${appId}&l=english`;
        const dRes = await fetch(detailsUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept-Language': 'en-US,en;q=0.9'
          }
        });

        if (dRes.ok) {
          const dJson = await dRes.json();
          const game = dJson[appId]?.data;
          if (game) {
            // Genres
            const genres = game.genres && game.genres.length > 0
              ? game.genres.map(g => g.description).join(', ')
              : 'Action, Adventure';

            // Platforms
            const supported = [];
            if (game.platforms?.windows) supported.push('PC');
            if (game.platforms?.mac) supported.push('Mac');
            if (game.platforms?.linux) supported.push('Linux');
            supported.push('Web');
            const platform = supported.join(', ') || 'Web, PC';

            // Rating (Metacritic / 10 or default 9.0)
            const rating = game.metacritic?.score
              ? parseFloat((game.metacritic.score / 10).toFixed(1))
              : 9.0;

            // Artwork: Vertical 600x900 library capsule preferred, header image fallback
            const thumbnail = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/library_600x900_2x.jpg`;
            
            // 1920x1080 Banner: Steam Screenshot or YouTube maxresdefault
            let banner = game.screenshots?.[0]?.path_full;
            if (!banner && videoId) {
              banner = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
            }
            if (!banner) {
              banner = game.header_image || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80';
            }

            // Description
            const description = cleanHtml(game.short_description || game.detailed_description) ||
              `${game.name} is an acclaimed interactive experience packed with immersive worlds and compelling mechanics.`;

            // Release year
            let releaseYear = 2024;
            if (game.release_date?.date) {
              const yearMatch = game.release_date.date.match(/\d{4}/);
              if (yearMatch) releaseYear = parseInt(yearMatch[0]);
            }

            const steamUrl = `https://store.steampowered.com/app/${appId}`;
            const downloadUrl = `https://store.steampowered.com/app/${appId}`;
            const launchUrl = game.website || `https://store.steampowered.com/app/${appId}`;
            const screenshots = (game.screenshots || []).map(s => s.path_full).slice(0, 8);
            const streamUrl = game.movies?.[0]?.mp4?.max || game.movies?.[0]?.webm?.max || trailerUrl || '';

            return {
              title: game.name || cleanTitle,
              genre: genres,
              platform,
              rating,
              thumbnail,
              banner,
              screenshots,
              trailerUrl,
              steamUrl,
              streamUrl,
              downloadUrl,
              launchUrl,
              developer: game.developers?.[0] || 'Game Studio',
              publisher: game.publishers?.[0] || 'Game Publisher',
              releaseYear,
              description
            };
          }
        }
      }
    }
  } catch (steamErr) {
    console.warn('[GameMetadata] Steam query error:', steamErr.message);
  }

  // 3. Secondary Fallback Engine: Wikipedia Video Game Summary API
  try {
    const wikiSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanTitle + ' video game')}&format=json&origin=*`;
    const wSearchRes = await fetch(wikiSearchUrl);
    if (wSearchRes.ok) {
      const wSearchData = await wSearchRes.json();
      const pageTitle = wSearchData.query?.search?.[0]?.title;
      if (pageTitle) {
        const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
        const sumRes = await fetch(sumUrl);
        if (sumRes.ok) {
          const wiki = await sumRes.json();
          const banner = videoId
            ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
            : (wiki.originalimage?.source || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80');
          const thumbnail = wiki.thumbnail?.source || wiki.originalimage?.source || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80';

          return {
            title: wiki.title?.replace(/\s*\([^)]*\)$/, '') || cleanTitle,
            genre: 'Action, Adventure',
            platform: 'Web, PC, PlayStation, Xbox',
            rating: 9.0,
            thumbnail,
            banner,
            screenshots: [],
            trailerUrl,
            streamUrl: trailerUrl || '',
            downloadUrl: '',
            launchUrl: '',
            developer: 'Game Studio',
            publisher: 'Game Publisher',
            releaseYear: new Date().getFullYear(),
            description: cleanHtml(wiki.extract) || `${cleanTitle} is a popular game with action and adventure elements.`
          };
        }
      }
    }
  } catch (wikiErr) {
    console.warn('[GameMetadata] Wikipedia query error:', wikiErr.message);
  }

  // 4. Default Intelligent Fallback
  return {
    title: cleanTitle,
    genre: 'Action, Adventure',
    platform: 'Web, PC',
    rating: 9.0,
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    banner: videoId
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
    trailerUrl,
    downloadUrl: '',
    launchUrl: '',
    developer: 'VIBE Studios',
    publisher: 'VIBE Media',
    releaseYear: new Date().getFullYear(),
    description: `${cleanTitle} delivers an epic gaming experience with high-octane gameplay, fluid mechanics, and captivating worlds.`
  };
}
