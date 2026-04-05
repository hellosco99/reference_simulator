import { NextRequest, NextResponse } from 'next/server';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Validate UUID parameters in routes
  if (path.startsWith('/sim/')) {
    const token = path.split('/')[2];
    if (token && !UUID_REGEX.test(token)) {
      return NextResponse.redirect(new URL('/not-found', request.url));
    }
  }

  if (path.startsWith('/report/')) {
    const token = path.split('/')[2];
    if (token && !UUID_REGEX.test(token)) {
      return NextResponse.redirect(new URL('/not-found', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*', '/hr/:path*', '/sim/:path*', '/report/:path*'],
};
