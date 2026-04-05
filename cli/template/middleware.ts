import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
 
export async function middleware(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    const { pathname } = request.nextUrl;
 
    // THIS IS NOT SECURE!
    // This is the recommended approach to optimistically redirect users
    // We recommend handling auth checks in each page/route
    
    // If user is authenticated and tries to access auth pages, redirect to home
    if (sessionCookie && (pathname === "/login" || pathname === "/signup")) {
        return NextResponse.redirect(new URL("/", request.url));
    }
    
    // If user is not authenticated and tries to access protected routes, redirect to login
    if (!sessionCookie && pathname !== "/login" && pathname !== "/signup") {
        return NextResponse.redirect(new URL("/login", request.url));
    }
 
    return NextResponse.next();
}
 
export const config = {
    matcher: ["/", "/dashboard", "/login", "/signup"], // Specify the routes the middleware applies to
};