import { randomBytes } from "node:crypto";

export const GET = (request: Request) => {
  const state = randomBytes(32).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: new URL("/api/auth/callback", request.url).href,
    response_type: "code",
    scope: "openid",
    prompt: "select_account",
    state,
  }).toString();
  return new Response(null, {
    status: 302,
    headers: {
      location: url.href,
      "set-cookie": `oauth=${state}; Path=/api/auth; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
    },
  });
};
