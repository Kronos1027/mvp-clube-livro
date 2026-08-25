import { NextRequest, NextResponse } from "next/server";

// ============================================================
// Webhook de pagamento — Clube do Livro
//
// TODO: validar assinatura do webhook e processar evento
// de pagamento (Mercado Pago ou Stripe) — aguardando credenciais do cliente.
//
// Quando implementado, este endpoint deve:
// 1. Validar a assinatura do webhook (header X-Signature ou Stripe-Signature)
// 2. Parsear o evento (pagamento aprovado, recusado, assinatura cancelada, etc.)
// 3. Atualizar o status do participante no Supabase
// 4. Registrar o pagamento na tabela `assinaturas`
// 5. Retornar 200 OK para o gateway confirmar o recebimento
// ============================================================

export async function POST(req: NextRequest) {
  try {
    const body = await req.text(); // raw body para validação de assinatura
    const headers = req.headers;

    // TODO: validar assinatura do webhook
    // Mercado Pago: header "x-signature"
    //   const signature = headers.get("x-signature");
    //   // validar com MERCADOPAGO_WEBHOOK_SECRET
    // Stripe: header "stripe-signature"
    //   const signature = headers.get("stripe-signature");
    //   const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);

    // TODO: parsear e processar o evento
    // const event = JSON.parse(body);
    // switch (event.type) {
    //   case "payment.approved":
    //     // atualizar participante para "Ativo"
    //     // registrar pagamento na tabela assinaturas
    //     break;
    //   case "subscription.cancelled":
    //     // atualizar participante para "Cancelado"
    //     break;
    //   // etc.
    // }

    console.log("[webhook/pagamento] Recebido (MOCK):", body.substring(0, 200));

    return NextResponse.json({ received: true, message: "Webhook recebido. Processamento real aguarda credenciais." });
  } catch (err) {
    console.error("[webhook/pagamento] Erro:", err);
    return NextResponse.json({ error: "Erro ao processar webhook" }, { status: 500 });
  }
}

// GET para verificação do webhook (alguns gateways fazem GET inicial)
export async function GET() {
  return NextResponse.json({ status: "ok", message: "Webhook endpoint ativo. Aguardando implementação real." });
}
