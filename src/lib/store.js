import { useSyncExternalStore } from 'react';
import { store as supa } from './storeSupabase.js';
import { store as local } from './storeLocal.js';

// Sem as chaves do Supabase no .env, o site roda em modo demonstração.
export const temSupabase = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
export const store = temSupabase ? supa : local;

export const useRanking = () => useSyncExternalStore(store.subscribe, store.get);
