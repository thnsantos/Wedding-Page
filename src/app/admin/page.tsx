import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
export const instant = false;
export default async function Admin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.app_metadata.role !== "admin") redirect("/admin/login");

  const admin = createSupabaseAdminClient();
  const { data, error } = admin ? await admin.rpc("list_admin_gift_purchases") : { data: null, error: true };
  const purchases = data ?? [];

  return <section className="section"><div className="container">
    <p className="eyebrow">Área administrativa</p>
    <h1>Presentes comprados</h1>
    <p className="admin-intro">Aqui aparecem o nome informado e o presente marcado como comprado.</p>
    {error
      ? <p className="form-status form-status--error">Não foi possível carregar as confirmações de presentes.</p>
      : purchases.length === 0
        ? <p className="notice">Ainda não há presentes marcados como comprados.</p>
        : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th scope="col">Presente</th><th scope="col">Nome informado</th><th scope="col">Confirmado em</th></tr></thead><tbody>{purchases.map((purchase: { gift_name: string; guest_name: string; purchased_at: string }, index: number) => <tr key={`${purchase.gift_name}-${index}`}><td>{purchase.gift_name}</td><td>{purchase.guest_name}</td><td>{new Date(purchase.purchased_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</td></tr>)}</tbody></table></div>}
  </div></section>;
}
