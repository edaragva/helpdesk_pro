// Adaptador para Vercel: reemplaza "@app/sdk" interno de Meta AI
// NO modifica App.tsx, solo le da lo que pide cuando corre fuera de Meta AI
export type SupabaseClient = any;
export type SdkRequestError = any;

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
  // Proxy: cualquier tabla o metodo que pida App.tsx responde con datos locales
  const client: any = {
    from: (table: string) => makeTable(table),
    auth: { getUser: async () => ({ data: { user: null }, error: null }), signInWithPassword: async () => ({ data: null, error: null }), signOut: async () => ({ error: null }) },
    storage: { from: () => ({ upload: async () => ({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
  };
  return client;
}
export default createClient;
