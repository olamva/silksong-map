export interface Mark {
  found: boolean;
  at: number;
}

export interface Save {
  id: string;
  name: string;
  steel: boolean;
  dlc: boolean;
  createdAt: number;
  at: number;
  marks: Record<string, Mark>;
  deleted?: boolean;
}

export type Saves = Record<string, Save>;

export const maxSaves = 4;

export const createSave = (name: string): Save => ({
  id: crypto.randomUUID(),
  name,
  steel: false,
  dlc: true,
  createdAt: Date.now(),
  at: Date.now(),
  marks: {},
});

export const liveSaves = (saves: Saves) =>
  Object.values(saves)
    .filter((save) => !save.deleted)
    .toSorted((a, b) => a.createdAt - b.createdAt);

export const lastUsed = ({ at, marks }: Save) =>
  Math.max(at, ...Object.values(marks).map((mark) => mark.at));

export const foundIds = ({ marks }: Save) =>
  Object.keys(marks).filter((id) => marks[id]!.found);

export const withFound = (save: Save, ids: string[]): Save => {
  const found = new Set(ids);
  const at = Date.now();
  const changed = [...new Set([...Object.keys(save.marks), ...ids])].filter(
    (id) => !!save.marks[id]?.found !== found.has(id),
  );
  return {
    ...save,
    marks: {
      ...save.marks,
      ...Object.fromEntries(
        changed.map((id) => [id, { found: found.has(id), at }]),
      ),
    },
  };
};

const mergeRecords = <T>(
  a: Record<string, T>,
  b: Record<string, T>,
  merge: (a: T, b: T) => T,
): Record<string, T> => ({
  ...a,
  ...Object.fromEntries(
    Object.entries(b).map(([id, value]) => [
      id,
      Object.hasOwn(a, id) ? merge(a[id]!, value) : value,
    ]),
  ),
});

const newest = <T extends { at: number }>(a: T, b: T) => (a.at > b.at ? a : b);

const mergeSave = (a: Save, b: Save): Save => {
  if (a.deleted) return a;
  if (b.deleted) return b;
  return { ...newest(a, b), marks: mergeRecords(a.marks, b.marks, newest) };
};

export const mergeSaves = (a: Saves, b: Saves): Saves =>
  mergeRecords(a, b, mergeSave);

export const adoptGuests = (saves: Saves, guests: Saves) => {
  const waiting = liveSaves(guests).filter(({ id }) => !saves[id]);
  const adopted = waiting.slice(
    0,
    Math.max(0, maxSaves - liveSaves(saves).length),
  );
  const toRecord = (list: Save[]): Saves =>
    Object.fromEntries(list.map((save) => [save.id, save]));
  return {
    saves: { ...saves, ...toRecord(adopted) },
    guests: toRecord(waiting.slice(adopted.length)),
    adopted: adopted.length > 0,
  };
};
