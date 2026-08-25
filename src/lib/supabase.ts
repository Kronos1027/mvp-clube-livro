// ============================================================
// Supabase client wrapper — uses native fetch (no SDK needed)
// ============================================================

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SERVICE_KEY = process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

async function supabaseRequest(method: string, table: string, body?: any, query?: string) {
  const url = `${SUPABASE_URL}/rest/v1/${table}${query ? `?${query}` : ""}`;
  const res = await fetch(url, {
    method,
    headers: {
      "apikey": SERVICE_KEY,
      "Authorization": `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": method === "POST" ? "return=representation" : "return=representation",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Supabase ${method} ${table}: ${err}`);
  }
  return res.json();
}

export const supabase = {
  select: (table: string, query?: string) => supabaseRequest("GET", table, undefined, query),
  insert: (table: string, data: any) => supabaseRequest("POST", table, data),
  update: (table: string, data: any, query: string) => supabaseRequest("PATCH", table, data, query),
  delete: (table: string, query: string) => supabaseRequest("DELETE", table, undefined, query),
};

// Types matching the database schema
export interface DbParticipante {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  status: string;
  data_criacao: string;
  data_proxima_renovacao: string | null;
  isento: boolean;
  observacoes: string | null;
  cupom_aplicado: string | null;
}

export interface DbCupom {
  id: string;
  codigo: string;
  tipo_desconto: string;
  valor: number;
  ativo: boolean;
}

export interface DbConfig {
  id: number;
  nome_clube: string;
  valor_mensalidade: number;
}
