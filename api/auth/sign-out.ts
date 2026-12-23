import { endSession, redirectHome } from "../../server/session.ts";

export const POST = async (request: Request) =>
  redirectHome(...(await endSession(request)));
