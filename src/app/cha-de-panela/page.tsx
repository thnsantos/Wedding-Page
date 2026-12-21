import Link from "next/link";
import { GiftCatalog } from "@/components/gift-catalog";

export default function KitchenTea() {
  return <><section className="page-intro kitchen-tea-intro"><div className="container"><p className="eyebrow">Um novo lar começa aqui</p><h1>Chá de Panela</h1><p className="lead">Estamos preparando nosso cantinho com muito amor.</p><blockquote className="kitchen-verse"><p>“Se o Senhor não edificar a casa, em vão trabalham os que a edificam.”</p><cite>Salmos 127:1</cite></blockquote><Link href="/confirmar-presenca" className="button page-intro-button">Confirme sua presença</Link></div></section><section className="section"><div className="container"><div className="notice" style={{marginBottom:"3rem"}}>Nossa lista está pronta para você conhecer. As reservas online e a disponibilidade dos presentes estarão disponíveis em breve.</div><GiftCatalog /></div></section></>;
}
