/**
 * Anime Metadata Auto-Fill Engine
 * Fetches canonical anime metadata (English Title, Romaji/Japanese Title, Status,
 * Total Episodes, Rating, Genres, High-Res Poster, 1080p Backdrop Banner,
 * Official YouTube Trailer, and Clean Synopsis) using AniList, Kitsu, and YouTube.
 */
import { fetchWithTimeout } from './security.js';

function cleanDescription(desc) {
  if (!desc) return '';
  return desc
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\s*\(Source:[^)]*\)/gi, '')
    .replace(/\s*\[Written by[^\]]*\]/gi, '')
    .replace(/\r?\n+/g, ' ')
    .trim();
}

export async function fetchAnimeMetadata(queryTitle) {
  if (!queryTitle || typeof queryTitle !== 'string') return null;
  const cleanTitle = queryTitle.trim();

  let animeData = null;

  // 1. Primary Engine: AniList GraphQL API (Fast, comprehensive, official art & trailers)
  try {
    const graphqlQuery = `
      query ($search: String) {
        Page(page: 1, perPage: 1) {
          media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
            id
            title {
              english
              romaji
              native
            }
            startDate {
              year
            }
            status
            episodes
            averageScore
            genres
            description(asHtml: false)
            coverImage {
              extraLarge
              large
            }
            bannerImage
            trailer {
              id
              site
            }
          }
        }
      }
    `;

    const res = await fetchWithTimeout('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Vibe-Platform/1.0'
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables: { search: cleanTitle }
      })
    });

    if (res.ok) {
      const json = await res.json();
      const media = json.data?.Page?.media?.[0];
      if (media) {
        animeData = media;
      }
    }
  } catch (err) {
    console.warn('[AnimeMetadata] AniList query error:', err.message);
  }

  // 2. Secondary Fallback Engine: Kitsu API
  let kitsuData = null;
  if (!animeData) {
    try {
      const kRes = await fetchWithTimeout(`https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(cleanTitle)}&page[limit]=1`, {
        headers: {
          'Accept': 'application/vnd.api+json',
          'Content-Type': 'application/vnd.api+json'
        }
      });
      if (kRes.ok) {
        const kJson = await kRes.json();
        if (kJson.data && kJson.data.length > 0) {
          kitsuData = kJson.data[0].attributes;
        }
      }
    } catch (kErr) {
      console.warn('[AnimeMetadata] Kitsu query error:', kErr.message);
    }
  }

  // 3. Official Trailer Video ID (from AniList, Kitsu, or YouTube search)
  let videoId = '';
  if (animeData?.trailer?.site === 'youtube' && animeData?.trailer?.id) {
    videoId = animeData.trailer.id.trim();
  } else if (kitsuData?.youtubeVideoId) {
    videoId = kitsuData.youtubeVideoId.trim();
  }

  // If no trailer ID yet, search YouTube for the official anime trailer
  if (!videoId) {
    try {
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(cleanTitle + ' anime official trailer')}`;
      const ytRes = await fetchWithTimeout(searchUrl, {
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
    } catch (ytErr) {
      // Non-blocking
    }
  }

  const trailerUrl = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';

  // Parse AniList result
  if (animeData) {
    const englishTitle = animeData.title.english || animeData.title.romaji || cleanTitle;
    const altTitle = animeData.title.romaji && animeData.title.romaji !== englishTitle
      ? animeData.title.romaji
      : (animeData.title.native || '');

    // Map AniList status
    let status = 'Ongoing';
    if (animeData.status === 'FINISHED' || animeData.status === 'CANCELLED') {
      status = 'Completed';
    } else if (animeData.status === 'RELEASING') {
      status = 'Ongoing';
    } else if (animeData.status === 'NOT_YET_RELEASED') {
      status = 'Ongoing';
    }

    const totalEpisodes = animeData.episodes ? Number(animeData.episodes) : 12;
    const rating = animeData.averageScore
      ? parseFloat((animeData.averageScore / 10).toFixed(1))
      : 8.8;

    const genres = Array.isArray(animeData.genres) && animeData.genres.length > 0
      ? animeData.genres.join(', ')
      : 'Action, Fantasy';

    const posterUrl = animeData.coverImage?.extraLarge || animeData.coverImage?.large || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80';

    // Prefer high-res anime banner; fallback to YouTube maxresdefault, then Unsplash
    let backdropUrl = animeData.bannerImage;
    if (!backdropUrl && videoId) {
      backdropUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }
    if (!backdropUrl) {
      backdropUrl = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80';
    }

    const synopsis = cleanDescription(animeData.description);
    const releaseYear = animeData.startDate?.year || new Date().getFullYear();

    return {
      title: englishTitle,
      altTitle,
      status,
      totalEpisodes,
      rating,
      genres,
      posterUrl,
      backdropUrl,
      trailerUrl,
      synopsis,
      releaseYear
    };
  }

  // Parse Kitsu result if AniList didn't respond
  if (kitsuData) {
    const englishTitle = kitsuData.titles?.en || kitsuData.canonicalTitle || cleanTitle;
    const altTitle = kitsuData.titles?.en_jp || kitsuData.titles?.ja_jp || '';
    const status = kitsuData.status === 'finished' ? 'Completed' : 'Ongoing';
    const totalEpisodes = kitsuData.episodeCount || 12;
    const rating = kitsuData.averageRating ? parseFloat((parseFloat(kitsuData.averageRating) / 10).toFixed(1)) : 8.5;
    const posterUrl = kitsuData.posterImage?.large || kitsuData.posterImage?.original || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80';
    let backdropUrl = kitsuData.coverImage?.large || kitsuData.coverImage?.original;
    if (!backdropUrl && videoId) {
      backdropUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }
    if (!backdropUrl) {
      backdropUrl = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80';
    }
    const releaseYear = kitsuData.startDate ? parseInt(kitsuData.startDate.substring(0, 4)) : 2024;

    return {
      title: englishTitle,
      altTitle,
      status,
      totalEpisodes,
      rating,
      genres: 'Action, Fantasy',
      posterUrl,
      backdropUrl,
      trailerUrl,
      synopsis: cleanDescription(kitsuData.synopsis),
      releaseYear
    };
  }

  // Fallback if neither API matches: return intelligent defaults with YouTube trailer & backdrop
  return {
    title: cleanTitle,
    altTitle: '',
    status: 'Ongoing',
    totalEpisodes: 12,
    rating: 8.5,
    genres: 'Action, Fantasy, Adventure',
    posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
    backdropUrl: videoId
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
    trailerUrl,
    synopsis: `${cleanTitle} is a captivating anime series following epic adventures, thrilling battles, and unforgettable characters.`,
    releaseYear: new Date().getFullYear()
  };
}

/**
 * Searches AniList (and Kitsu fallback) to return ALL matching anime candidates for admin selection
 */
export async function searchAnimeCandidates(queryTitle) {
  if (!queryTitle || typeof queryTitle !== 'string') return [];
  const cleanTitle = queryTitle.trim();
  if (!cleanTitle) return [];

  // 1. Primary: AniList GraphQL (up to 15 results ordered by search match)
  try {
    const graphqlQuery = `
      query ($search: String) {
        Page(page: 1, perPage: 15) {
          media(search: $search, type: ANIME, sort: SEARCH_MATCH) {
            id
            title {
              english
              romaji
              native
            }
            startDate {
              year
            }
            status
            episodes
            averageScore
            genres
            description(asHtml: false)
            coverImage {
              extraLarge
              large
            }
            bannerImage
            trailer {
              id
              site
            }
          }
        }
      }
    `;

    const res = await fetchWithTimeout('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'Vibe-Platform/1.0'
      },
      body: JSON.stringify({
        query: graphqlQuery,
        variables: { search: cleanTitle }
      })
    });

    if (res.ok) {
      const json = await res.json();
      const list = json.data?.Page?.media || [];
      if (list.length > 0) {
        return list.map((m) => {
          const englishTitle = m.title?.english || m.title?.romaji || m.title?.native || cleanTitle;
          const altTitle = m.title?.romaji && m.title?.romaji !== englishTitle ? m.title.romaji : (m.title?.native || '');
          const trailerId = m.trailer?.site === 'youtube' ? m.trailer.id : '';
          const trailerUrl = trailerId ? `https://www.youtube.com/watch?v=${trailerId}` : '';
          const posterUrl = m.coverImage?.extraLarge || m.coverImage?.large || '';
          const backdropUrl = m.bannerImage || (trailerId ? `https://img.youtube.com/vi/${trailerId}/maxresdefault.jpg` : posterUrl);
          const status = m.status === 'FINISHED' ? 'Completed' : 'Ongoing';

          return {
            id: `al-${m.id}`,
            title: englishTitle,
            altTitle,
            releaseYear: m.startDate?.year || 2024,
            status,
            totalEpisodes: m.episodes || 12,
            rating: m.averageScore ? parseFloat((m.averageScore / 10).toFixed(1)) : 8.5,
            genres: Array.isArray(m.genres) && m.genres.length > 0 ? m.genres.join(', ') : 'Action, Fantasy',
            posterUrl,
            backdropUrl,
            trailerUrl,
            synopsis: cleanDescription(m.description),
          };
        });
      }
    }
  } catch (err) {
    console.warn('[AnimeSearch] AniList query error:', err.message);
  }

  // 2. Fallback: Kitsu API (up to 12 results)
  try {
    const kRes = await fetchWithTimeout(`https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(cleanTitle)}&page[limit]=12`, {
      headers: {
        'Accept': 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json'
      }
    });
    if (kRes.ok) {
      const kJson = await kRes.json();
      const rows = kJson.data || [];
      return rows.map((row) => {
        const attr = row.attributes || {};
        const englishTitle = attr.titles?.en || attr.canonicalTitle || cleanTitle;
        const altTitle = attr.titles?.en_jp || attr.titles?.ja_jp || '';
        const posterUrl = attr.posterImage?.large || attr.posterImage?.original || '';
        const backdropUrl = attr.coverImage?.large || attr.coverImage?.original || posterUrl;
        const releaseYear = attr.startDate ? parseInt(attr.startDate.substring(0, 4), 10) : 2024;
        return {
          id: `kt-${row.id}`,
          title: englishTitle,
          altTitle,
          releaseYear,
          status: attr.status === 'finished' ? 'Completed' : 'Ongoing',
          totalEpisodes: attr.episodeCount || 12,
          rating: attr.averageRating ? parseFloat((parseFloat(attr.averageRating) / 10).toFixed(1)) : 8.5,
          genres: 'Action, Fantasy',
          posterUrl,
          backdropUrl,
          trailerUrl: '',
          synopsis: cleanDescription(attr.synopsis),
        };
      });
    }
  } catch (err) {
    console.warn('[AnimeSearch] Kitsu query error:', err.message);
  }

  return [];
}

