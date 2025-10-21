import { supabase } from '@/integrations/supabase/client';

export async function invokeEdge<Req extends object, Res = unknown>(
  fnName: 'summarize-email' | 'classify-email',
  body: Req
): Promise<Res> {
  const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
  if (sessErr) throw sessErr as Error;
  const token = sessionData?.session?.access_token;
  if (!token) {
    throw new Error('No user session token. Please sign in before invoking Edge functions.');
  }

  const { data, error } = await supabase.functions.invoke<Res>(fnName, {
    body,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (error) throw error as Error;
  return data as Res;
}
