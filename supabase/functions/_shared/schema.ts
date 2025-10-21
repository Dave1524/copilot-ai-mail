export function assertHas(obj: any, keys: string[]) {
  if (!obj || typeof obj !== 'object') throw new Error('Body must be a JSON object');
  for (const k of keys) if (!(k in obj)) throw new Error(`Missing required field: ${k}`);
}
