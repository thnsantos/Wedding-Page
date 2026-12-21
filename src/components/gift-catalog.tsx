"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { siteContent } from "@/lib/site-content";

export function GiftCatalog() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<(typeof siteContent.gifts)[number] | null>(null);
  const gifts = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return siteContent.gifts.filter((gift) => normalize(gift.name).includes(normalize(search.trim())));
  }, [search]);

  return <>
    <div className="catalog-toolbar">
      <div className="field catalog-search"><label htmlFor="gift-search">Buscar presente</label><input id="gift-search" type="search" placeholder="Digite o nome do presente" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      <div className="catalog-summary"><span>{siteContent.gifts.length} presentes na lista</span><span>Disponibilidade em breve</span></div>
      <div className="catalog-filters" aria-label="Filtros de disponibilidade"><button type="button" aria-pressed="true">Todos</button><button type="button" disabled>Disponíveis</button><button type="button" disabled>Reservados</button></div>
    </div>
    <div className="gift-grid">{gifts.map((gift) => <article className="gift-card" key={gift.id}>
      <div className="gift-image"><Image src={`/images/presentes/${gift.id}.webp`} alt="" width={1254} height={1254} sizes="(max-width: 760px) 90vw, (max-width: 1024px) 45vw, 30vw" /></div>
      <div className="gift-card-body"><h3>{gift.name}</h3><button className="button" type="button" onClick={() => setSelected(gift)}>Quero presentear</button></div>
    </article>)}</div>
    {gifts.length === 0 && <p className="catalog-empty">Nenhum presente encontrado. Tente outra busca.</p>}
    {selected && <div className="gift-modal-backdrop" onClick={() => setSelected(null)}><div className="gift-modal form-shell" role="dialog" aria-modal="true" aria-labelledby="gift-modal-title" onClick={(event) => event.stopPropagation()}>
      <div className="gift-image"><Image src={`/images/presentes/${selected.id}.webp`} alt="" width={1254} height={1254} sizes="480px" /></div>
      <h2 id="gift-modal-title">{selected.name}</h2>
      <p>As reservas online ainda estão sendo preparadas. Em breve você poderá escolher seu presente por aqui.</p>
      <button className="button button--outline" type="button" onClick={() => setSelected(null)}>Fechar</button>
    </div></div>}
  </>;
}
