import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  cacheComponents: true,
  poweredByHeader: false,
  typedRoutes: true,
  transpilePackages: ['@jump/ui'],

  experimental: {
    turbopackFileSystemCacheForDev: true,
  },
}

export default nextConfig
