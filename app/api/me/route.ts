import { NextResponse } from "next/server";
import { getVerifiedUser } from "@/lib/auth-server";

/**
 * GET /api/me
 *
 * Returns the authenticated user's access level based on the server-side
 * ALLOWED_EMAILS and ADMIN_EMAILS secrets (Cloud Secret Manager).
 *
 * This endpoint exists so the client never needs NEXT_PUBLIC_ALLOWED_EMAILS
 * or NEXT_PUBLIC_ADMIN_EMAILS baked into the browser bundle.
 *
 * Returns 200 in all cases — { isAllowed: false } for unauthenticated or
 * unauthorized callers rather than 401, so the client can render the
 * "access denied" screen without special error handling.
 */
export async function GET(req: Request) {
  const user = await getVerifiedUser(req);
  if (!user) {
    return NextResponse.json({ isAllowed: false, isAdmin: false });
  }
  return NextResponse.json({ isAllowed: true, isAdmin: user.isAdmin });
}
