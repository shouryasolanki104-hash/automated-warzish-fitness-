import { withAuth } from "next-auth/middleware";

// Protect member + admin pages. Unauthenticated visitors are sent to the login page ("/").
// Role checks (ADMIN only) are done inside the admin layout and admin API routes.
export default withAuth({
  pages: { signIn: "/" },
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
