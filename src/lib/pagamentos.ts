// ============================================================
// lib/pagamentos.ts — Stubs para integração com gateway de pagamento
//
// TODO: implementar chamada à API do gateway escolhido
// (Mercado Pago ou Stripe) — aguardando credenciais do cliente.
//
// Variáveis de ambiente necessárias (.env.local):
//   MERCADOPAGO_ACCESS_TOKEN=xxx
//   MERCADOPAGO_PUBLIC_KEY=xxx
//   ou
//   STRIPE_SECRET_KEY=xxx
//   STRIPE_WEBHOOK_SECRET=xxx
// ============================================================

export interface AssinaturaResult {
  id: string;
  status: "ativa" | "pendente" | "cancelada";
  gateway: "mercadopago" | "stripe" | "mock";
  mensagem: string;
}

export interface CupomResult {
  valido: boolean;
  desconto: number;
  mensagem: string;
}

/**
 * Cria uma assinatura no gateway de pagamento.
 * TODO: implementar chamada real ao Mercado Pago ou Stripe.
 */
export async function criarAssinatura(
  participanteId: string,
  email: string,
  valor: number,
  cupom?: string
): Promise<AssinaturaResult> {
  // TODO: implementar chamada à API do gateway escolhido
  // Exemplo Mercado Pago:
  //   const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  //   const res = await fetch("https://api.mercadopago.com/preapproval", { ... });
  // Exemplo Stripe:
  //   const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  //   const subscription = await stripe.subscriptions.create({ ... });

  console.log("[pagamentos] criarAssinatura (MOCK):", { participanteId, email, valor, cupom });

  return {
    id: `mock_sub_${Date.now()}`,
    status: "pendente",
    gateway: "mock",
    mensagem: "Assinatura criada em modo de demonstração. Integração real aguarda credenciais.",
  };
}

/**
 * Cancela uma assinatura no gateway de pagamento.
 * TODO: implementar chamada real ao Mercado Pago ou Stripe.
 */
export async function cancelarAssinatura(
  gatewaySubscriptionId: string
): Promise<AssinaturaResult> {
  // TODO: implementar chamada à API do gateway escolhido
  console.log("[pagamentos] cancelarAssinatura (MOCK):", { gatewaySubscriptionId });

  return {
    id: gatewaySubscriptionId,
    status: "cancelada",
    gateway: "mock",
    mensagem: "Assinatura cancelada em modo de demonstração.",
  };
}

/**
 * Valida e aplica um cupom de desconto.
 * TODO: implementar validação real contra o gateway ou tabela no banco.
 */
export async function aplicarCupom(
  codigo: string,
  valorOriginal: number
): Promise<CupomResult> {
  // TODO: implementar validação real
  // Por enquanto, valida contra cupons mockados
  console.log("[pagamentos] aplicarCupom (MOCK):", { codigo, valorOriginal });

  const cuponsMock: Record<string, { tipo: "percentual" | "fixo"; valor: number }> = {
    BEMVINDO20: { tipo: "percentual", valor: 20 },
    LEITURA10: { tipo: "percentual", valor: 10 },
  };

  const cupom = cuponsMock[codigo.toUpperCase()];
  if (!cupom) {
    return { valido: false, desconto: 0, mensagem: "Cupom inválido ou expirado." };
  }

  const desconto = cupom.tipo === "percentual"
    ? valorOriginal * (cupom.valor / 100)
    : cupom.valor;

  return {
    valido: true,
    desconto,
    mensagem: `Cupom aplicado: ${cupom.tipo === "percentual" ? cupom.valor + "%" : "R$ " + cupom.valor.toFixed(2)} de desconto.`,
  };
}
