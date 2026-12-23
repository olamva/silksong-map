import { neon } from "@neondatabase/serverless";

export const query = async <T>(text: string, values: string[]) =>
  (await neon(process.env.DATABASE_URL!).query(text, values)) as T[];
