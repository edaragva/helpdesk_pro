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

function emptyList(): any {
  const empty: any = [];
  empty.data = [];
  empty.error = null;
  return empty;
}

function makeTable(table: string) {
  const key = 'hd_' + table;
  const getAll = () => {
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
  };
  const saveAll = (rows: any[]) => localStorage.setItem(key, JSON.stringify(rows));
  function createBuilder(op: string, payload?: any): any {
    const builder: any = {
      eq: () => builder,
      neq: () => builder,
      gt: () => builder,
      gte: () => builder,
      lt: () => builder,
      lte: () => builder,
      like: () => builder,
      ilike: () => builder,
      in: () => builder,
      order: () => builder,
      limit: () => builder,
      range: () => builder,
      select: () => builder,
      single: async () => ({ data: getAll()[0] || null, error: null }),
      maybeSingle: async () => ({ data: getAll()[0] || null, error: null }),
      then: (resolve: any, reject: any) => {
        let result: any;
        if (op === 'insert') {
          const rows = getAll();
          const r = Array.isArray(payload) ? payload : [payload];
          rows.push(...r); saveAll(rows);
          result = { data: r, error: null };
        } else if (op === 'update') {
          result = { data: [payload], error: null };
        } else if (op === 'delete') {
          result = { data: [], error: null };
        } else {
          result = { data: getAll(), error: null };
        }
        return Promise.resolve(result).then(resolve, reject);
      },
    };
    return builder;
  }
  return {
    select: (_cols?: string) => createBuilder('select'),
    insert: (row: any) => createBuilder('insert', row),
    update: (patch: any) => createBuilder('update', patch),
    delete: () => createBuilder('delete'),
  };
}

export function createClient(_api?: any): any {
  return {
    from: (table: string) => makeTable(table),
    auth: { getUser: async () => ({ data: { user: null }, error: null }), signInWithPassword: async () => ({ data: null, error: null }), signOut: async () => ({ error: null }) },
    storage: { from: () => ({ upload: async () => ({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
  };
}

// --- query / mutation con encadenado .returns() .input() .handler() ---
function makeProcedure(def?: any) {
  const builder: any = {};
  builder._handler = typeof def === 'function' ? def : def?.handler;
  builder._input = def?.input;
  // Copiar otras props si venian en objeto
  if (def && typeof def === 'object') {
    for (const k of Object.keys(def)) {
      if (k !== 'handler' && k !== 'input') builder[k] = def[k];
    }
  }
  builder.returns = (_schema: any) => builder;
  builder.input = (_schema: any) => { builder._input = _schema; return builder; };
  builder.handler = (fn: any) => {
    if (typeof fn === 'function') { builder._handler = fn; return builder; }
    return builder._handler?.(fn);
  };
  // Para que defineApi pueda ejecutarlo
  builder._isProcedure = true;
  return builder;
}

export function query(def?: any) { return makeProcedure(def); }
export function mutation(def?: any) { return makeProcedure(def); }

function wrapProcedure(v: any): any {
  if (v && v._isProcedure) {
    return async (...args: any[]) => {
      try {
        if (typeof v._handler === 'function') {
          const r = await v._handler(...args);
          if (r === null || r === undefined) return emptyList();
          return r;
        }
        return emptyList();
      } catch { return emptyList(); }
    };
  }
  if (typeof v === 'function') {
    return async (...args: any[]) => {
      try {
        const r = await v(...args);
        if (r === null || r === undefined) return emptyList();
        return r;
      } catch { return emptyList(); }
    };
  }
  if (v && typeof v === 'object' && typeof v.handler === 'function') {
    return async (...args: any[]) => {
      try {
        const r = await v.handler(...args);
        if (r === null || r === undefined) return emptyList();
        return r;
      } catch { return emptyList(); }
    };
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const nested: any = {};
    for (const k of Object.keys(v)) nested[k] = wrapProcedure(v[k]);
    return nested;
  }
  return async () => emptyList();
}

export function defineApi(procedures: Record<string, any>): any {
  const api: any = {};
  for (const key of Object.keys(procedures)) api[key] = wrapProcedure(procedures[key]);
  return api;
}

export default createClient;
