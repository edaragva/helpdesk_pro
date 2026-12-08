// PARCHE UNIVERSAL - va primero, antes que cualquier import de App.tsx
// Hace que CUALQUIER .returns(), .eq(), .order(), .select() devuelva el mismo objeto y nunca falle
const _op: any = Object.prototype;
if (!_op.returns) {
  _op.returns = function () { return this; };
  _op.eq = function () { return this; };
  _op.neq = function () { return this; };
  _op.gt = function () { return this; };
  _op.gte = function () { return this; };
  _op.lt = function () { return this; };
  _op.lte = function () { return this; };
  _op.like = function () { return this; };
  _op.ilike = function () { return this; };
  _op.in = function () { return this; };
  _op.is = function () { return this; };
  _op.not = function () { return this; };
  _op.or = function () { return this; };
  _op.order = function () { return this; };
  _op.limit = function () { return this; };
  _op.range = function () { return this; };
  _op.select = function () { return this; };
  _op.overrideTypes = function () { return this; };
  _op.throwOnError = function () { return this; };
  _op.abortSignal = function () { return this; };
}
const _pp: any = Promise.prototype;
if (!_pp.returns) { _pp.returns = function () { return this; }; _pp.eq = function () { return this; }; _pp.order = function () { return this; }; }

export type SupabaseClient = any;
export class SdkRequestError extends Error {
  code?: string;
  constructor(message?: string, code?: string) { super(message); this.name = 'SdkRequestError'; this.code = code; }
}

function getAll(table: string): any[] {
  try { return JSON.parse(localStorage.getItem('hd_' + table) || '[]'); } catch { return []; }
}
function saveAll(table: string, rows: any[]) {
  try { localStorage.setItem('hd_' + table, JSON.stringify(rows)); } catch {}
}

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
    } else if (op === 'update') { cached = { data: [payload], error: null }; }
    else if (op === 'delete') { cached = { data: [], error: null }; }
    else if (op === 'rpc') { cached = { data: [], error: null }; }
    else { cached = { data: getAll(table), error: null }; }
    return cached;
  }
  const builder: any = {};
  const chain = () => builder;
  builder.eq = chain; builder.neq = chain; builder.gt = chain;
  builder.gte = chain; builder.lt = chain; builder.lte = chain;
  builder.like = chain; builder.ilike = chain; builder.in = chain;
  builder.is = chain; builder.not = chain; builder.or = chain;
  builder.and = chain; builder.filter = chain; builder.match = chain;
  builder.contains = chain; builder.containedBy = chain;
  builder.range = chain; builder.textSearch = chain;
  builder.order = chain; builder.limit = chain; builder.offset = chain;
  builder.returns = chain; builder.overrideTypes = chain;
  builder.throwOnError = chain; builder.abortSignal = chain; builder.select = chain;
  builder.single = async () => { const r = compute(); const arr = Array.isArray(r.data) ? r.data : [r.data]; return { data: arr[0] || null, error: null }; };
  builder.maybeSingle = async () => { const r = compute(); const arr = Array.isArray(r.data) ? r.data : [r.data]; return { data: arr[0] || null, error: null }; };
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
    storage: { from: () => ({ upload: async () => ({ data: null, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }), list: async () => ({ data: [], error: null }), download: async () => ({ data: null, error: null }) }) },
  };
}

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
    api[k] = async (...args: any[]) => { try { if (v?._handler) return await v._handler(...args); if (typeof v === 'function') return await v(...args); return []; } catch { return []; } };
  }
  return api;
}
export default createClient;
