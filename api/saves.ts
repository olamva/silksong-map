import { query } from "../server/db.ts";
import { maxLength, parseSaves } from "../server/saves.ts";
import { sessionAccount } from "../server/session.ts";
import { mergeSaves, type Saves } from "../src/saves.ts";

export const POST = async (request: Request) => {
  const account = await sessionAccount(request);
  if (!account) return new Response("Signed out", { status: 401 });
  const incoming = parseSaves(await request.text());
  if (!incoming) return new Response("Invalid saves", { status: 400 });
  const [stored] = await query<{ data: Saves }>(
    "SELECT data FROM saves WHERE account = $1",
    [account],
  );
  const merged = mergeSaves(stored?.data ?? {}, incoming);
  const text = JSON.stringify(merged);
  if (text.length > maxLength)
    return new Response("Saves too large", { status: 413 });
  await query(
    "INSERT INTO saves (account, data) VALUES ($1, $2) ON CONFLICT (account) DO UPDATE SET data = EXCLUDED.data",
    [account, text],
  );
  return Response.json(merged);
};
