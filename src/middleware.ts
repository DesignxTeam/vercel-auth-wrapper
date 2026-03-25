import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'

/** Paths that are always accessible without authentication. */
const PUBLIC_PREFIXES = ['/login', '/api/auth']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow login page and auth API routes
  if (PUBLIC_PREFIXES.some(p => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Allow Next.js internal paths
  if (pathname.startsWith('/_next')) {
    return NextResponse.next()
  }

  const token = request.cookies.get('auth-token')?.value

  if (token) {
    const payload = await verifyToken(token)
    if (payload) return NextResponse.next()
  }

  // Not authenticated — redirect to login, preserving the intended destination
  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('from', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  // Run on everything except static Next.js assets and favicon
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
