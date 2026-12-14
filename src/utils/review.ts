/**
 * Reads review property values from a review detail.
 */
export function reviewValues(values: unknown): Record<string, unknown> {
  if (values && typeof values === "object") {
    return values as Record<string, unknown>;
  }
  return {};
}

/**
 * Reads a numeric property value.
 */
export function numberValue(values: Record<string, unknown>, key: string): number | null {
  const value = values[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Reads a string property value.
 */
export function stringValue(values: Record<string, unknown>, key: string): string {
  const value = values[key];
  return typeof value === "string" ? value : "";
}

/**
 * Reads an array property value.
 */
export function arrayValue(values: Record<string, unknown>, key: string): string[] {
  const value = values[key];
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

/**
 * Builds a five-star display string from a rating and rating maximum.
 */
export function ratingStars(rating: number | null, ratingMax: number | null): string {
  if (rating == null) return "";
  const max = ratingMax && ratingMax > 0 ? ratingMax : 100;
  const filled = Math.max(0, Math.min(5, Math.round((rating / max) * 5)));
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}
