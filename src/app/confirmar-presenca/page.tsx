import { RsvpForm } from "@/components/rsvp-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

type PublicRsvpTotal = {
  event_slug: string;
  confirmed_count: number;
};

export default async function Rsvp() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = supabase
    ? await supabase.rpc("get_public_rsvp_totals")
    : { data: null, error: new Error("Supabase não configurado") };

  const totals = error ? [] : (data ?? []) as PublicRsvpTotal[];
  const weddingTotal = totals.find((item) => item.event_slug === "casamento")?.confirmed_count;
  const teaTotal = totals.find((item) => item.event_slug === "cha-de-panela")?.confirmed_count;

  return <>
    <section className="page-intro">
      <div className="container">
        <p className="eyebrow">Sua presença é importante</p>
        <h1>Confirme sua presença</h1>
        <p className="lead">Escolha o evento ou os eventos que deseja celebrar conosco.</p>
      </div>
    </section>
    <section className="section">
      <div className="container">
        <div className="rsvp-totals" aria-live="polite">
          <div><strong>{weddingTotal ?? "—"}</strong><span>Confirmados no casamento</span></div>
          <div><strong>{teaTotal ?? "—"}</strong><span>Confirmados no chá de panela</span></div>
        </div>
        <div className="notice" style={{ maxWidth: "760px", margin: "0 auto 2rem" }}>
          Exibimos apenas os totais de confirmações, sem nomes ou dados dos convidados.
        </div>
        <RsvpForm />
      </div>
    </section>
  </>;
}
