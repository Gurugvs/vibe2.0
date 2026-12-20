/**
 * Movie Metadata Auto-Fill Engine (IMDb + OMDb + YouTube + People API)
 * Fetches canonical movie metadata directly from IMDb and OMDb:
 * - Title & Release Year
 * - Director & Cast with High-Res Headshot Images and Roles
 * - Runtime / Duration
 * - Genres
 * - IMDb Rating (e.g. 8.8/10) & IMDb ID
 * - High-definition IMDb / Amazon CDN Poster Artwork
 * - Official YouTube Trailer & 1080p Backdrop
 * - Plot / Synopsis
 */
import { fetchWithTimeout } from './security.js';

export const KNOWN_PEOPLE = {
  'keerthiswaran': {
    name: 'Keerthiswaran',
    image: 'https://nettv4u.com/imagine/14-05-2025/keerthiswaran.png',
    role: 'Director & Writer',
    details: 'Screenplay & Direction',
    department: 'Directing'
  },
  'pradeep ranganathan': {
    name: 'Pradeep Ranganathan',
    image: 'https://m.media-amazon.com/images/M/MV5BNzA1NTFlMjgtM2Q5Ni00MmFmLWFhMDktOTgwNzFhZDMyY2I1XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Agan',
    department: 'Starring Artist'
  },
  'mamitha baiju': {
    name: 'Mamitha Baiju',
    image: 'https://m.media-amazon.com/images/M/MV5BNGUwNTU2ZDItOTVjZi00OGY1LThkY2YtOWNhNGNiMTQ4NGRiXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actress',
    character: 'Kural',
    department: 'Starring Artist'
  },
  'neha shetty': {
    name: 'Neha Shetty',
    image: 'https://m.media-amazon.com/images/M/MV5BZjhlMzFmOTktYmUxNi00NzUzLWE2ZDEtN2YxOTg2ZTliYzMzXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Suji',
    department: 'Starring Artist'
  },
  'bill skarsgard': {
    name: 'Bill Skarsgård',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY0Nzg3ODU3Ml5BMl5BanBnXkFtZTgwMDUyODc5ODE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Pennywise',
    department: 'Starring Artist'
  },
  'bill skarsgård': {
    name: 'Bill Skarsgård',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY0Nzg3ODU3Ml5BMl5BanBnXkFtZTgwMDUyODc5ODE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Pennywise',
    department: 'Starring Artist'
  },
  'andy muschietti': {
    name: 'Andy Muschietti',
    image: 'https://m.media-amazon.com/images/M/MV5BNzU1NTE3NTgtZTQ3YS00NjIzLWFiMGQtYTYzYTA0ZmFlYmVkXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Director',
    details: 'Direction & Vision',
    department: 'Directing'
  },
  'christopher nolan': {
    name: 'Christopher Nolan',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY3NTY0NjE1OV5BMl5BanBnXkFtZTcwNTg5NjEzNA@@._V1_FMjpg_UX600_.jpg',
    role: 'Director & Writer',
    details: 'Screenplay & Direction',
    department: 'Directing'
  },
  'cillian murphy': {
    name: 'Cillian Murphy',
    image: 'https://m.media-amazon.com/images/M/MV5BNWM3NTg0NGYtNTFmYS00OWY1LTlkNTgtNzZlMWY4OGRmMmEzXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'J. Robert Oppenheimer',
    department: 'Starring Artist'
  },
  'leonardo dicaprio': {
    name: 'Leonardo DiCaprio',
    image: 'https://m.media-amazon.com/images/M/MV5BMjI0MTg3MzI0M15BMl5BanBnXkFtZTcwMzQyODU2Mw@@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Dom Cobb',
    department: 'Starring Artist'
  },
  'robert downey jr.': {
    name: 'Robert Downey Jr.',
    image: 'https://m.media-amazon.com/images/M/MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Tony Stark / Iron Man',
    department: 'Starring Artist',
    bio: 'Academy Award-winning American actor known for portraying Tony Stark / Iron Man in the Marvel Cinematic Universe and Lewis Strauss in Oppenheimer.'
  },
  'jon favreau': {
    name: 'Jon Favreau',
    image: 'https://m.media-amazon.com/images/M/MV5BNjM2NjIzMDk4N15BMl5BanBnXkFtZTgwODk0NjI1MjE@._V1_FMjpg_UX600_.jpg',
    role: 'Director & Actor',
    character: 'Happy Hogan',
    details: 'Direction & Executive Production',
    department: 'Directing',
    bio: 'American filmmaker and actor who launched the Marvel Cinematic Universe by directing Iron Man and Iron Man 2.'
  },
  'gwyneth paltrow': {
    name: 'Gwyneth Paltrow',
    image: 'https://m.media-amazon.com/images/M/MV5BNzIxOTQ3NTYtM2E1NS00ODZhLTgyYzAtOWZlOTc2YzQ0YzA4XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actress',
    character: 'Pepper Potts',
    department: 'Starring Artist',
    bio: 'Academy Award-winning actress known for her role as Pepper Potts across the Iron Man and Avengers films.'
  },
  'jeff bridges': {
    name: 'Jeff Bridges',
    image: 'https://m.media-amazon.com/images/M/MV5BNTU1NjM4MDYzMl5BMl5BanBnXkFtZTcwMjIwMjMyMw@@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Obadiah Stane / Iron Monger',
    department: 'Starring Artist',
    bio: 'Academy Award-winning actor known for Iron Man, The Big Lebowski, and Crazy Heart.'
  },
  'terrence howard': {
    name: 'Terrence Howard',
    image: 'https://m.media-amazon.com/images/M/MV5BMTk3NTY4NDQ3N15BMl5BanBnXkFtZTcwOTk5MTk0Mw@@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Col. James "Rhodey" Rhodes',
    department: 'Starring Artist',
    bio: 'Academy Award-nominated actor known for Iron Man, Hustle & Flow, and Crash.'
  }
};

