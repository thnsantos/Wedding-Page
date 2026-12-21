import Image from "next/image";
import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { FloralDivider } from "@/components/floral-divider";
import { siteContent } from "@/lib/site-content";

export default function Home() {
  const { couple, wedding } = siteContent;
  return <>
    <section className="hero"><Image className="hero-image" src="/images/hero-vinhedo.png" alt="Paisagem ilustrada com vinhedos, oliveiras e uma capela" fill priority sizes="100vw" /><div className="hero-wash" /><div className="hero-copy container"><p className="eyebrow">Celebram o amor</p><h1><span className="hero-name">{couple.firstName}</span><span className="hero-ampersand">&amp;</span><span className="hero-name">{couple.secondName}</span></h1><p className="hero-date">08 <i>de</i> agosto <i>de</i> 2027</p><Link href="/confirmar-presenca" className="button">Confirmar presença</Link></div></section>
    <section className="section countdown-section" aria-labelledby="countdown-title"><FloralDivider /><p className="eyebrow">Faltam poucos dias</p><h2 id="countdown-title">Para o nosso grande dia</h2><Countdown targetDate={wedding.date} /></section>
    <section className="story-section section" id="nossa-historia"><div className="container split"><div className="framed-image"><Image src="/images/toile-toscana.jpeg" alt="Gravura de oliveiras na Toscana" fill sizes="(max-width: 760px) 90vw, 45vw" /></div><div className="prose"><p className="eyebrow">Nossa história</p><h2>Um capítulo que ainda vamos escrever</h2><p>Em breve, compartilharemos aqui um pouco do caminho que nos trouxe até este dia. Este espaço foi reservado com carinho para a nossa história.</p><span className="script">Com amor, Ana e Thiago</span></div></div></section>
    <section className="section event-section" id="cerimonia"><div className="container event-card"><p className="eyebrow">A cerimônia</p><h2>O início de uma nova vida</h2><div className="event-details"><div><span>Data</span><strong>08 de agosto de 2027</strong></div><div><span>Horário</span><strong>16h30</strong></div><div><span>Local</span><strong>Belle Vue</strong></div></div><Link href="/confirmar-presenca" className="text-link">Quero confirmar minha presença <span>→</span></Link></div></section>
    <section className="section reception-section"><div className="container centered prose"><p className="eyebrow">Depois da cerimônia</p><h2>Recepção</h2><p>Prepararemos cada detalhe para que possamos celebrar juntos. Mais informações sobre a recepção serão compartilhadas por aqui.</p></div></section>
    <section className="gallery-section" aria-label="Galeria em breve"><div className="container gallery-placeholder"><p className="eyebrow">Memórias</p><h2>Galeria de fotografias</h2><p>Nossos registros favoritos ganharão lugar aqui.</p></div></section>
  </>;
}
