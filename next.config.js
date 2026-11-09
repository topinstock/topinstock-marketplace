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
      // ── Legacy Product Paths (eMAG & Shopify migration) ──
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
        source: '/products',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/products/:slug',
        destination: '/produse/:slug',
        permanent: true,
      },
      // ── Legacy Shopify Collections ──
      {
        source: '/collections',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/collections/all',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/collections/all/:path*',
        destination: '/produse',
        permanent: true,
      },
      {
        source: '/collections/:slug',
        destination: '/:slug/c',
        permanent: true,
      },
      {
        source: '/collections/:cat/products/:slug',
        destination: '/produse/:slug',
        permanent: true,
      },
      // ── Legacy Shopify Pages & Information ──
      {
        source: '/pages/contact',
        destination: '/despre',
        permanent: true,
      },
      {
        source: '/pages/despre-noi',
        destination: '/despre',
        permanent: true,
      },
      {
        source: '/pages/termeni-si-conditii',
        destination: '/termeni',
        permanent: true,
      },
      {
        source: '/pages/politica-de-confidentialitate',
        destination: '/confidentialitate',
        permanent: true,
      },
      {
        source: '/pages/politica-de-retur',
        destination: '/ajutor/returnuri',
        permanent: true,
      },
      {
        source: '/pages/livrare',
        destination: '/ajutor/livrare',
        permanent: true,
      },
      {
        source: '/pages/cum-cumpar',
        destination: '/ajutor/cum-cumpar',
        permanent: true,
      },
      {
        source: '/pages/intrebari-frecvente',
        destination: '/ajutor',
        permanent: true,
      },
      {
        source: '/pages/:slug*',
        destination: '/ajutor',
        permanent: true,
      },
      {
        source: '/policies/terms-of-service',
        destination: '/termeni',
        permanent: true,
      },
      {
        source: '/policies/privacy-policy',
        destination: '/confidentialitate',
        permanent: true,
      },
      {
        source: '/policies/refund-policy',
        destination: '/ajutor/returnuri',
        permanent: true,
      },
      {
        source: '/policies/shipping-policy',
        destination: '/ajutor/livrare',
        permanent: true,
      },
      {
        source: '/policies/:slug*',
        destination: '/termeni',
        permanent: true,
      },
      {
        source: '/blogs/:slug*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/cart',
        destination: '/cos',
        permanent: true,
      },
      {
        source: '/account/:slug*',
        destination: '/cont',
        permanent: true,
      },
      // ── Specific Aliases & Category Redirects ──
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
