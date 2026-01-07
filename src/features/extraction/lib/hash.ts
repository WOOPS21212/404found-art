import crypto from 'crypto';

/**
 * Generate SHA-256 hash of content for cache detection
 * @param content - README text content
 * @returns Hexadecimal hash string
 */
export function generateContentHash(content: string): string {
  return crypto.createHash('sha256').update(content.trim()).digest('hex');
}

/**
 * Generate URL-safe slug from title
 * @param title - Project title
 * @returns Kebab-case slug
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
