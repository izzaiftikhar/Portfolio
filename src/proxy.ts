
import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  const isLoginPage = pathname === "/admin/login";

  // Only trusted Supabase app_metadata grants admin access.
  const isAdmin = user?.app_metadata?.portfolio_admin === true;

  if (!isAdmin && !isLoginPage) {
    return NextResponse.redirect(
      new URL("/admin/login", request.url)
    );
  }

  if (isAdmin && isLoginPage) {
    return NextResponse.redirect(
      new URL("/admin", request.url)
    );
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
