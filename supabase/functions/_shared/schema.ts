export function assertHas(obj: unknown, keys: string[]) {
  if (!obj || typeof obj !== 'object') throw new Error('Body must be a JSON object');
  for (const key of keys) {
    if (!(key in (obj as Record<string, unknown>))) {
      throw new Error(`Missing required field: ${key}`);
    }
  }
}
