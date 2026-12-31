"use client";

import { FormEvent, useState } from "react";

export function MessageForm() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: formData.get("fullName"),
          message: formData.get("message"),
          showName: formData.get("showName") === "on",
          giftGiven: false,
          website: formData.get("website"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Não foi possível enviar a mensagem.");
        return;
      }
      setStatus("Obrigada! Sua mensagem seguirá para moderação.");
      form.reset();
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    }
  }

  return <form className="form-shell" onSubmit={submit}>
    <div className="honeypot" aria-hidden="true">
      <label htmlFor="message-website">Website</label>
      <input id="message-website" name="website" tabIndex={-1} autoComplete="off" />
    </div>
    <div className="form-title">
      <p className="eyebrow">Com carinho</p>
      <h2>Deixe uma mensagem</h2>
    </div>
    <div className="field">
      <label htmlFor="message-name">Seu nome</label>
      <input id="message-name" name="fullName" required minLength={3} maxLength={120} autoComplete="name" />
    </div>
    <div className="field">
      <label htmlFor="message">Sua mensagem</label>
      <textarea id="message" name="message" required minLength={5} maxLength={700} />
    </div>
    <label className="choice message-consent">
      <input name="showName" type="checkbox" />
      Autorizo exibir meu nome junto com a mensagem no mural.
    </label>
    <button className="button" type="submit">Enviar para moderação</button>
    {status && <p className="form-status form-status--success" aria-live="polite">{status}</p>}
    {error && <p className="form-status form-status--error" aria-live="polite">{error}</p>}
  </form>;
}
