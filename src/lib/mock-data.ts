// ============================================================
// Mock data for Clube do Livro — painel de gestão
// Em produção, estes dados virão do Supabase (Postgres).
// ============================================================

export type StatusParticipante = "Ativo" | "Pendente" | "Cancelado" | "Isento";

export interface Participante {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  status: StatusParticipante;
  data_criacao: string;
  data_proxima_renovacao: string;
  isento: boolean;
  observacoes?: string;
  cupom_aplicado?: string;
  historico_pagamentos: Pagamento[];
}

export interface Pagamento {
  id: string;
  valor: number;
  data: string;
  status: "Pago" | "Pendente" | "Falhou";
  metodo: string;
}

export interface Cupom {
  id: string;
  codigo: string;
  tipo_desconto: "percentual" | "fixo";
  valor: number;
  ativo: boolean;
}

export interface ConfigClube {
  nome: string;
  valor_mensalidade: number;
}

export const CONFIG: ConfigClube = {
  nome: "Clube da Leitura Editora Aurora",
  valor_mensalidade: 49.90,
};

export const PARTICIPANTES: Participante[] = [
  {
    id: "1",
    nome: "Mariana Albuquerque",
    email: "mariana.albuquerque@email.com",
    telefone: "(11) 98123-4567",
    status: "Ativo",
    data_criacao: "2024-03-15",
    data_proxima_renovacao: "2026-09-15",
    isento: false,
    observacoes: "Prefere livros de ficção científica.",
    historico_pagamentos: [
      { id: "p1", valor: 49.90, data: "2026-08-15", status: "Pago", metodo: "Cartão de crédito" },
      { id: "p2", valor: 49.90, data: "2026-07-15", status: "Pago", metodo: "Cartão de crédito" },
      { id: "p3", valor: 49.90, data: "2026-06-15", status: "Pago", metodo: "Cartão de crédito" },
    ],
  },
  {
    id: "2",
    nome: "Roberto Mendes Ferreira",
    email: "roberto.mendes@email.com",
    telefone: "(21) 99876-5432",
    status: "Ativo",
    data_criacao: "2024-01-20",
    data_proxima_renovacao: "2026-09-20",
    isento: false,
    observacoes: "",
    historico_pagamentos: [
      { id: "p4", valor: 49.90, data: "2026-08-20", status: "Pago", metodo: "PIX" },
      { id: "p5", valor: 49.90, data: "2026-07-20", status: "Pago", metodo: "PIX" },
    ],
  },
  {
    id: "3",
    nome: "Juliana Prado Costa",
    email: "juliana.prado@email.com",
    telefone: "(31) 98456-7890",
    status: "Pendente",
    data_criacao: "2025-06-10",
    data_proxima_renovacao: "2026-09-10",
    isento: false,
    observacoes: "Pagamento em processamento via Mercado Pago.",
    historico_pagamentos: [
      { id: "p6", valor: 49.90, data: "2026-08-10", status: "Pendente", metodo: "Boleto" },
      { id: "p7", valor: 49.90, data: "2026-07-10", status: "Pago", metodo: "Boleto" },
    ],
  },
  {
    id: "4",
    nome: "Carlos Eduardo Nogueira",
    email: "carlos.nogueira@email.com",
    telefone: "(47) 99234-1122",
    status: "Cancelado",
    data_criacao: "2024-08-05",
    data_proxima_renovacao: "—",
    isento: false,
    observacoes: "Cancelou em julho/2026. Possível retorno em outubro.",
    historico_pagamentos: [
      { id: "p8", valor: 49.90, data: "2026-06-05", status: "Pago", metodo: "Cartão de crédito" },
    ],
  },
  {
    id: "5",
    nome: "Fernanda Dias Rocha",
    email: "fernanda.dias@email.com",
    telefone: "(85) 99811-3344",
    status: "Ativo",
    data_criacao: "2023-11-30",
    data_proxima_renovacao: "2026-09-30",
    isento: false,
    cupom_aplicado: "BEMVINDO20",
    observacoes: "Cupom de 20% aplicado nos 3 primeiros meses.",
    historico_pagamentos: [
      { id: "p9", valor: 39.92, data: "2026-08-30", status: "Pago", metodo: "Cartão de crédito" },
      { id: "p10", valor: 39.92, data: "2026-07-30", status: "Pago", metodo: "Cartão de crédito" },
    ],
  },
  {
    id: "6",
    nome: "Paulo Henrique Souza",
    email: "paulo.henrique@email.com",
    telefone: "(51) 98765-4321",
    status: "Isento",
    data_criacao: "2024-02-14",
    data_proxima_renovacao: "—",
    isento: true,
    observacoes: "Isenção concedida — parceiro da editora (blogueiro literário).",
    historico_pagamentos: [],
  },
  {
    id: "7",
    nome: "Aline Ferreira Martins",
    email: "aline.ferreira@email.com",
    telefone: "(62) 99345-6789",
    status: "Ativo",
    data_criacao: "2025-01-08",
    data_proxima_renovacao: "2026-09-08",
    isento: false,
    observacoes: "",
    historico_pagamentos: [
      { id: "p11", valor: 49.90, data: "2026-08-08", status: "Pago", metodo: "PIX" },
      { id: "p12", valor: 49.90, data: "2026-07-08", status: "Pago", metodo: "PIX" },
      { id: "p13", valor: 49.90, data: "2026-06-08", status: "Pago", metodo: "PIX" },
    ],
  },
  {
    id: "8",
    nome: "Bruno Carvalho Lima",
    email: "bruno.carvalho@email.com",
    telefone: "(71) 98888-7777",
    status: "Pendente",
    data_criacao: "2025-09-22",
    data_proxima_renovacao: "2026-09-22",
    isento: false,
    observacoes: "Aguardando confirmação do pagamento via Stripe.",
    historico_pagamentos: [
      { id: "p14", valor: 49.90, data: "2026-08-22", status: "Falhou", metodo: "Cartão de crédito" },
    ],
  },
];

export const CUPONS: Cupom[] = [
  { id: "c1", codigo: "BEMVINDO20", tipo_desconto: "percentual", valor: 20, ativo: true },
  { id: "c2", codigo: "LEITURA10", tipo_desconto: "percentual", valor: 10, ativo: true },
  { id: "c3", codigo: "NATAL15", tipo_desconto: "fixo", valor: 15.00, ativo: false },
];

// Helper functions
export function getStats() {
  const ativos = PARTICIPANTES.filter(p => p.status === "Ativo").length;
  const pendentes = PARTICIPANTES.filter(p => p.status === "Pendente").length;
  const cancelados = PARTICIPANTES.filter(p => p.status === "Cancelado").length;
  const isentos = PARTICIPANTES.filter(p => p.status === "Isento").length;
  const receitaPrevista = PARTICIPANTES
    .filter(p => p.status === "Ativo" && !p.isento)
    .reduce((sum, p) => {
      const ultimoPagamento = p.historico_pagamentos[0];
      return sum + (ultimoPagamento ? ultimoPagamento.valor : CONFIG.valor_mensalidade);
    }, 0);
  return { ativos, pendentes, cancelados, isentos, total: PARTICIPANTES.length, receitaPrevista };
}
