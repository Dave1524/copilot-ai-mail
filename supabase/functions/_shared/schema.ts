export function assertHas(obj: unknown, keys: string[]): void {
  if (!obj || typeof obj !== 'object') throw new Error('Body must be a JSON object');
  for (const key of keys) {
    if (!(key in (obj as Record<string, unknown>))) {
      throw new Error(`Missing required field: ${key}`);
    }
  }
}

export function assertHasAnyRequiredSet(
  obj: unknown,
  requiredSets: Array<string[]>
): void {
  if (!obj || typeof obj !== 'object') throw new Error('Body must be a JSON object');
  const hasSet = requiredSets.some((set) => set.every((k) => k in (obj as Record<string, unknown>)));
  if (!hasSet) {
    const human = requiredSets.map((set) => `[${set.join(', ')}]`).join(' OR ');
    throw new Error(`Missing required fields. Expected one of: ${human}`);
  }
}
