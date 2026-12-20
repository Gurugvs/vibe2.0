import dns from 'dns/promises';
import net from 'net';

const STREAM_PORTAL_PATTERN = /(onestream|streamwish|vidsrc|vidcloud|streamtape|anikoto|hianime|aniwatch|gogoanime|9anime|zoro|play\.|\/stream\/page\/|\/watch\/|\/embed\/)/i;
const DIRECT_MEDIA_PATTERN = /\.(mp4|webm|mkv|m3u8|mov|ogg|avi)(\?.*)?$/i;
const MAX_REDIRECTS = 2;
const FETCH_TIMEOUT_MS = 8000;
const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB

function isPrivateOrReservedIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // Link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // Private RFC1918
  if (a === 192 && b === 168) return true; // Private RFC1918
  if (a === 192 && b === 0 && parts[2] === 0) return true;
  if (a === 198 && (b === 18 || b === 19)) return true; // Benchmarking
  if (a >= 224) return true; // Multicast & reserved
  return false;
}

function isPrivateOrReservedIP(ip) {
  if (!ip) return true;
  const normalized = ip.toLowerCase();
  if (net.isIPv4(normalized)) {
    return isPrivateOrReservedIPv4(normalized);
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      const v4 = normalized.slice(7);
      if (net.isIPv4(v4)) return isPrivateOrReservedIPv4(v4);
    }
    // fc00::/7 (ULA), fe80::/10 (link-local), ff00::/8 (multicast)
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true;
    if (/^fe[89ab]/.test(normalized)) return true;
    if (normalized.startsWith('ff')) return true;
    return false;
  }
  return true;
}

async function validateExternalHttpUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    return null;
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrReservedIP(hostname)) return null;
    return parsed;
  }

  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) return null;
    if (records.some((rec) => isPrivateOrReservedIP(rec.address))) {
      return null;
    }
  } catch {
    return null;
  }

  return parsed;
}

async function safeFetchWithRedirects(initialUrl) {
  let currentUrl = initialUrl;

  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const validated = await validateExternalHttpUrl(currentUrl);
    if (!validated) return null;

    const response = await fetch(validated.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'no-referrer'
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) return null;
      currentUrl = new URL(location, validated).toString();
      continue;
    }

    return response;
  }

  return null;
}

function responseBlocksEmbed(response) {
  if (!response?.headers) return false;
  const xfo = (response.headers.get('x-frame-options') || '').toLowerCase();
  if (xfo.includes('deny') || xfo.includes('sameorigin')) return true;

  const csp = (response.headers.get('content-security-policy') || '').toLowerCase();
  const faMatch = csp.match(/frame-ancestors\s+([^;]+)/);
  if (faMatch && faMatch[1]) {
    const val = faMatch[1].trim();
    if (val === "'none'" || val === "'self'" || !val.includes('*')) {
      return true;
    }
  }
  return false;
}

export async function inspectStreamUrl(url) {
  if (!url || typeof url !== 'string') return { directUrl: null, canEmbed: false };
  const trimmed = url.trim();

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { directUrl: null, canEmbed: false };
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { directUrl: null, canEmbed: false };
  }

  if (DIRECT_MEDIA_PATTERN.test(parsed.pathname)) {
    return { directUrl: parsed.toString(), canEmbed: false };
  }

  try {
    const response = await safeFetchWithRedirects(parsed.toString());
    if (!response) {
      return { directUrl: null, canEmbed: false, deadLink: true };
    }
    if (response.status === 404 || response.status === 410 || !response.ok) {
      return { directUrl: null, canEmbed: false, deadLink: true, statusCode: response.status };
    }

    const canEmbed = !responseBlocksEmbed(response);
    const contentLength = Number(response.headers.get('content-length') || 0);
    if (contentLength > MAX_HTML_BYTES) {
      return { directUrl: null, canEmbed };
    }

    const html = (await response.text()).slice(0, MAX_HTML_BYTES);

    // Detect soft-404 / 410 deleted-file pages returned with HTTP 200
    if (/Error Code:\s*(?:404|410)|deleted by the owner|removed due to? a? copyright/i.test(html)) {
      return { directUrl: null, canEmbed: false, deadLink: true, statusCode: 410 };
    }

    // 1. Extract <source src="..."> or <video src="...">
    const sourceMatch = html.match(/<(?:source|video)[^>]+src=["']([^"']+)["']/i);
    if (sourceMatch && sourceMatch[1]) {
      let directUrl = sourceMatch[1].replace(/&amp;/g, '&').trim();
      if (directUrl.startsWith('//')) directUrl = 'https:' + directUrl;
      try {
        const directParsed = new URL(directUrl, parsed);
        if (directParsed.protocol === 'http:' || directParsed.protocol === 'https:') {
          return { directUrl: directParsed.toString(), canEmbed: true };
        }
      } catch {
        // Ignore malformed extracted URL
      }
    }

    // 2. Extract direct .m3u8 or .mp4 URLs from inline scripts/data attributes
    const mediaMatch = html.match(/https?:\/\/[^\s"'<>\\]+\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i);
    if (mediaMatch && mediaMatch[0]) {
      try {
        const mediaParsed = new URL(mediaMatch[0].replace(/&amp;/g, '&').trim());
        if (mediaParsed.protocol === 'http:' || mediaParsed.protocol === 'https:') {
          return { directUrl: mediaParsed.toString(), canEmbed: true };
        }
      } catch {
        // Ignore malformed extracted URL
      }
    }

    // 3. Extract embeddable player <iframe src="..."> (excluding trackers/ads/captchas)
    const iframeRegex = /<iframe[^>]+src=["']([^"']+)["']/gi;
    let iframeMatch;
    while ((iframeMatch = iframeRegex.exec(html)) !== null) {
      let embedSrc = iframeMatch[1].replace(/&amp;/g, '&').trim();
      if (!embedSrc || embedSrc.startsWith('about:') || embedSrc.startsWith('javascript:')) continue;
      if (embedSrc.startsWith('//')) embedSrc = 'https:' + embedSrc;
      if (/(googletagmanager|doubleclick|googlesyndication|facebook|twitter|recaptcha|hcaptcha|turnstile)/i.test(embedSrc)) continue;
      try {
        const embedParsed = new URL(embedSrc, parsed);
        if (embedParsed.protocol === 'http:' || embedParsed.protocol === 'https:') {
          const embedRes = await safeFetchWithRedirects(embedParsed.toString());
          if (embedRes && embedRes.ok && !responseBlocksEmbed(embedRes)) {
            return { directUrl: embedParsed.toString(), canEmbed: true, isIframeEmbed: true };
          }
        }
      } catch {
        // Try next iframe
      }
    }

    return { directUrl: null, canEmbed };
  } catch (err) {
    console.warn('[Stream Resolver] Inspection error:', err.message);
    return { directUrl: null, canEmbed: false };
  }
}

// Utility to extract direct stream video URLs from web stream portals (e.g. onestream.today)
export async function extractDirectStreamUrl(url) {
  const result = await inspectStreamUrl(url);
  return result.directUrl;
}
