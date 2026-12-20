/**
 * Local preview mode: QCONVERT_DRAFT=1 (or `npm run build:draft`).
 * Ignores review/draft gates for units, pairs, and guides. Never deploy draft builds.
 */
export const isDraftBuild = process.env.QCONVERT_DRAFT === '1';

export const SITE_URL = 'https://qconvert.app';
