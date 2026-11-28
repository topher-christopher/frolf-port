import { SITE } from '../data/site';

/** Public URL for share links / QR codes (SITE.url, else wherever the site is served). */
export const siteUrl = () => SITE.url || `${window.location.origin}${window.location.pathname}`;

export const prettyUrl = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
