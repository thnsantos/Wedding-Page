"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { giftPaymentOptions, siteContent } from "@/lib/site-content";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function GiftCatalog() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<(typeof siteContent.gifts)[number] | null>(null);
  const [availability, setAvailability] = useState<Record<string, boolean> | null>(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [giftFilter, setGiftFilter] = useState<"all" | "available" | "purchased">("all");
  const [purchaseFormOpen, setPurchaseFormOpen] = useState(false);
  const [purchaseStatus, setPurchaseStatus] = useState("");
  const [purchaseError, setPurchaseError] = useState("");
  const [purchaseSubmitting, setPurchaseSubmitting] = useState(false);
  const [messageStatus, setMessageStatus] = useState("");
  const [messageError, setMessageError] = useState("");
  const [pixStatus, setPixStatus] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const gifts = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return siteContent.gifts.filter((gift) => {
      const matchesSearch = normalize(gift.name).includes(normalize(search.trim()));
      const isAvailable = availability?.[gift.id];
      const matchesFilter = giftFilter === "all"
        || (giftFilter === "available" && isAvailable === true)
        || (giftFilter === "purchased" && isAvailable === false);
      return matchesSearch && matchesFilter;
    });
  }, [availability, giftFilter, search]);

  useEffect(() => {
    async function loadAvailability() {
      try {
        const response = await fetch("/api/gift-reservations", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.gifts)) throw new Error("availability_unavailable");
        setAvailability(Object.fromEntries(result.gifts.map((gift: { gift_slug: string; is_available: boolean }) => [gift.gift_slug, gift.is_available])));
        setAvailabilityError("");
      } catch {
        setAvailabilityError("Não foi possível verificar a disponibilidade. Tente atualizar a página.");
      }
    }
    void loadAvailability();
  }, []);

  useEffect(() => {
    if (!selected) return;

    const dialog = dialogRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleDialogKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelected(null);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ));
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [selected]);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageStatus("");
    setMessageError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          message: formData.get("message"),
          giftLabel: selected?.name,
          website: formData.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessageError(result.error || "Não foi possível enviar a mensagem.");
        return;
      }
      setMessageStatus(result.demo
        ? "Mensagem validada. No modo de demonstração ela ainda não é salva."
        : "Mensagem enviada para moderação.");
      form.reset();
    } catch {
      setMessageError("Não foi possível conectar. Tente novamente.");
    }
  }

  async function submitPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setPurchaseStatus("");
    setPurchaseError("");
    setPurchaseSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/gift-reservations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ giftId: selected.id, fullName: formData.get("fullName"), website: formData.get("website") }),
      });
      const result = await response.json();
      if (!response.ok) {
        setPurchaseError(result.error || "Não foi possível confirmar o presente.");
        if (response.status === 409) setAvailability((current) => ({ ...current, [selected.id]: false }));
        return;
      }
      setAvailability((current) => ({ ...current, [selected.id]: false }));
      setPurchaseStatus("Obrigado! O presente foi marcado como comprado.");
      form.reset();
      setPurchaseFormOpen(false);
    } catch {
      setPurchaseError("Não foi possível conectar. Tente novamente.");
    } finally {
      setPurchaseSubmitting(false);
    }
  }

  async function copyPixKey(pixKey: string) {
    try {
      await navigator.clipboard.writeText(pixKey);
      setPixStatus("Chave Pix copiada.");
    } catch {
      setPixStatus("Não foi possível copiar. Selecione e copie a chave exibida.");
    }
  }

  return <>
    <div className="catalog-toolbar">
      <div className="field catalog-search"><label htmlFor="gift-search">Buscar presente</label><input id="gift-search" type="search" placeholder="Digite o nome do presente" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
      <div className="catalog-summary"><span>{siteContent.gifts.length} presentes na lista</span><span>{availability ? `${Object.values(availability).filter(Boolean).length} disponíveis · ${Object.values(availability).filter((item) => !item).length} comprados` : "Verificando disponibilidade…"}</span></div>
      <div className="catalog-filters" aria-label="Filtros de disponibilidade"><button type="button" aria-pressed={giftFilter === "all"} onClick={() => setGiftFilter("all")}>Todos</button><button type="button" aria-pressed={giftFilter === "available"} onClick={() => setGiftFilter("available")}>Disponíveis</button><button type="button" aria-pressed={giftFilter === "purchased"} onClick={() => setGiftFilter("purchased")}>Comprados</button></div>
    </div>
    {availabilityError && <p className="form-status form-status--error" role="status">{availabilityError}</p>}
    <div className="gift-grid">{gifts.map((gift) => {
      const price = giftPaymentOptions[gift.id]?.price;
      const isAvailable = availability?.[gift.id];
      return <article className="gift-card" key={gift.id}>
        <div className="gift-image"><Image src={`/images/presentes/${gift.id}.webp`} alt={`Imagem de ${gift.name}`} width={1254} height={1254} sizes="(max-width: 760px) 90vw, (max-width: 1024px) 45vw, 30vw" /></div>
        <div className="gift-card-body"><div className="gift-card-heading"><h3>{gift.name}</h3>{price !== null && price !== undefined && <span className="gift-card-price">{currencyFormatter.format(price)}</span>}</div><span className={`gift-status ${isAvailable === false ? "gift-status--purchased" : ""}`}>{isAvailable === undefined ? "Verificando" : isAvailable ? "Disponível" : "Comprado"}</span><button className="button" type="button" disabled={isAvailable !== true} onClick={() => { setSelected(gift); setMessageStatus(""); setMessageError(""); setPixStatus(""); setPurchaseStatus(""); setPurchaseError(""); setPurchaseFormOpen(false); }}>Quero presentear</button></div>
      </article>;
    })}</div>
    {gifts.length === 0 && <p className="catalog-empty">Nenhum presente encontrado. Tente outra busca.</p>}
    {selected && (() => {
      const payment = giftPaymentOptions[selected.id];
      const price = payment?.price;
      const purchaseUrl = payment?.purchaseUrl;
      const pixKey = payment?.pixKey;
      const pixRecipient = payment?.pixRecipient;

      return <div className="gift-modal-backdrop" onClick={() => setSelected(null)}><div className="gift-modal form-shell" ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="gift-modal-title" tabIndex={-1} onClick={(event) => event.stopPropagation()}>
        <button className="gift-modal-close" ref={closeButtonRef} type="button" onClick={() => setSelected(null)} aria-label="Fechar detalhes do presente">×</button>
        <div className="gift-image"><Image src={`/images/presentes/${selected.id}.webp`} alt={`Imagem de ${selected.name}`} width={1254} height={1254} sizes="480px" /></div>
        <p className="eyebrow">Uma forma de presentear</p>
        <h2 id="gift-modal-title">{selected.name}</h2>

        <div className="gift-options-grid">
          <section className="gift-option-card" aria-labelledby="gift-store-title">
            <p className="eyebrow">Opção 1</p>
            <h3 id="gift-store-title">Comprar o presente</h3>
            <p>Você pode comprar este produto diretamente na loja indicada.</p>
            {purchaseUrl
              ? <a className="button" href={purchaseUrl} target="_blank" rel="noopener noreferrer">Abrir loja</a>
              : <button className="button" type="button" disabled>Link da loja pendente</button>}
          </section>

          <section className="gift-option-card" aria-labelledby="gift-pix-title">
            <p className="eyebrow">Opção 2</p>
            <h3 id="gift-pix-title">Enviar o valor por Pix</h3>
            {price !== null && price !== undefined
              ? <p className="gift-price">{currencyFormatter.format(price)}</p>
              : <p>O valor do presente será informado aqui.</p>}
            {pixKey
              ? <div className="gift-pix-details"><p><strong>Destinatário:</strong> {pixRecipient || "A definir"}</p><p><strong>Chave Pix:</strong> <span className="gift-pix-key">{pixKey}</span></p><button className="button" type="button" onClick={() => copyPixKey(pixKey)}>Copiar chave Pix</button></div>
              : <p className="muted">Os dados do Pix serão adicionados aqui.</p>}
            {pixStatus && <p className="form-status" aria-live="polite">{pixStatus}</p>}
          </section>
        </div>

        <section className="gift-purchase-report" aria-label="Confirmar presente comprado">
          <button className="button" type="button" onClick={() => { setPurchaseFormOpen((open) => !open); setPurchaseError(""); setPurchaseStatus(""); }}>Já comprei</button>
          {purchaseFormOpen && <form className="gift-purchase-form" onSubmit={submitPurchase}>
            <p>Informe seu nome para registrarmos este presente como comprado.</p>
            <div className="honeypot" aria-hidden="true"><label htmlFor="purchase-website">Website</label><input id="purchase-website" name="website" tabIndex={-1} autoComplete="off" /></div>
            <div className="field"><label htmlFor="purchase-name">Seu nome</label><input id="purchase-name" name="fullName" required minLength={3} maxLength={120} autoComplete="name" /></div>
            <button className="button" type="submit" disabled={purchaseSubmitting}>{purchaseSubmitting ? "Salvando…" : "Confirmar como comprado"}</button>
          </form>}
          {purchaseStatus && <p className="form-status form-status--success" aria-live="polite">{purchaseStatus}</p>}
          {purchaseError && <p className="form-status form-status--error" aria-live="polite">{purchaseError}</p>}
        </section>

        <form className="gift-message-form" onSubmit={submitMessage}>
          <div className="honeypot" aria-hidden="true"><label htmlFor="gift-website">Website</label><input id="gift-website" name="website" tabIndex={-1} autoComplete="off" /></div>
          <div className="form-title"><p className="eyebrow">Com carinho</p><h3>Deixe uma mensagem</h3></div>
          <div className="field"><label htmlFor="gift-message-name">Seu nome</label><input id="gift-message-name" name="fullName" required minLength={3} maxLength={120} /></div>
          <div className="field"><label htmlFor="gift-message-text">Agradecimento ou felicitação</label><textarea id="gift-message-text" name="message" required minLength={5} maxLength={700} /></div>
          <p className="notice message-consent">Seu nome e o presente escolhido serão exibidos junto com a mensagem após a aprovação.</p>
          <button className="button" type="submit">Enviar mensagem</button>
          {messageStatus && <p className="form-status form-status--success" aria-live="polite">{messageStatus}</p>}
          {messageError && <p className="form-status form-status--error" aria-live="polite">{messageError}</p>}
        </form>
        <button className="button gift-modal-dismiss" type="button" onClick={() => setSelected(null)}>Fechar</button>
      </div></div>;
    })()}
  </>;
}
