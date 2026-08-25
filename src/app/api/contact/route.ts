import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate required fields
    const { name, email, message } = body;
    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Campos obrigatórios ausentes." },
        { status: 400 }
      );
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { ok: false, error: "E-mail inválido." },
        { status: 400 }
      );
    }

    // In production, integrate with:
    // 1. Email service (Resend, SendGrid, Postmark) to notify the psychologist
    // 2. Calendar booking system (Cal.com, Calendly API)
    // 3. CRM or simple Google Sheets for lead tracking
    //
    // For MVP / demo, we just log and return success
    console.log("[contact-form] New lead:", {
      name,
      email,
      phone: body.phone || "",
      preferredDate: body.preferredDate || "",
      preferredTime: body.preferredTime || "",
      modality: body.modality || "",
      message,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      message: "Recebemos sua mensagem! Entrarei em contato em até 24h úteis.",
    });
  } catch (err) {
    console.error("[contact-form] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro interno. Tente novamente ou use o WhatsApp." },
      { status: 500 }
    );
  }
}
