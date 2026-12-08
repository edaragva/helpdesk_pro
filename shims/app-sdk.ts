// Adaptador para Vercel: reemplaza "@app/sdk" interno de Meta AI
// Cubre lo que piden App.tsx (createClient) y api.ts (defineApi, mutation, query)
export type SupabaseClient = any;

// SdkRequestError debe ser VALOR, no solo type, porque App.tsx lo importa sin "type"
export class SdkRequestError extends Error {
  code?: string;
  constructor(message?: string, code?: string) {
    super(message);
    this.name = 'SdkRequestError';
    this.code = code;
  }
}

function makeTable(table: string) {
  const key = 'hd_' + table;
  const getAll = () => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  };
  const saveAll = (rows: any[]) => localStorage.setItem(key, JSON.stringify(rows));
  return {
    select: async (_cols?: string) => ({ data: getAll(), error: null }),
    insert: async (row: any) => {
      const rows = getAll();
      const r = Array.isArray(row) ? row : [row];
      rows.push(...r); saveAll(rows);
      return { data: r, error: null };
    },
    update: async (patch: any) => ({ data: [patch], error: null }),
    delete: async () => ({ data: [], error: null }),
    eq: function(){ return this; },
    order: function(){ return this; },
    single: async () => ({ data: getAll()[0] || null, error: null }),
  };
}

export function createClient(_api?: any): any {
  const client: any = {
    from: (table: string) => makeTable(table),
    auth: { getUser: async () => ({ data: { user: null }, error: null }), signInWithPassword: async () => ({ data: null, error: null }), signOut: async () => ({ error: null }) },
    storage: { from: () => ({ upload: async () => ({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
  };
  return client;
}

export function query(def: any) { return def; }
export function mutation(def: any) { return def; }

export function defineApi(procedures: Record<string, any>): any {
  const api: any = {};
  for (const key of Object.keys(procedures)) {
    const v = procedures[key];
    api[key] = async (...args: any[]) => {
      try {
        if (typeof v === 'function') return await v(...args);
        if (v && typeof v.handler === 'function') return await v.handler(...args);
        return null;
      } catch { return null; }
    };
  }
  return api;
}

export default createClient;
