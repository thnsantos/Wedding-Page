"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function RsvpForm() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const data = {
      fullName: formData.get("fullName"),
      wedding: formData.get("wedding") === "on",
      kitchenTea: formData.get("kitchenTea") === "on",
      isPublic: formData.get("isPublic") === "on",
      consent: formData.get("consent") === "on",
      website: formData.get("website"),
    };

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Não foi possível enviar.");
        return;
      }

      setStatus("Sua confirmação foi recebida com carinho!");
      form.reset();
      router.refresh();
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    }
  }

  return <form className="form-shell" onSubmit={submit}>
    <div className="honeypot" aria-hidden="true">
      <label htmlFor="rsvp-website">Website</label>
      <input id="rsvp-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    <div className="form-title">
      <p className="eyebrow">Vamos celebrar juntos</p>
      <h2>Confirme sua presença</h2>
    </div>
    <div className="field">
      <label htmlFor="fullName">Nome completo</label>
      <input id="fullName" name="fullName" required maxLength={120} autoComplete="name" />
    </div>
    <div className="field">
      <label>Quais eventos?</label>
      <div className="choices">
        <label className="choice"><input name="wedding" type="checkbox" /> Casamento</label>
        <label className="choice"><input name="kitchenTea" type="checkbox" /> Chá de Panela</label>
      </div>
    </div>
    <div className="field">
      <label>Exibição do nome</label>
      <div className="choices">
        <label className="choice"><input name="isPublic" type="checkbox" /> Autorizo exibir meu nome nas listas públicas.</label>
      </div>
    </div>
    <div className="notice">Seu nome completo pode aparecer somente nas listas públicas dos eventos que você escolher. Nenhum outro dado de contato será divulgado.</div>
    <label className="choice" style={{ margin: "1.2rem 0" }}>
      <input name="consent" type="checkbox" required />
      Li e concordo com essa exibição, conforme minha escolha.
    </label>
    <button className="button" type="submit">Enviar confirmação</button>
    {status && <p className="form-status form-status--success">{status}</p>}
    {error && <p className="form-status form-status--error">{error}</p>}
  </form>;
}
