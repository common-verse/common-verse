import { NextResponse, type NextRequest } from "next/server";

/** payload-totp reads the path here; without it, the page for the code redirects to itself. */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/admin/:path*" };
