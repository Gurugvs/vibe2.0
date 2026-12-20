/**
 * Validates that an external URL uses a safe HTTP(S) protocol.
 * Returns the trimmed URL string if safe, or null if invalid/unsafe (e.g. javascript:, data:).
 */
export function safeExternalUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Extracts a Google Drive File ID from common Drive share/view/open/uc URLs.
 */
export function getGoogleDriveFileId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed.includes('drive.google.com')) return null;

  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];

  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (idMatch && idMatch[1]) return idMatch[1];

  return null;
}

export function isGoogleDriveFolderUrl(rawUrl) {
  return typeof rawUrl === 'string' && /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/[a-zA-Z0-9_-]+/.test(rawUrl);
}

/**
 * Converts a Google Drive file share URL into a direct download URL;
 * leaves folder URLs and non-Drive URLs unchanged.
 */
export function toGoogleDriveDownloadUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const fileId = getGoogleDriveFileId(rawUrl);
  if (fileId) {
    return `https://drive.google.com/uc?export=download&id=${fileId}`;
  }
  return rawUrl.trim();
}

/**
 * Validates that a download URL uses a safe HTTP(S) or magnet: protocol.
 * Also converts Google Drive file share URLs to direct download URLs.
 */
export function safeDownloadUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (/^magnet:\?xt=urn:/i.test(trimmed)) {
    return trimmed;
  }

  const httpSafe = safeExternalUrl(trimmed);
  if (!httpSafe) return null;
  return toGoogleDriveDownloadUrl(httpSafe);
}

/**
 * Converts a Google Drive file share URL into an embeddable preview URL.
 */
export function toGoogleDrivePreviewUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const fileId = getGoogleDriveFileId(rawUrl);
  if (fileId) {
    return `https://drive.google.com/file/d/${fileId}/preview`;
  }
  return rawUrl.trim();
}
