import { NextResponse } from "next/server";
import { allowPublicSubmission, isHoneypotFilled, readJsonBody } from "@/lib/public-form-security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rsvpSchema } from "@/lib/validations";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body === null) return NextResponse.json({ error: "Envie dados válidos para confirmar presença." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "O recebimento de confirmações ainda está sendo configurado." }, { status: 503 });

  try {
    if (!await allowPublicSubmission(supabase, request, "rsvp")) {
      return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429, headers: { "Retry-After": "600" } });
    }
    const { error } = await supabase.rpc("submit_public_rsvp", {
      p_full_name: parsed.data.fullName,
      p_wedding: parsed.data.wedding,
      p_kitchen_tea: parsed.data.kitchenTea,
      p_is_public: parsed.data.isPublic,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Não foi possível salvar sua confirmação agora. Tente novamente mais tarde." }, { status: 503 });
  }
}