export function normalizeStudio(productionStr, title = '') {
  const text = `${productionStr || ''} ${title || ''}`.toLowerCase();
  if (/disney|marvel|pixar|lucasfilm|avengers|x-men|wolverine|deadpool/i.test(text)) return 'Walt Disney Pictures';
  if (/warner|wb|dc comics|batman|superman|new line cinema|syncopy|dune/i.test(text)) return 'Warner Bros. Pictures';
  if (/universal|illumination|dreamworks|oppenheimer|jurassic/i.test(text)) return 'Universal Pictures';
  if (/sony|columbia|tristar|spider-man|venom/i.test(text)) return 'Sony Pictures';
  if (/paramount|mission: impossible|top gun|forrest gump/i.test(text)) return 'Paramount Pictures';
  if (/20th century|fox|fight club|avatar/i.test(text)) return '20th Century Studios';
  if (/a24/i.test(text)) return 'A24';
  if (productionStr && productionStr !== 'N/A') return productionStr.trim();
  return 'Warner Bros. Pictures';
}

export function detectUniverse(title = '', studio = '', plot = '') {
  const text = `${title || ''} ${studio || ''} ${plot || ''}`.toLowerCase();
  if (/marvel|avengers|deadpool|wolverine|x-men|x men|spider-man|spiderman|iron man|thor|captain america|guardians of the galaxy|doctor strange|black panther|ant-man|hulk|thanos|loki|mcu/i.test(text)) {
    return 'Marvel Studios';
  }
  if (/dc comics|dc studios|batman|dark knight|superman|wonder woman|joker|aquaman|flash|justice league|suicide squad|harley quinn|gotham|dceu/i.test(text)) {
    return 'DC Studios';
  }
  if (/star wars|jedi|sith|skywalker|mandalorian/i.test(text)) {
    return 'Star Wars';
  }
  return null;
}

/**
 * Resolves a person's photo and details via IMDb suggestion API and Wikipedia
 */
