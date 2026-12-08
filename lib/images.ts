/**
 * Google Drive share links do not render in <img> tags. Convert them to the
 * thumbnail endpoint the proxy-image route can fetch.
 */
export function convertDriveLink(url: string): string {
  const match = url.match(/drive\.google\.com\/file\/d\/([^/]+)/)
  return match
    ? `https://drive.google.com/thumbnail?id=${match[1]}&sz=w800`
    : url
}

/**
 * Nested PostgREST embeds do not guarantee row order, so sort explicitly to
 * keep the "first uploaded" photo stable.
 */
export function sortPhotosByID<T extends { photoID: number }>(
  photos: T[]
): T[] {
  return [...photos].sort((a, b) => a.photoID - b.photoID)
}

/** Route an image URL through the same-origin proxy so remote hosts render. */
export function photoProxyUrl(filePath: string): string {
  return `/api/proxy-image?url=${encodeURIComponent(convertDriveLink(filePath))}`
}
