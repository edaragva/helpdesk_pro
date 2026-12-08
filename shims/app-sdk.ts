// Adaptador para Vercel: reemplaza "@app/sdk" interno de Meta AI
export type SupabaseClient = any;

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
        if (typeof v === 'function') {
          const res = await v(...args);
          // Si el handler devuelve null, devolver lista vacia para no romper .map
          if (res === null || res === undefined) {
            const empty: any = [];
            empty.data = [];
            empty.error = null;
            return empty;
          }
          return res;
        }
        if (v && typeof v.handler === 'function') {
          const res = await v.handler(...args);
          if (res === null || res === undefined) {
            const empty: any = [];
            empty.data = [];
            empty.error = null;
            return empty;
          }
          return res;
        }
        // Por defecto: lista vacia que tambien funciona como { data: [] }
        const empty: any = [];
        empty.data = [];
        empty.error = null;
        return empty;
      } catch {
        const empty: any = [];
        empty.data = [];
        empty.error = null;
        return empty;
      }
    };
  }
  return api;
}

export default createClient;
