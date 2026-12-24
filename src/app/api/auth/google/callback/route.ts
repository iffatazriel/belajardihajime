import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { store } from "@/lib/store";
import { setSessionCookie } from "@/lib/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || url.origin;

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret || !code || !state) {
    return NextResponse.redirect(
      new URL("/login?error=google_failed", baseUrl)
    );
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("nihongo_oauth_state")?.value;
  cookieStore.delete("nihongo_oauth_state");

  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(
      new URL("/login?error=google_state_invalid", baseUrl)
    );
  }

  try {
    const redirectUri = `${baseUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=google_token_error", baseUrl)
      );
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(
        new URL("/login?error=google_token_error", baseUrl)
      );
    }

    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    if (!profileRes.ok) {
      return NextResponse.redirect(
        new URL("/login?error=google_profile_error", baseUrl)
      );
    }

    const profile = (await profileRes.json()) as {
      email?: string;
      name?: string;
    };
    if (!profile.email) {
      return NextResponse.redirect(
        new URL("/login?error=google_no_email", baseUrl)
      );
    }

    const user = await store.findOrCreateGoogleUser({
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const dest =
      user.role === "admin"
        ? "/admin"
        : user.placementDone
          ? "/app"
          : "/app/placement";

    return NextResponse.redirect(new URL(dest, baseUrl));
  } catch {
    return NextResponse.redirect(
      new URL("/login?error=google_failed", baseUrl)
    );
  }
}
