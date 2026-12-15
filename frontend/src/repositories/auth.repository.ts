import type { Session, User } from '@supabase/supabase-js';

import { normalizeSupabaseError } from '@/lib/errors';
import { SITE_URL } from '@/lib/seo';
import { getSupabase } from '@/lib/supabase';

export type { Session, User } from '@supabase/supabase-js';

export const authRepository = {
  async signInWithPassword(email: string, password: string): Promise<void> {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw normalizeSupabaseError(error);
  },

  async signOut(): Promise<void> {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.signOut();
    if (error) throw normalizeSupabaseError(error);
  },

  async sendPasswordReset(email: string): Promise<void> {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${SITE_URL}/staff/reset`,
    });
    if (error) throw normalizeSupabaseError(error);
  },

  async updatePassword(password: string): Promise<void> {
    const supabase = await getSupabase();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw normalizeSupabaseError(error);
  },

  async getSession(): Promise<Session | null> {
    const supabase = await getSupabase();
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async getUser(): Promise<User | null> {
    const supabase = await getSupabase();
    const { data } = await supabase.auth.getUser();
    return data.user;
  },

  /**
   * Subscribes once the (lazily loaded) client is ready. The returned
   * function is safe to call at any time — before the client loads it just
   * cancels the pending subscription.
   */
  onAuthStateChange(callback: (session: Session | null) => void): () => void {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    void getSupabase().then((supabase) => {
      if (cancelled) return;
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        callback(session);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  },
};