/**
 * Fetches canonical episode titles from Jikan (MyAnimeList) with Kitsu fallback
 */
export async function fetchAnimeEpisodes(queryTitle, desiredCount = 25) {
  if (!queryTitle || typeof queryTitle !== 'string') return [];
  const cleanTitle = queryTitle.trim();
  if (!cleanTitle) return [];
  const maxEps = Math.min(Math.max(parseInt(desiredCount, 10) || 25, 1), 200);

  // 1. Primary: Jikan v4 (MyAnimeList)
  try {
    const searchRes = await fetchWithTimeout(
      `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(cleanTitle)}&limit=1`,
      {},
      6000
    );
    if (searchRes.ok) {
      const searchJson = await searchRes.json();
      const malId = searchJson.data?.[0]?.mal_id;
      if (malId) {
        const collected = [];
        let page = 1;
        let hasNext = true;

        while (hasNext && collected.length < maxEps && page <= 3) {
          const epRes = await fetchWithTimeout(
            `https://api.jikan.moe/v4/anime/${malId}/episodes?page=${page}`,
            {},
            6000
          );
          if (!epRes.ok) break;
          const epJson = await epRes.json();
          const rows = epJson.data || [];
          for (const ep of rows) {
            const num = ep.mal_id || collected.length + 1;
            const title = (ep.title || ep.title_romanji || ep.title_japanese || `Episode ${num}`).trim();
            collected.push({
              episodeNumber: num,
              title
            });
          }
          hasNext = Boolean(epJson.pagination?.has_next_page) && rows.length > 0;
          page += 1;
        }

        if (collected.length > 0) {
          return collected.slice(0, maxEps);
        }
      }
    }
  } catch (err) {
    console.warn('[AnimeEpisodes] Jikan error:', err.message);
  }

  // 2. Fallback: Kitsu API
  try {
    const kSearch = await fetchWithTimeout(
      `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(cleanTitle)}&page[limit]=1`,
      { headers: { Accept: 'application/vnd.api+json' } },
      6000
    );
    if (kSearch.ok) {
      const kJson = await kSearch.json();
      const kitsuId = kJson.data?.[0]?.id;
      if (kitsuId) {
        const epRes = await fetchWithTimeout(
          `https://kitsu.io/api/edge/anime/${kitsuId}/episodes?page[limit]=${Math.min(maxEps, 20)}`,
          { headers: { Accept: 'application/vnd.api+json' } },
          6000
        );
        if (epRes.ok) {
          const epJson = await epRes.json();
          const rows = epJson.data || [];
          if (rows.length > 0) {
            return rows.map((row, idx) => {
              const attr = row.attributes || {};
              const num = attr.number || idx + 1;
              const title = (attr.canonicalTitle || attr.titles?.en_us || attr.titles?.en_jp || `Episode ${num}`).trim();
              return {
                episodeNumber: num,
                title,
                durationMinutes: attr.length || 24,
                synopsis: cleanDescription(attr.synopsis)
              };
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn('[AnimeEpisodes] Kitsu error:', err.message);
  }

  return [];
}
