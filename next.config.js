/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        source: '/:slug/c',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/:slug/pd/:code',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=60, s-maxage=600, stale-while-revalidate=86400' },
        ],
      },
      {
        source: '/produse',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/produs',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/produs/:slug/pd/:code',
        destination: '/:slug/pd/:code',
        permanent: true,
      },
      {
        source: '/produse/:slug/pd/:code',
        destination: '/:slug/pd/:code',
        permanent: true,
      },
      {
        source: '/product',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/product/:slug',
        destination: '/produse/:slug',
        permanent: true,
      },
      {
        source: '/product/:slug/pd/:code',
        destination: '/:slug/pd/:code',
        permanent: true,
      },
      {
        source: '/brazi-craciun/c',
        destination: '/brazi-de-craciun/c',
        permanent: true,
      },
      {
        source: '/:slug/calitate-premium/c',
        destination: '/:slug/c',
        permanent: true,
      },
      {
        source: '/:slug/livrare-rapida/c',
        destination: '/:slug/c',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/sitemap-products-:page.xml',
        destination: '/sitemap-products.xml?page=:page',
      },
    ];
  },
};

module.exports = nextConfig;
