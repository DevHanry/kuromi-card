import KuromiCard, { type Imagens, type Textos } from "@/components/KuromiCard";

/* ════════════════════════════════════════════════════════════════
   ✏️  TEXTOS DO CARTÃO — edite só o que está entre aspas.
   (As falas da Kuromi são a lista "falas": pode mudar, apagar ou
   acrescentar linhas; o cartão se adapta sozinho.)
   ════════════════════════════════════════════════════════════════ */
const TEXTOS: Textos = {
  para: "Para: Mimi 💌",
  toque: "Toque para abrir",
  falas: [
    "Ei, Mimi! Passando rapidinho pra dar um recado importante...",
    "A pessoa que escreveu esse cartão te ama, Mimi! (Mesmo que às vezes tente disfarçar 💜)",
    "Ela disse que conversar com você deixa o dia muito melhor e que você é especial demais.",
    "Ah, e ela mandou eu te entregar uma última coisinha...",
  ],
  continuar: "Continuar",
  surpresa: "Clique para a surpresa ✨💜",
  final: "Eu te amo, Mimi! 💜",
  finalSub:
    "Você deixa os meus dias mais leves, mais bonitos e muito mais fofos. Que sorte a minha ter você por perto! ✨",
  reveja: "Ver de novo ↻",
};

/* ════════════════════════════════════════════════════════════════
   🖼️  IMAGENS — os PNGs ficam na pasta /public.
   • "normal": a Kuromi durante todo o cartão  → /public/kuromi.png
   • "final":  a Kuromi no grande final.
     Quer outra imagem só no final? Salve /public/kuromi-feliz.png e
     troque a linha "final" abaixo para "/kuromi-feliz.png".
     (Enquanto forem iguais, o cartão usa só o kuromi.png.)
   ════════════════════════════════════════════════════════════════ */
const IMAGENS: Imagens = {
  normal: "/kuromi.png",
  final: "/kuromi.png", // ← ex.: "/kuromi-feliz.png"
};

export default function Page() {
  return <KuromiCard textos={TEXTOS} imagens={IMAGENS} />;
}
