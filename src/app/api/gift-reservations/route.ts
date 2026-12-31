import { NextResponse } from "next/server";
import { allowPublicSubmission, isHoneypotFilled, readJsonBody } from "@/lib/public-form-security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { giftPurchaseSchema } from "@/lib/validations";

export async function GET() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "A disponibilidade dos presentes ainda está sendo configurada." }, { status: 503 });

  const { data, error } = await supabase.rpc("get_public_gift_availability");
  if (error || !data) return NextResponse.json({ error: "Não foi possível carregar a disponibilidade dos presentes." }, { status: 503 });

  return NextResponse.json({ gifts: data }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body === null) return NextResponse.json({ error: "Envie dados válidos para confirmar o presente." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const parsed = giftPurchaseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "A confirmação de presentes ainda está sendo configurada." }, { status: 503 });

  try {
    if (!await allowPublicSubmission(supabase, request, "gift")) {
      return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429, headers: { "Retry-After": "600" } });
    }

    const { error } = await supabase.rpc("claim_gift_as_purchased", {
      p_gift_slug: parsed.data.giftId,
      p_full_name: parsed.data.fullName,
    });
    if (error?.message.includes("gift_unavailable")) {
      return NextResponse.json({ error: "Este presente já foi marcado como comprado. Atualize a lista para conferir." }, { status: 409 });
    }
    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Não foi possível confirmar o presente agora. Tente novamente mais tarde." }, { status: 503 });
  }
}
