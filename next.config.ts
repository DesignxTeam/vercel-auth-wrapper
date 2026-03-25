import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Bundle the /site directory into the serverless function so files are
  // accessible at runtime on Vercel (Edge/Node runtimes read from the
  // deployment bundle, not the filesystem).
  outputFileTracingIncludes: {
    '/[[...path]]': ['./site/**/*'],
  },
}

export default nextConfig
