// Adaptador para Vercel: reemplaza "@app/sdk" interno de Meta AI
// NO modifica App.tsx, solo le da lo que pide cuando corre fuera de Meta AI
export type SupabaseClient = any;

export class SdkRequestError extends Error {
  code?: string;
  constructor(message?: string, code?: string) {
    super(message);
    this.name = 'SdkRequestError';
    this.code = code;
  }
}

function getAll(table: string): any[] {
  try { return JSON.parse(localStorage.getItem('hd_' + table) || '[]'); } catch { return []; }
}
function saveAll(table: string, rows: any[]) {
  try { localStorage.setItem('hd_' + table, JSON.stringify(rows)); } catch {}
}

// Constructor encadenable tipo Supabase: select().eq().order().returns().single()
function makeBuilder(table: string, op: string, payload?: any): any {
  let executed = false;
  let cached: any = null;

  function compute(): any {
    if (executed) return cached;
    executed = true;
    if (op === 'insert' || op === 'upsert') {
      const rows = getAll(table);
      const r = Array.isArray(payload) ? payload : [payload];
      const withId = r.map((x: any, i: number) => ({ id: Date.now() + i, ...x }));
      rows.push(...withId); saveAll(table, rows);
      cached = { data: withId, error: null };
    } else if (op === 'update') {
      cached = { data: [payload], error: null };
    } else if (op === 'delete') {
      cached = { data: [], error: null };
    } else if (op === 'rpc') {
      cached = { data: [], error: null };
    } else {
      cached = { data: getAll(table), error: null };
    }
    return cached;
  }

  const builder: any = {};
  const chain = () => builder;
  // Filtros y orden - todos devuelven el mismo builder
  builder.eq = chain; builder.neq = chain; builder.gt = chain;
  builder.gte = chain; builder.lt = chain; builder.lte = chain;
  builder.like = chain; builder.ilike = chain; builder.in = chain;
  builder.is = chain; builder.not = chain; builder.or = chain;
  builder.and = chain; builder.filter = chain; builder.match = chain;
  builder.contains = chain; builder.containedBy = chain;
  builder.range = chain; builder.textSearch = chain;
  builder.order = chain; builder.limit = chain; builder.offset = chain;
  builder.rangeGt = chain; builder.rangeLt = chain;
  // --- ESTE ERA EL QUE FALTABA ---
  builder.returns = chain;
  builder.overrideTypes = chain;
  builder.throwOnError = chain;
  builder.abortSignal = chain;
  builder.select = chain;
  builder.single = async () => {
    const r = compute();
    const arr = Array.isArray(r.data) ? r.data : [r.data];
    return { data: arr[0] || null, error: null };
  };
  builder.maybeSingle = async () => {
    const r = compute();
    const arr = Array.isArray(r.data) ? r.data : [r.data];
    return { data: arr[0] || null, error: null };
  };
  // Para que funcione con await supabase.from().select()
  builder.then = (resolve: any, reject: any) => Promise.resolve(compute()).then(resolve, reject);
  builder.catch = (onReject: any) => Promise.resolve(compute()).catch(onReject);
  builder.finally = (cb: any) => Promise.resolve(compute()).finally(cb);
  return builder;
}

function makeTable(table: string) {
  return {
    select: (_cols?: string) => makeBuilder(table, 'select'),
    insert: (row: any) => makeBuilder(table, 'insert', row),
    upsert: (row: any) => makeBuilder(table, 'upsert', row),
    update: (patch: any) => makeBuilder(table, 'update', patch),
    delete: () => makeBuilder(table, 'delete'),
  };
}

export function createClient(_api?: any): any {
  return {
    from: (table: string) => makeTable(table),
    rpc: (_fn: string, _args?: any) => makeBuilder('rpc', 'rpc'),
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: async () => ({ data: null, error: null }),
      signOut: async () => ({ error: null }),
    },
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
        list: async () => ({ data: [], error: null }),
        download: async () => ({ data: null, error: null }),
      }),
    },
  };
}

// Por si api.ts usa defineApi / query / mutation
function makeProcedure(def?: any) {
  const builder: any = {};
  builder._handler = typeof def === 'function' ? def : def?.handler;
  builder._isProcedure = true;
  builder.returns = () => builder;
  builder.input = () => builder;
  builder.handler = (fn: any) => { if (typeof fn === 'function') { builder._handler = fn; return builder; } return builder._handler?.(fn); };
  return builder;
}
export function query(def?: any) { return makeProcedure(def); }
export function mutation(def?: any) { return makeProcedure(def); }
export function defineApi(procedures: Record<string, any>): any {
  const api: any = {};
  for (const k of Object.keys(procedures)) {
    const v = procedures[k];
    api[k] = async (...args: any[]) => {
      try { if (v?._handler) return await v._handler(...args); if (typeof v === 'function') return await v(...args); return []; } catch { return []; }
    };
  }
  return api;
}
export default createClient;
