import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  if (pathname.startsWith("/admin")) {
    return NextResponse.redirect(new URL("/content/Home", request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"]
};