export async function resolvePerson(name, defaultRole = 'Starring Artist', defaultDept = 'Acting') {
  if (!name || typeof name !== 'string') return null;
  const cleanName = name.trim();
  const lowerKey = cleanName.toLowerCase();

  if (KNOWN_PEOPLE[lowerKey]) {
    return { ...KNOWN_PEOPLE[lowerKey] };
  }

  // 1. Try IMDb suggest
  try {
    const slug = lowerKey.replace(/[^a-z0-9\s]/g, '').trim().replace(/\s+/g, '_');
    const url = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(slug)}.json`;
    const res = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (res.ok) {
      const data = await res.json();
      const person = data.d?.find(x => x.id?.startsWith('nm') || !x.q);
      if (person) {
        let img = person.i?.imageUrl || '';
        if (img && img.includes('._V1_')) {
          img = img.replace(/_V1_.*\.jpg/, '_V1_FMjpg_UX600_.jpg');
        }

        return {
          name: person.l || cleanName,
          image: img,
          role: defaultRole,
          character: '',
          department: defaultDept
        };
      }
    }
  } catch (e) {
    // Non-blocking
  }

  // 2. Try Wikipedia summary API for photo
  try {
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanName.replace(/\s+/g, '_'))}`;
    const wikiRes = await fetchWithTimeout(wikiUrl);
    if (wikiRes.ok) {
      const wiki = await wikiRes.json();
      const img = wiki.thumbnail?.source || wiki.originalimage?.source || '';
      const bio = wiki.extract ? wiki.extract.slice(0, 220).trim() + (wiki.extract.length > 220 ? '...' : '') : '';
      return {
        name: wiki.title || cleanName,
        image: img,
        role: defaultRole,
        character: '',
        department: defaultDept,
        bio
      };
    }
  } catch (e) {
    // Non-blocking
  }

  return {
    name: cleanName,
    image: '',
    role: defaultRole,
    character: '',
    department: defaultDept
  };
}

/**
 * Resolves cast and crew members into structured rich data with photos
 */
export async function resolveCastAndCrew(directorName, castInput, writerInput = '') {
  let director = directorName ? directorName.trim() : 'Unknown';
  let directorImage = '';
  let directorRole = 'Director & Writer';
  let directorDetails = 'Screenplay & Direction';
  let directorBio = '';

  if (director && director !== 'Unknown') {
    const dirRes = await resolvePerson(director, 'Director & Writer', 'Directing');
    if (dirRes) {
      director = dirRes.name || director;
      directorImage = dirRes.image || '';
      if (dirRes.role) directorRole = dirRes.role;
      if (dirRes.details) directorDetails = dirRes.details;
      if (dirRes.bio) directorBio = dirRes.bio;
    }
  }

  let actorNames = [];
  if (Array.isArray(castInput)) {
    actorNames = castInput.map(a => (typeof a === 'string' ? a.trim() : a.name)).filter(Boolean);
  } else if (typeof castInput === 'string') {
    actorNames = castInput.split(',').map(s => s.trim()).filter(Boolean);
  }

  const castMembers = await Promise.all(
    actorNames.slice(0, 12).map(async (name, idx) => {
      const defaultRole = idx === 0 ? 'Lead Actor' : idx === 1 ? 'Lead Actress' : 'Supporting Lead';
      const person = await resolvePerson(name, defaultRole, 'Starring Artist');
      return {
        name: person.name || name,
        image: person.image || '',
        role: person.role || defaultRole,
        character: person.character || '',
        department: person.department || 'Starring Artist',
        bio: person.bio || ''
      };
    })
  );

  // Resolve writers / key crew if provided
  let crewMembers = [];
  if (writerInput && typeof writerInput === 'string' && writerInput !== 'N/A') {
    const rawWriters = writerInput.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
    const seen = new Set([director.toLowerCase()]);
    crewMembers = (await Promise.all(
      rawWriters.map(async (entry) => {
        const match = entry.match(/^([^(]+)(?:\(([^)]+)\))?/);
        const cleanName = match ? match[1].trim() : entry;
        const creditDetail = match && match[2] ? match[2].trim() : 'Screenplay & Story';
        if (!cleanName || seen.has(cleanName.toLowerCase())) return null;
        seen.add(cleanName.toLowerCase());
        const person = await resolvePerson(cleanName, 'Writer', 'Writing');
        return {
          name: person.name || cleanName,
          image: person.image || '',
          role: 'Writer',
          department: 'Writing',
          details: creditDetail,
          bio: person.bio || ''
        };
      })
    )).filter(Boolean);
  }

  return {
    director,
    directorImage,
    directorRole,
    directorDetails,
    directorBio,
    cast: actorNames,
    castMembers,
    crewMembers
  };
}

