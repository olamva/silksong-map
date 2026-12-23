import {
  hash,
  readCookie,
  redirectHome,
  startSession,
} from "../../server/session.ts";

const googleAccount = async (code: string, redirectUri: string) => {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
    }),
  });
  if (!response.ok) throw new Error(`Google returned ${response.status}`);
  const { id_token } = (await response.json()) as { id_token: string };
  const { sub } = JSON.parse(
    Buffer.from(id_token.split(".")[1]!, "base64url").toString(),
  ) as { sub: string };
  return hash(sub);
};

export const GET = async (request: Request) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = readCookie(request, "oauth");
  if (!code || !state || url.searchParams.get("state") !== state)
    return redirectHome();
  const account = await googleAccount(code, `${url.origin}${url.pathname}`);
  return redirectHome(
    "oauth=; Path=/api/auth; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
    ...(await startSession(account)),
  );
};
