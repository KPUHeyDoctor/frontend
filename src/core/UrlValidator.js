/**
 * Validates external URLs and performs safe external window navigation
 * to prevent javascript: URI injection and reverse tabnabbing.
 */
export class UrlValidator {
  static ALLOWED_PROTOCOLS = new Set(['https:']);

  static isSafeExternalUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
      return false;
    }
    try {
      const parsed = new URL(rawUrl);
      return UrlValidator.ALLOWED_PROTOCOLS.has(parsed.protocol);
    } catch {
      return false;
    }
  }

  static openExternal(rawUrl) {
    if (!UrlValidator.isSafeExternalUrl(rawUrl)) {
      return false;
    }
    window.open(rawUrl, '_blank', 'noopener,noreferrer');
    return true;
  }
}
