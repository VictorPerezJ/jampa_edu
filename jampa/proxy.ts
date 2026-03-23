import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get('jampa_token')?.value

  const isDashboard = pathname.startsWith('/dashboard')
  const isLogin = pathname === '/login'

  if (isDashboard) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url))
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET!)
      return NextResponse.next()
    } catch {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  if (isLogin && token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET!)
      return NextResponse.redirect(new URL('/dashboard', req.url))
    } catch {
      return NextResponse.next()
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/login'],
}