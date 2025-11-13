import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if user is trying to access auth pages while authenticated
  if (pathname.startsWith('/auth/')) {
    const sessionCookie = request.cookies.get('auth-session')
    if (sessionCookie && !pathname.includes('/signout')) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // Check if user is trying to access protected routes without authentication
  const protectedRoutes = ['/interview', '/dashboard']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (isProtectedRoute) {
    const sessionCookie = request.cookies.get('auth-session')
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/auth/signin', request.url))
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
