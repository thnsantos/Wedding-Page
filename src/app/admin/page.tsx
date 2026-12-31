import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export const instant = false;
export default async function Admin(){ const supabase=await createSupabaseServerClient(); if(!supabase) redirect("/admin/login"); const {data:{user}}=await supabase.auth.getUser(); if(!user||user.app_metadata.role!=="admin") redirect("/admin/login"); return <section className="section"><div className="container centered"><p className="eyebrow">Área administrativa</p><h1>Acesso protegido</h1><p>Bem-vindo à área administrativa. Os módulos de gestão serão adicionados nas próximas etapas.</p></div></section> }
