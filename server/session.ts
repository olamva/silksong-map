import { createHash, randomBytes } from "node:crypto";
import { query } from "./db.ts";

const year = 60 * 60 * 24 * 365;

export const hash = (text: string) =>
  createHash("sha256").update(text).digest("hex");

export const readCookie = (request: Request, name: string) =>
  request.headers
    .get("cookie")
    ?.split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);

export const redirectHome = (...cookies: string[]) =>
  new Response(null, {
    status: 302,
    headers: [
      ["location", "/"],
      ...cookies.map((cookie): [string, string] => ["set-cookie", cookie]),
    ],
  });

const sessionCookies = (token: string, account: string, maxAge: number) => [
  `session=${token}; Path=/api; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`,
  `account=${account}; Path=/; Max-Age=${maxAge}; Secure; SameSite=Lax`,
];

export const startSession = async (account: string) => {
  const token = randomBytes(32).toString("base64url");
  await query("INSERT INTO sessions (token, account) VALUES ($1, $2)", [
    hash(token),
    account,
  ]);
  return sessionCookies(token, account, year);
};

export const sessionAccount = async (request: Request) => {
  const token = readCookie(request, "session");
  if (!token) return undefined;
  const [session] = await query<{ account: string }>(
    "SELECT account FROM sessions WHERE token = $1 AND created_at > now() - interval '1 year'",
    [hash(token)],
  );
  return session?.account;
};

export const endSession = async (request: Request) => {
  const token = readCookie(request, "session");
  if (token)
    await query("DELETE FROM sessions WHERE token = $1", [hash(token)]);
  return sessionCookies("", "", 0);
};
