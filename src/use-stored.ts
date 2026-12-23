import { useEffect, useState } from "react";

export const read = <T>(key: string, initial: T | (() => T)): T => {
  const fallback = () =>
    initial instanceof Function ? initial() : (initial as T);
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback();
  } catch {
    return fallback();
  }
};

export const useStored = <T>(key: string, initial: T | (() => T)) => {
  const [value, setValue] = useState(() => read(key, initial));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(error);
    }
  }, [key, value]);
  return [value, setValue] as const;
};
