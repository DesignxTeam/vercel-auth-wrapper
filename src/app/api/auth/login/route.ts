import { NextRequest, NextResponse } from 'next/server'
import { parseUsers, signToken, COOKIE_NAME } from '@/lib/auth'

export async function POST(request: NextRequest) {
  let username: string, password: string
  try {
    ;({ username, password } = await request.json())
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!username || !password) {
    return NextResponse.json({ error: 'Username and password are required' }, { status: 400 })
  }

  const users = parseUsers()
  if (!users[username] || users[username] !== password) {
    // Use a fixed-time response to prevent user enumeration
    await new Promise(r => setTimeout(r, 300))
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  }

  const token = await signToken(username)

  const response = NextResponse.json({ ok: true })
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })

  return response
}
