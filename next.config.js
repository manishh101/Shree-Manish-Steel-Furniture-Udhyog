const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Image Optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      // Only Cloudinary is used for product images - no external placeholder sites
    ],
    formats: ['image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [75, 85, 90],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    // Disable dangerous SVG features to prevent XSS
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // Performance Optimizations
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      'react-icons',
      '@heroicons/react',
      'framer-motion',
      'yet-another-react-lightbox',
    ],
    // Scroll restoration for better UX and perceived performance
    scrollRestoration: true,
  },

  // Compiler optimizations
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  // Compression
  compress: true,

  // Power optimization for production
  poweredByHeader: false,

  // Generate ETags for caching
  generateEtags: true,

  // Headers for caching and security
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)',
        headers: [
          {
            key: 'Cache-Control',
            value: process.env.NODE_ENV === 'development'
              ? 'no-store'
              : 'public, max-age=3600, must-revalidate',
          },
        ],
      },
      // Next.js manages chunk caching: no-store in development and immutable
      // only for content-hashed production assets. Public JS/CSS uses its default.
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(), microphone=(), camera=()',
          },
          // Content Security Policy - prevents XSS attacks
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdn.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self' https:; frame-src https://www.google.com https://maps.google.com https://www.google.com/maps/; frame-ancestors 'self'",
          },
        ],
      },
    ];
  },

  // Redirects for SEO - www to non-www
  // NOTE: Make sure Vercel Dashboard has manishsteel.com.np as PRIMARY domain
  // and www.manishsteel.com.np redirects TO the primary (not the other way around)
  async redirects() {
    return [
      // Redirect www to non-www (canonical URL)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.manishsteel.com.np' }],
        destination: 'https://manishsteel.com.np/:path*',
        permanent: true,
      },
      // Redirect malformed product URLs (products.id -> products/id)
      // This handles old indexed URLs or external links with wrong format
      {
        source: '/products\\.:productId',
        destination: '/products/:productId',
        permanent: true,
      },
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
