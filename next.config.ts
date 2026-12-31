import type { NextConfig } from 'next';
// Old addresses from the PHP site. Google moves their ranking to the new ones.
const old: Record<string, string> = {
  index: '/',
  packages: '/trips',
  manali: '/trips?place=manali',
  shimla: '/trips?place=shimla',
  dharamshala: '/trips?place=dharamshala',
  dalhousie: '/trips?place=dalhousie',
  spiti: '/trips?place=spiti',
  privacy: '/privacy',
  terms: '/terms',
  cancellation: '/cancellation',
};
// Pages removed in the redesign, and the page that replaces each.
const removed: Record<string, string> = {
  '/destinations/:place': '/trips?place=:place',
  '/destinations': '/trips',
  '/tours/:path*': '/special-packages',
  '/guides/:path*': '/trips',
  '/roads': '/trips',
  '/find-my-trip': '/trips',
  '/stories': '/',
  '/about': '/contact',
  '/cabs/:route': '/cabs',
};
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ['pdfkit'],
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname, rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2678400, qualities: [70, 75] },
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
  async redirects() {
    return [
      ...Object.entries(old).map(([k, destination]) => ({
        source: `/${k}.php`,
        destination,
        statusCode: 301 as const,
      })),
      ...Object.entries(removed).map(([source, destination]) => ({ source, destination, statusCode: 301 as const })),
      { source: '/admin/:page([a-z_]+).php', destination: '/admin', statusCode: 301 as const },
      { source: '/uploads/photos/:file', destination: '/media/:file', statusCode: 301 as const },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      { source: '/photos/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};
export default config;