export async function fetchMovieMetadata(queryInput) {
  if (!queryInput || typeof queryInput !== 'string') return null;
  const rawQuery = queryInput.trim();
  if (!rawQuery) return null;

  // 1. Detect if input is an IMDb ID or IMDb URL (e.g. "tt1375666" or "https://www.imdb.com/title/tt1375666/...")
  let imdbId = '';
  const imdbIdMatch = rawQuery.match(/tt\d{7,9}/i);
  if (imdbIdMatch) {
    imdbId = imdbIdMatch[0].toLowerCase();
  }

  let cleanQuery = rawQuery;
  if (cleanQuery.includes('imdb.com/title/')) {
    cleanQuery = imdbId || rawQuery;
  }

  const omdbKeys = (process.env.OMDB_API_KEYS || process.env.OMDB_API_KEY || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  let omdbData = null;
  let imdbSuggestItem = null;

  // 2. Query IMDb suggestion engine (works for both title queries and IMDb IDs like tt0371746)
  if (cleanQuery) {
    try {
      const sanitized = imdbId
        ? imdbId
        : cleanQuery.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim().replace(/\s+/g, '_');
      const imdbSuggestUrl = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(sanitized)}.json`;
      const res = await fetchWithTimeout(imdbSuggestUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.d) && json.d.length > 0) {
          imdbSuggestItem = imdbId
            ? (json.d.find((item) => item.id === imdbId) || json.d[0])
            : (json.d.find((item) => item.qid === 'movie' || item.q === 'feature') || json.d[0]);
          if (!imdbId && imdbSuggestItem && imdbSuggestItem.id && imdbSuggestItem.id.startsWith('tt')) {
            imdbId = imdbSuggestItem.id;
          }
        }
      }
    } catch (e) {
      // Non-blocking fallback
    }
  }

  // 3. Fetch from OMDb
  for (const key of omdbKeys) {
    try {
      const url = imdbId
        ? `https://www.omdbapi.com/?i=${encodeURIComponent(imdbId)}&apikey=${key}`
        : `https://www.omdbapi.com/?t=${encodeURIComponent(cleanQuery)}&apikey=${key}`;

      const res = await fetchWithTimeout(url, { headers: { 'User-Agent': 'Vibe-Platform/1.0' } });
      const data = await res.json();
      if (data && data.Response === 'True') {
        omdbData = data;
        break;
      }
    } catch (e) {
      // Try next key
    }
  }

  // 3b. Fallback: Parse IMDb JSON-LD if OMDb returned no data and we have an IMDb ID
  if (!omdbData && imdbId) {
    try {
      const imdbRes = await fetchWithTimeout(`https://www.imdb.com/title/${encodeURIComponent(imdbId)}/`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9'
        }
      });
      if (imdbRes.ok) {
        const html = await imdbRes.text();
        const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
        if (ldMatch && ldMatch[1]) {
          const ld = JSON.parse(ldMatch[1]);
          const isoDur = typeof ld.duration === 'string' ? ld.duration : '';
          const hMatch = isoDur.match(/(\d+)H/i);
          const mMatch = isoDur.match(/(\d+)M/i);
          const totalMins = (hMatch ? parseInt(hMatch[1], 10) * 60 : 0) + (mMatch ? parseInt(mMatch[1], 10) : 0);
          const directors = Array.isArray(ld.director) ? ld.director.map((d) => d.name).filter(Boolean).join(', ') : (ld.director?.name || '');
          const actors = Array.isArray(ld.actor) ? ld.actor.map((a) => a.name).filter(Boolean).join(', ') : '';
          const genres = Array.isArray(ld.genre) ? ld.genre.join(', ') : (ld.genre || '');
          const yearMatch = typeof ld.datePublished === 'string' ? ld.datePublished.match(/\d{4}/) : null;
          omdbData = {
            Title: ld.name || imdbSuggestItem?.l,
            Year: yearMatch ? yearMatch[0] : (imdbSuggestItem?.y ? String(imdbSuggestItem.y) : ''),
            Runtime: totalMins > 0 ? `${totalMins} min` : '120 min',
            Genre: genres || 'Action, Adventure, Drama',
            Director: directors,
            Actors: actors,
            imdbRating: ld.aggregateRating?.ratingValue ? String(ld.aggregateRating.ratingValue) : '8.0',
            imdbID: imdbId,
            Poster: ld.image || imdbSuggestItem?.i?.imageUrl || '',
            Plot: ld.description || ''
          };
        }
      }
    } catch (e) {
      // Non-blocking fallback to IMDb suggestion item
    }
  }

  // 4. Resolve YouTube Trailer & 1080p backdrop
  const movieTitle = omdbData?.Title || imdbSuggestItem?.l || cleanQuery;
  const movieYear = omdbData?.Year || imdbSuggestItem?.y || '';
  let videoId = '';

  try {
    const searchTerms = `${movieTitle} ${movieYear} official trailer`.trim();
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(searchTerms)}`;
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
  } catch (err) {
    // Non-blocking
  }

  // 5. If OMDb returned rich metadata
  if (omdbData) {
    const runtimeInt = parseInt(omdbData.Runtime) || 120;
    const durationFormatted = omdbData.Runtime && omdbData.Runtime !== 'N/A' ? omdbData.Runtime : `${runtimeInt} min`;

    let poster = omdbData.Poster && omdbData.Poster !== 'N/A' ? omdbData.Poster : '';
    if (!poster && imdbSuggestItem?.i?.imageUrl) {
      poster = imdbSuggestItem.i.imageUrl;
    }
    if (poster && poster.includes('._V1_')) {
      poster = poster.replace(/_V1_.*\.jpg/, '_V1_FMjpg_UX1000_.jpg');
    }

    const backdrop = videoId
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80';

    const trailer = videoId ? `https://www.youtube.com/watch?v=${videoId}` : '';

    // Enrich Cast & Crew with Headshots and Roles
    const rawDirector = omdbData.Director && omdbData.Director !== 'N/A' ? omdbData.Director : '';
    const rawCast = omdbData.Actors && omdbData.Actors !== 'N/A' ? omdbData.Actors : (imdbSuggestItem?.s || '');
    const rawWriter = omdbData.Writer && omdbData.Writer !== 'N/A' ? omdbData.Writer : '';
    const enrichedPeople = await resolveCastAndCrew(rawDirector, rawCast, rawWriter);

    return {
      title: omdbData.Title || movieTitle,
      releaseYear: parseInt(omdbData.Year) || (imdbSuggestItem?.y ? parseInt(imdbSuggestItem.y) : new Date().getFullYear()),
      duration: durationFormatted,
      durationMinutes: runtimeInt,
      genres: omdbData.Genre && omdbData.Genre !== 'N/A' ? omdbData.Genre : 'Action, Adventure, Sci-Fi',
      director: enrichedPeople.director,
      directorImage: enrichedPeople.directorImage,
      directorRole: enrichedPeople.directorRole,
      directorDetails: enrichedPeople.directorDetails,
      directorBio: enrichedPeople.directorBio,
      cast: enrichedPeople.cast,
      castMembers: enrichedPeople.castMembers,
      crewMembers: enrichedPeople.crewMembers,
      rating: parseFloat(omdbData.imdbRating) || 8.0,
      ratingSource: 'IMDb',
      studio: normalizeStudio(omdbData.Production, omdbData.Title || cleanQuery),
      universe: detectUniverse(omdbData.Title || movieTitle, omdbData.Production || '', omdbData.Plot || ''),
      imdbId: omdbData.imdbID || imdbId,
      imdbVotes: omdbData.imdbVotes || null,
      posterUrl: poster || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
      backdropUrl: backdrop,
      screenshots: [
        backdrop,
        videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null,
        videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null,
        videoId ? `https://img.youtube.com/vi/${videoId}/sddefault.jpg` : null,
        poster
      ].filter((url, idx, arr) => url && arr.indexOf(url) === idx),
      trailerUrl: trailer,
      description: omdbData.Plot && omdbData.Plot !== 'N/A' ? omdbData.Plot : ''
    };
  }

  // 6. Fallback with IMDb Suggestion
  if (imdbSuggestItem) {
    let poster = imdbSuggestItem.i?.imageUrl || '';
    if (poster && poster.includes('._V1_')) {
      poster = poster.replace(/_V1_.*\.jpg/, '_V1_FMjpg_UX1000_.jpg');
    }

    const backdrop = videoId
      ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`
      : 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80';

    const enrichedPeople = await resolveCastAndCrew('', imdbSuggestItem.s || '');

    return {
      title: imdbSuggestItem.l || cleanQuery,
      releaseYear: parseInt(imdbSuggestItem.y) || new Date().getFullYear(),
      duration: '120 min',
      durationMinutes: 120,
      genres: 'Action, Adventure, Drama',
      director: enrichedPeople.director,
      directorImage: enrichedPeople.directorImage,
      directorRole: enrichedPeople.directorRole,
      directorDetails: enrichedPeople.directorDetails,
      cast: enrichedPeople.cast,
      castMembers: enrichedPeople.castMembers,
      rating: 8.0,
      ratingSource: 'IMDb',
      studio: normalizeStudio('', imdbSuggestItem.l || cleanQuery),
      universe: detectUniverse(imdbSuggestItem.l || cleanQuery, '', ''),
      imdbId: imdbSuggestItem.id || imdbId,
      posterUrl: poster || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
      backdropUrl: backdrop,
      screenshots: [
        backdrop,
        videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null,
        videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null,
        videoId ? `https://img.youtube.com/vi/${videoId}/sddefault.jpg` : null,
        poster
      ].filter((url, idx, arr) => url && arr.indexOf(url) === idx),
      trailerUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
      description: `IMDb Title: ${imdbSuggestItem.l} (${imdbSuggestItem.y}). Starring ${imdbSuggestItem.s}.`
    };
  }

  // 7. Fallback with Wikipedia
  try {
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanQuery.replace(/\s+/g, '_'))}_(film)`;
    const wikiRes = await fetchWithTimeout(wikiUrl);
    if (wikiRes.ok) {
      const wiki = await wikiRes.json();
      const enrichedPeople = await resolveCastAndCrew('', '');
      return {
        title: wiki.title || cleanQuery,
        releaseYear: new Date().getFullYear(),
        duration: '120 min',
        durationMinutes: 120,
        genres: 'Action, Drama',
        director: enrichedPeople.director,
        directorImage: enrichedPeople.directorImage,
        directorRole: enrichedPeople.directorRole,
        directorDetails: enrichedPeople.directorDetails,
        cast: enrichedPeople.cast,
        castMembers: enrichedPeople.castMembers,
        rating: 8.0,
        ratingSource: 'IMDb',
        imdbId: imdbId || '',
        posterUrl: wiki.thumbnail?.source || wiki.originalimage?.source || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
        backdropUrl: videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : (wiki.originalimage?.source || ''),
        screenshots: [
          videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null,
          videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null,
          wiki.originalimage?.source || null
        ].filter((url, idx, arr) => url && arr.indexOf(url) === idx),
        trailerUrl: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
        description: wiki.extract || ''
      };
    }
  } catch (err) {
    // Fallback failed
  }

  return null;
}

/**
 * Searches IMDb suggestions and OMDb to return all matching candidates for admin title selection
 */
export async function searchMovieCandidates(queryInput) {
  if (!queryInput || typeof queryInput !== 'string') return [];
  const rawQuery = queryInput.trim();
  if (!rawQuery) return [];

  // 1. Direct IMDb ID check
  const imdbIdMatch = rawQuery.match(/tt\d{7,9}/i);
  if (imdbIdMatch) {
    const single = await fetchMovieMetadata(imdbIdMatch[0]);
    if (single) {
      return [{
        imdbId: single.imdbId || imdbIdMatch[0],
        title: single.title,
        releaseYear: single.releaseYear,
        type: 'movie',
        posterUrl: single.posterUrl,
        cast: Array.isArray(single.cast) ? single.cast.slice(0, 3).join(', ') : single.cast,
        rating: single.rating,
        director: single.director
      }];
    }
  }

  const clean = rawQuery.toLowerCase();
  const variations = [clean];

  // Smart spelling/plural/franchise expansions
  if (clean.includes('x-man') || clean.includes('x man')) {
    variations.push(clean.replace('x-man', 'x-men').replace('x man', 'x men'));
  } else if (clean.includes('x-men') || clean.includes('x men')) {
    variations.push(clean.replace('x-men', 'x-man').replace('x men', 'x man'));
  }
  if (clean.includes('spider man') || clean.includes('spiderman')) {
    variations.push('spider-man');
  }
  if (clean.includes('iron man') || clean.includes('ironman')) {
    variations.push('iron man');
  }

  const resultsMap = new Map();

  // 2. Query IMDb Suggestion API for each variation
  for (const v of variations) {
    try {
      const sanitized = v.replace(/[^a-z0-9\s]/g, ' ').trim().replace(/\s+/g, '_');
      const imdbSuggestUrl = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(sanitized)}.json`;
      const res = await fetchWithTimeout(imdbSuggestUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json'
        }
      });
      if (res.ok) {
        const json = await res.json();
        if (json && Array.isArray(json.d)) {
          for (const item of json.d) {
            if (item.id && !resultsMap.has(item.id)) {
              let poster = item.i?.imageUrl || '';
              if (poster && poster.includes('._V1_')) {
                poster = poster.replace(/_V1_.*\.jpg/, '_V1_FMjpg_UX400_.jpg');
              }
              const typeLabel = item.q || item.qid || 'feature';
              resultsMap.set(item.id, {
                imdbId: item.id,
                title: item.l,
                releaseYear: item.y || (item.tl ? parseInt(item.tl) : null),
                type: typeLabel === 'feature' ? 'Movie' : (typeLabel === 'tvSeries' ? 'TV Series' : typeLabel),
                posterUrl: poster,
                cast: item.s || '',
                rank: item.rank || 999999
              });
            }
          }
        }
      }
    } catch (e) {
      // Non-blocking
    }
  }

  // 3. Query OMDb Search for rich title coverage
  const omdbKeys = (process.env.OMDB_API_KEYS || process.env.OMDB_API_KEY || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  for (const v of variations) {
    for (const key of omdbKeys) {
      try {
        const res = await fetchWithTimeout(`https://www.omdbapi.com/?s=${encodeURIComponent(v)}&apikey=${key}`);
        const omdbRes = await res.json();
        if (omdbRes && omdbRes.Search && Array.isArray(omdbRes.Search)) {
          for (const item of omdbRes.Search) {
            if (item.imdbID) {
              const existing = resultsMap.get(item.imdbID);
              const poster = item.Poster && item.Poster !== 'N/A' ? item.Poster : (existing?.posterUrl || '');
              if (existing) {
                if (!existing.posterUrl && poster) existing.posterUrl = poster;
                if (!existing.releaseYear && item.Year) existing.releaseYear = parseInt(item.Year);
              } else {
                resultsMap.set(item.imdbID, {
                  imdbId: item.imdbID,
                  title: item.Title,
                  releaseYear: parseInt(item.Year) || null,
                  type: item.Type === 'movie' ? 'Movie' : (item.Type === 'series' ? 'TV Series' : (item.Type || 'Movie')),
                  posterUrl: poster,
                  cast: '',
                  rank: 50000
                });
              }
            }
          }
          break;
        }
      } catch (e) {
        // Try next key
      }
    }
  }

  // 4. Sort candidates:
  // - Full Movies / TV Series ahead of games or miscellaneous
  // - Closer title match to search query
  // - IMDb popularity / rank
  const cleanNorm = clean.replace(/[^a-z0-9]/g, '');
  const cleanNormAlt = clean.includes('xman') ? 'xmen' : (clean.includes('xmen') ? 'xman' : '');

  const sorted = Array.from(resultsMap.values()).sort((a, b) => {
    const aIsMovie = ['movie', 'feature', 'tv series', 'series'].includes((a.type || '').toLowerCase());
    const bIsMovie = ['movie', 'feature', 'tv series', 'series'].includes((b.type || '').toLowerCase());
    if (aIsMovie && !bIsMovie) return -1;
    if (!aIsMovie && bIsMovie) return 1;

    const normA = (a.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const normB = (b.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    const isExactA = normA === cleanNorm || (cleanNormAlt && normA === cleanNormAlt);
    const isExactB = normB === cleanNorm || (cleanNormAlt && normB === cleanNormAlt);
    if (isExactA && !isExactB) return -1;
    if (!isExactA && isExactB) return 1;

    const startsA = normA.startsWith(cleanNorm) || (cleanNormAlt && normA.startsWith(cleanNormAlt));
    const startsB = normB.startsWith(cleanNorm) || (cleanNormAlt && normB.startsWith(cleanNormAlt));
    if (startsA && !startsB) return -1;
    if (!startsA && startsB) return 1;

    return (a.rank || 999999) - (b.rank || 999999);
  });

  return sorted.slice(0, 30);
}
