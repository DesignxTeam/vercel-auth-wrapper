import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'auth-token'
const EXPIRY = '7d'

function getSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) throw new Error('AUTH_SECRET environment variable is not set.')
  return new TextEncoder().encode(secret)
}

/** Parse AUTH_USERS env var: "alice:pw1,bob:pw2" → { alice: 'pw1', bob: 'pw2' } */
export function parseUsers(): Record<string, string> {
  const raw = process.env.AUTH_USERS ?? ''
  return Object.fromEntries(
    raw
      .split(',')
      .filter(Boolean)
      .map(pair => {
        const idx = pair.indexOf(':')
        if (idx === -1) return ['', ''] // malformed, ignored
        return [pair.slice(0, idx).trim(), pair.slice(idx + 1)]
      })
      .filter(([u]) => u.length > 0)
  )
}

export async function signToken(username: string): Promise<string> {
  return new SignJWT({ sub: username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(EXPIRY)
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<{ sub: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as { sub: string }
  } catch {
    return null
  }
}

/** Read the auth cookie from the current request (server-side). */
export async function getSession() {
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  if (!token) return null
  return verifyToken(token)
}

export { COOKIE_NAME }
