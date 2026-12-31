import { NextResponse } from "next/server";
import { allowPublicSubmission, isHoneypotFilled, readJsonBody } from "@/lib/public-form-security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { messageSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (body === null) return NextResponse.json({ error: "Envie uma mensagem válida." }, { status: 400 });
  if (isHoneypotFilled(body)) return NextResponse.json({ ok: true });

  const parsed = messageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) return NextResponse.json({ error: "O mural ainda está sendo configurado." }, { status: 503 });

  try {
    if (!await allowPublicSubmission(supabase, request, "message")) {
      return NextResponse.json({ error: "Muitas tentativas. Aguarde alguns minutos e tente novamente." }, { status: 429, headers: { "Retry-After": "600" } });
    }
    const { error } = await supabase.rpc("submit_public_message", {
      p_full_name: parsed.data.fullName,
      p_body: parsed.data.message,
      p_gift_label: parsed.data.giftLabel ?? null,
      p_show_name: parsed.data.showName,
      p_gift_given: parsed.data.giftGiven,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Não foi possível salvar sua mensagem agora. Tente novamente mais tarde." }, { status: 503 });
  }
}
