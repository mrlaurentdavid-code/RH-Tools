import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from './lib/jwt'

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value
  const { pathname } = request.nextUrl

  // Public routes
  const publicRoutes = ['/login']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // If accessing login while authenticated, redirect to dashboard
  if (isPublicRoute && token && await verifyToken(token)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Protected routes - redirect to login if not authenticated
  if (!isPublicRoute && pathname !== '/' && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Verify token validity
  if (!isPublicRoute && token) {
    const payload = await verifyToken(token)
    if (!payload) {
      const response = NextResponse.redirect(new URL('/login', request.url))
      response.cookies.delete('auth_token')
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
