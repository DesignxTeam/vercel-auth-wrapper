import { NextRequest, NextResponse } from 'next/server'
import { readFileSync, existsSync, statSync } from 'fs'
import path from 'path'

const SITE_DIR = path.join(process.cwd(), 'site')

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.map': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'text/xml; charset=utf-8',
}

function resolve(segments: string[]): string | null {
  const requested = path.join(SITE_DIR, ...segments)

  // Directory traversal guard
  if (!requested.startsWith(SITE_DIR)) return null

  if (existsSync(requested) && !statSync(requested).isDirectory()) {
    return requested
  }

  // Try appending index.html (SPA / directory index)
  const withIndex = path.join(requested, 'index.html')
  if (existsSync(withIndex)) return withIndex

  // SPA fallback: serve root index.html for unknown paths
  const rootIndex = path.join(SITE_DIR, 'index.html')
  if (existsSync(rootIndex)) return rootIndex

  return null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const { path: segments = [] } = await params
  const filePath = resolve(segments)

  if (!filePath) {
    return new NextResponse(
      '<h1>404 — No site content found</h1><p>Drop your build output into the <code>site/</code> directory.</p>',
      { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    )
  }

  const content = readFileSync(filePath)
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME[ext] ?? 'application/octet-stream'

  return new NextResponse(content, {
    headers: {
      'Content-Type': contentType,
      // Cache static assets aggressively, HTML never
      'Cache-Control': ext === '.html'
        ? 'no-cache, no-store, must-revalidate'
        : 'public, max-age=31536000, immutable',
    },
  })
}
