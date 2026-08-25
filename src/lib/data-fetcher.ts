// ============================================================
// Data fetcher — bridges Supabase data to the UI
// Falls back to mock data if Supabase is not configured
// ============================================================

import { supabase, type DbParticipante, type DbCupom, type DbConfig } from "./supabase";
import { PARTICIPANTES, CUPONS, CONFIG, type Participante, type Pagamento, type ConfigClube } from "./mock-data";

function dbToParticipante(db: DbParticipante): Participante {
  return {
    id: db.id,
    nome: db.nome,
    email: db.email,
    telefone: db.telefone || "",
    status: db.status as any,
    data_criacao: db.data_criacao?.split("T")[0] || "",
    data_proxima_renovacao: db.data_proxima_renovacao || "—",
    isento: db.isento,
    observacoes: db.observacoes || "",
    cupom_aplicado: db.cupom_aplicado || undefined,
    historico_pagamentos: [], // Mock for now — would come from assinaturas table
  };
}

export async function fetchParticipantes(): Promise<Participante[]> {
  try {
    const data = await supabase.select("participantes", "select=*&order=data_criacao.desc");
    if (Array.isArray(data) && data.length > 0) {
      return data.map(dbToParticipante);
    }
    return PARTICIPANTES; // fallback to mock
  } catch (e) {
    console.log("[data-fetcher] Using mock data:", e);
    return PARTICIPANTES;
  }
}

export async function fetchConfig(): Promise<ConfigClube> {
  try {
    const data = await supabase.select("configuracoes", "select=*");
    if (Array.isArray(data) && data.length > 0) {
      const c = data[0] as DbConfig;
      return { nome: c.nome_clube, valor_mensalidade: Number(c.valor_mensalidade) };
    }
    return CONFIG;
  } catch {
    return CONFIG;
  }
}

export async function fetchCupons() {
  try {
    const data = await supabase.select("cupons", "select=*&order=codigo.asc");
    if (Array.isArray(data)) {
      return data.map((c: DbCupom) => ({
        id: c.id,
        codigo: c.codigo,
        tipo_desconto: c.tipo_desconto as "percentual" | "fixo",
        valor: Number(c.valor),
        ativo: c.ativo,
      }));
    }
    return CUPONS;
  } catch {
    return CUPONS;
  }
}
