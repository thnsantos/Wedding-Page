import { MessageForm } from "@/components/message-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

type ApprovedMessage = {
  body: string;
  display_name: string;
  gift_label: string | null;
  created_at: string;
};

async function ApprovedMessages() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <p className="centered">O mural ficará disponível após a configuração do banco de dados.</p>;

  const { data, error } = await supabase.rpc("list_approved_messages");
  if (error) return <p className="centered">Não foi possível carregar as mensagens agora. Tente novamente mais tarde.</p>;

  const messages = (data ?? []) as ApprovedMessage[];
  if (messages.length === 0) {
    return <p className="centered">Ainda não há mensagens aprovadas. Deixe um recado carinhoso para os noivos.</p>;
  }

  return <div className="message-wall">{messages.map((message, index) => (
    <article className="message-card" key={`${message.created_at}-${index}`}>
      <p>“{message.body}”</p>
      {message.gift_label && <p className="message-gift-label">Presenteou com {message.gift_label}</p>}
      <footer>{message.display_name}</footer>
    </article>
  ))}</div>;
}

export default function MessageWall() {
  return <>
    <section className="page-intro">
      <div className="container">
        <p className="eyebrow">Palavras que guardaremos</p>
        <h1>Mural de mensagens</h1>
        <p className="lead">Deixe um recado de carinho para os noivos. As mensagens passam por moderação antes de serem publicadas.</p>
      </div>
    </section>
    <section className="section">
      <div className="container"><ApprovedMessages /></div>
    </section>
    <section className="section" style={{ background: "var(--beige)" }}>
      <MessageForm />
    </section>
  </>;
}
