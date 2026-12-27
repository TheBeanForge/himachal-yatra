import type { NextConfig } from 'next';
// Old addresses from the PHP site. Google moves their ranking to the new ones.
const old: Record<string, string> = { index: '/', packages: '/trips', manali: '/destinations/manali', shimla: '/destinations/shimla', dharamshala: '/destinations/dharamshala', dalhousie: '/destinations/dalhousie', spiti: '/destinations/spiti', privacy: '/privacy', terms: '/terms', cancellation: '/cancellation' };
const config: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2678400, qualities: [70, 75] },
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
  async redirects() {
    return [
      ...Object.entries(old).map(([k, destination]) => ({ source: `/${k}.php`, destination, statusCode: 301 as const })),
      { source: '/admin/:page([a-z_]+).php', destination: '/admin', statusCode: 301 as const },
      { source: '/uploads/photos/:file', destination: '/media/:file', statusCode: 301 as const },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
      { source: '/photos/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
    ];
  },
};
export default config;
