/** @type {import('next').NextConfig} */
const nextConfig = {
  // Performance optimizations
  swcMinify: true,
  reactStrictMode: true,
  
  // Optimize JavaScript bundles
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
    // Enable optimized package imports
    optimizePackageImports: ['lucide-react', '@aws-sdk/client-bedrock-agent'],
  },
}

module.exports = nextConfig
