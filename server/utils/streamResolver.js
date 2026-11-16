// Utility to extract direct stream video URLs from web stream portals (e.g. onestream.today)
export async function extractDirectStreamUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();

  // If already a direct media file, return as is
  if (/\.(mp4|webm|mkv|m3u8|mov|ogg|avi)(\?.*)?$/i.test(trimmed)) {
    return trimmed;
  }

  // Handle onestream.today or similar streaming portal pages
  if (/(onestream|streamwish|vidsrc|vidcloud|streamtape|play\.|\/stream\/page\/)/i.test(trimmed)) {
    try {
      const response = await fetch(trimmed, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'no-referrer'
        },
        redirect: 'follow'
      });

      if (!response.ok) return null;
      const html = await response.text();

      // Extract <source src="..." or <video src="..."
      const sourceMatch = html.match(/<(?:source|video)[^>]+src=["']([^"']+)["']/i);
      if (sourceMatch && sourceMatch[1]) {
        let directUrl = sourceMatch[1].replace(/&amp;/g, '&');
        if (directUrl.startsWith('//')) directUrl = 'https:' + directUrl;
        return directUrl;
      }
    } catch (err) {
      console.warn('[Stream Resolver] Extraction error:', err.message);
    }
  }

  return null;
}
