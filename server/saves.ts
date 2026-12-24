import type { Save, Saves } from "../src/saves.ts";

export const maxLength = 200_000;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasStamps = (value: unknown) =>
  isObject(value) &&
  Object.values(value).every(
    (entry) => isObject(entry) && typeof entry.at === "number",
  );

const isSave = (value: unknown): value is Save =>
  isObject(value) &&
  [value.id, value.name].every((field) => typeof field === "string") &&
  ["undefined", "number"].includes(typeof value.act) &&
  ["undefined", "boolean"].includes(typeof value.percentOnly) &&
  Array.isArray(value.hidden ?? []) &&
  [value.steel, value.dlc].every((field) => typeof field === "boolean") &&
  [value.createdAt, value.at].every((field) => typeof field === "number") &&
  [value.found, value.counts, value.markers].every(hasStamps);

export const parseSaves = (text: string): Saves | null => {
  if (text.length > maxLength) return null;
  try {
    const saves: unknown = JSON.parse(text);
    return isObject(saves) && Object.values(saves).every(isSave)
      ? (saves as Saves)
      : null;
  } catch {
    return null;
  }
};
