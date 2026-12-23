import type { Mark, Save, Saves } from "../src/saves.ts";

export const maxLength = 200_000;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isMark = (value: unknown): value is Mark =>
  isObject(value) &&
  typeof value.found === "boolean" &&
  typeof value.at === "number";

const isSave = (value: unknown): value is Save =>
  isObject(value) &&
  [value.id, value.name].every((field) => typeof field === "string") &&
  [value.steel, value.dlc].every((field) => typeof field === "boolean") &&
  [value.createdAt, value.at].every((field) => typeof field === "number") &&
  isObject(value.marks) &&
  Object.values(value.marks).every(isMark);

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
