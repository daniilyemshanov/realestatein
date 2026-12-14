const ALLOWED_IMAGE_PROTOCOLS = new Set(["https:", "http:"]);

export function sanitizeInternalLink(rawLink, fallback = "/Properties") {
  if (typeof rawLink !== "string") return fallback;
  const trimmed = rawLink.trim();
  if (!trimmed) return fallback;

  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;

  // Reject protocol-relative URLs (//evil.com), control chars, or embedded schemes
  if (
    normalized.startsWith("//") ||
    /[\r\n\t]/.test(normalized) ||
    /^\/?(javascript|data|vbscript):/i.test(trimmed)
  ) {
    return fallback;
  }

  return normalized;
}

export function sanitizeImageUrl(rawUrl, fallback = "/property-placeholder.svg") {
  if (typeof rawUrl !== "string") return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\r\n\t]/.test(trimmed)) return fallback;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (ALLOWED_IMAGE_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return fallback;
  }

  return fallback;
}
