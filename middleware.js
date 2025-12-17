import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export const middleware = withAuth(
  function middleware(req) {
    const pathname = req.nextUrl.pathname;
    const token = req.nextauth.token;
    const userRole = token?.role;

    // Public routes - no auth required
    const publicRoutes = ["/", "/auth/signin", "/auth/signup", "/auth/verify"];
    if (publicRoutes.includes(pathname)) {
      return NextResponse.next();
    }

    // Redirect if not authenticated
    if (!token) {
      return NextResponse.redirect(
        new URL(`/auth/signin?callbackUrl=${pathname}`, req.url)
      );
    }

    // Admin routes - SUPER_ADMIN and ADMIN only
    if (pathname.startsWith("/admin")) {
      if (!["SUPER_ADMIN", "ADMIN"].includes(userRole)) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Instructor routes - INSTRUCTOR and above only
    if (pathname.startsWith("/instructor")) {
      if (!["SUPER_ADMIN", "ADMIN", "INSTRUCTOR"].includes(userRole)) {
        return NextResponse.redirect(new URL("/courses", req.url));
      }
    }

    // Student routes - available to all authenticated users
    if (pathname.startsWith("/student") || pathname.startsWith("/courses")) {
      // All authenticated users can access
    }

    // Teach route - available to all authenticated users
    if (pathname === "/teach") {
      // All authenticated users can access
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: [
    // Protected routes
    "/dashboard/:path*",
    "/admin/:path*",
    "/instructor/:path*",
    "/student/:path*",
    "/courses/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/account/:path*",
    "/teach",
  ],
};
