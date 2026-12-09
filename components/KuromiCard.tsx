"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";

/* Os textos e as imagens ficam em app/page.tsx — aqui estão os tipos e toda a animação. */
export type Textos = {
  para: string;
  toque: string;
  falas: string[];
  continuar: string;
  surpresa: string;
  final: string;
  finalSub: string;
  reveja: string;
};
export type Imagens = { normal: string; final: string };
type Fase = "fechado" | "abrindo" | "aberto" | "final";

const CORES = ["#a855f7", "#c084fc", "#e9d5ff", "#f472b6", "#f9a8d4", "#ffffff"];

/** deixa usar variáveis CSS (--x) dentro de style={{ }} */
const v = (o: object) => o as CSSProperties;

/** "aleatório" previsível: igual no servidor e no navegador (evita erro de hidratação) */
const prng = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/* ───────────── confete em ondas ───────────── */
async function disparaConfete() {
  const { default: confetti } = await import("canvas-confetti");
  const base = { colors: CORES, zIndex: 100, disableForReducedMotion: true };
  const formas = (() => {
    try {
      return ["💜", "💖", "✨"].map((text) => confetti.shapeFromText({ text, scalar: 2 }));
    } catch {
      return undefined; // navegador antigo: usa o confete padrão
    }
  })();

  // onda 1 — explosão no centro
  confetti({ ...base, particleCount: 140, spread: 100, startVelocity: 48, origin: { y: 0.7 } });
  // onda 2 — canhões laterais
  setTimeout(() => {
    confetti({ ...base, particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.75 } });
    confetti({ ...base, particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.75 } });
  }, 450);
  // onda 3 — corações e brilhos
  setTimeout(() => {
    confetti({ ...base, shapes: formas, scalar: 2, particleCount: 40, spread: 160, startVelocity: 32, gravity: 0.7, origin: { y: 0.55 } });
  }, 900);
  // onda 4 — chuva vinda do alto
  setTimeout(() => {
    const id = setInterval(() => {
      confetti({ ...base, particleCount: 6, spread: 120, startVelocity: 18, gravity: 0.8, ticks: 260, origin: { x: Math.random(), y: -0.1 } });
    }, 90);
    setTimeout(() => clearInterval(id), 2400);
  }, 1300);
}

/* ───────────── caveirinha fofa (selo e enfeite) ───────────── */
function Caveira({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="30" fill="#f472b6" stroke="#fff" strokeWidth="3" />
      <path d="M32 14c-9 0-15 6-15 14 0 5 2 8 5 10v6c0 2 1 3 3 3h14c2 0 3-1 3-3v-6c3-2 5-5 5-10 0-8-6-14-15-14z" fill="#fff" />
      <ellipse cx="25" cy="30" rx="4" ry="5" fill="#2b1055" />
      <ellipse cx="39" cy="30" rx="4" ry="5" fill="#2b1055" />
      <path d="M32 35.5c-1-1.8-4-1.2-4 .9 0 1.6 2.2 2.6 4 4.4 1.8-1.8 4-2.8 4-4.4 0-2.1-3-2.7-4-.9z" fill="#f472b6" />
      <path d="M27 44v3M32 44v3M37 44v3" stroke="#2b1055" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────── fundo: estrelinhas piscando + coraçõezinhos flutuando ───────────── */
function Ceu() {
  const { estrelas, coracoes } = useMemo(() => {
    const r = prng(7);
    const pick = (a: string[]) => a[Math.floor(r() * a.length)];
    return {
      estrelas: Array.from({ length: 34 }, () => ({
        x: r() * 100, y: r() * 100, s: 9 + r() * 14, t: 2.5 + r() * 3.5, d: r() * 5,
        g: pick(["✦", "✧", "✦"]), c: pick(["#ffffff", "#e9d5ff", "#f9a8d4"]),
      })),
      coracoes: Array.from({ length: 9 }, () => ({
        x: r() * 94, s: 14 + r() * 16, t: 13 + r() * 10, d: r() * 14, dx: (r() - 0.5) * 14,
        e: pick(["💜", "🖤", "💗", "💕"]),
      })),
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {estrelas.map((e, i) => (
        <span key={i} className="estrela" style={v({ left: `${e.x}%`, top: `${e.y}%`, fontSize: e.s, color: e.c, "--t": `${e.t}s`, "--d": `${e.d}s` })}>
          {e.g}
        </span>
      ))}
      <div className="opacity-60">
        {coracoes.map((h, i) => (
          <span key={i} className="flutua" style={v({ left: `${h.x}%`, fontSize: h.s, "--t": `${h.t}s`, "--d": `-${h.d}s`, "--n": "infinite", "--dx": `${h.dx}vw`, "--r": "25deg" })}>
            {h.e}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ───────────── final: corações e estrelas subindo pela tela inteira ───────────── */
function Explosao({ rodada }: { rodada: number }) {
  const itens = useMemo(() => {
    const r = prng(rodada * 97 + 13);
    const emojis = ["💜", "💖", "✨", "⭐", "💗", "🖤", "💫"];
    return Array.from({ length: 38 }, () => ({
      x: r() * 94, s: 18 + r() * 26, t: 3.2 + r() * 3.2, d: r() * 3,
      dx: (r() - 0.5) * 24, rot: (r() - 0.5) * 140, e: emojis[Math.floor(r() * emojis.length)],
    }));
  }, [rodada]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {itens.map((p, i) => (
        <span key={i} className="flutua" style={v({ left: `${p.x}%`, fontSize: p.s, "--t": `${p.t}s`, "--d": `${p.d}s`, "--dx": `${p.dx}vw`, "--r": `${p.rot}deg` })}>
          {p.e}
        </span>
      ))}
    </div>
  );
}

/* ───────────── envelope fechado → abre ───────────── */
function Envelope({ aberto, textos, onOpen }: { aberto: boolean; textos: Textos; onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`${textos.para}. ${textos.toque}`}
      className="flex w-[min(84vw,22rem)] flex-col items-center gap-8"
      initial={{ opacity: 0, y: 40, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 80, scale: 0.8, transition: { duration: 0.45 } }}
      transition={{ type: "spring", stiffness: 110, damping: 14 }}
    >
      <motion.div
        className="relative aspect-[10/7] w-full [perspective:900px]"
        animate={aberto ? { y: 0, rotate: 0 } : { y: [0, -8, 0], rotate: [-1.5, 1.5, -1.5] }}
        transition={aberto ? { duration: 0.4 } : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="absolute -inset-3 rounded-3xl bg-fuchsia-500/40 blur-2xl" />
        <div className="env-costas absolute inset-0 rounded-2xl" />
        {/* frente do envelope (o "V") */}
        <div className="env-bolso absolute inset-0 rounded-2xl" style={{ clipPath: "polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%)" }} />
        {/* aba que abre em 3D */}
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: "50% 0%" }}
          animate={{ rotateX: aberto ? 180 : 0 }}
          transition={{ delay: 0.3, duration: 0.75, ease: "easeInOut" }}
        >
          <div className="env-aba absolute inset-0 rounded-t-2xl" style={{ clipPath: "polygon(0 0, 100% 0, 50% 58%)" }} />
        </motion.div>

        <span className="absolute inset-x-0 bottom-[10%] text-center text-2xl font-semibold text-pink-100 [text-shadow:0_2px_0_#2e1065]">
          {textos.para}
        </span>

        {/* selo: pulsa fechado, estoura e some ao abrir */}
        <div className="absolute left-1/2 top-[58%] w-[21%] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={aberto ? { scale: [1, 1.3, 0], rotate: [0, -12, 30], opacity: [1, 1, 0] } : { scale: [1, 1.08, 1] }}
            transition={aberto ? { duration: 0.5 } : { duration: 2.2, repeat: Infinity }}
          >
            <Caveira className="block w-full drop-shadow-lg" />
          </motion.div>
        </div>
      </motion.div>

      <motion.span
        className="text-sm tracking-wide text-pink-200"
        animate={aberto ? { opacity: 0 } : { opacity: [0.4, 1, 0.4] }}
        transition={aberto ? { duration: 0.2 } : { duration: 2, repeat: Infinity }}
      >
        {textos.toque}
      </motion.span>
    </motion.button>
  );
}

/* ───────────── cartão completo ───────────── */
export default function KuromiCard({ textos, imagens }: { textos: Textos; imagens: Imagens }) {
  const [fase, setFase] = useState<Fase>("fechado");
  const [passo, setPasso] = useState(0);
  const [n, setN] = useState(0); // letras já digitadas (negativo = pequena pausa antes de falar)
  const [rodada, setRodada] = useState(0);

  const { falas } = textos;
  const letras = useMemo(() => Array.from(falas[passo] ?? ""), [falas, passo]);
  const pronta = n >= letras.length;
  const ultima = passo >= falas.length - 1;
  const final = fase === "final";
  const digitado = letras.slice(0, Math.max(n, 0)).join("");
  const resto = letras.slice(Math.max(n, 0)).join("");

  // imagens: se forem diferentes, as duas ficam carregadas e trocam com fade no final
  const fotos = Array.from(new Set([imagens.normal, imagens.final]));
  const atual = final ? imagens.final : imagens.normal;
  const pilha = fotos.map((src) => (
    <Image
      key={src}
      src={src}
      alt="Kuromi"
      fill
      loading="eager"
      draggable={false}
      sizes="(max-width: 640px) 55vw, 220px"
      className="select-none object-contain transition-opacity duration-500"
      style={{ opacity: src === atual ? 1 : 0 }}
    />
  ));

  // máquina de escrever
  useEffect(() => {
    if (fase !== "aberto" || pronta) return;
    const t = setTimeout(() => setN((x) => x + 1), 32);
    return () => clearTimeout(t);
  }, [fase, n, pronta]);

  const abrir = () => {
    if (fase !== "fechado") return;
    setFase("abrindo");
    setN(-28);
    setTimeout(() => setFase("aberto"), 1150);
  };
  const proximo = () => {
    setPasso((p) => p + 1);
    setN(-5);
  };
  const surpresa = () => {
    setFase("final");
    setRodada((r) => r + 1);
    disparaConfete();
  };
  const reiniciar = async () => {
    setFase("fechado");
    setPasso(0);
    setN(0);
    (await import("canvas-confetti")).default.reset();
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative flex min-h-dvh w-full overflow-x-clip">
        <Ceu />
        {/* pré-carrega a(s) imagem(ns) enquanto o envelope ainda está fechado */}
        <div aria-hidden className="pointer-events-none absolute -z-10 h-20 w-16 opacity-0">{pilha}</div>

        <div className="relative z-10 m-auto grid w-full max-w-md place-items-center px-4 py-6 [&>*]:col-start-1 [&>*]:row-start-1">
          <AnimatePresence>
            {(fase === "fechado" || fase === "abrindo") && (
              <Envelope key="envelope" aberto={fase === "abrindo"} textos={textos} onOpen={abrir} />
            )}

            {(fase === "aberto" || final) && (
              <motion.section
                key="cartao"
                className="cartao relative flex w-full flex-col items-center rounded-[2rem] px-4 pb-4 pt-7"
                style={{ transformPerspective: 1100, transformOrigin: "50% 100%" }}
                initial={{ opacity: 0, rotateX: -75, y: 60, scale: 0.8 }}
                animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
                transition={{ type: "spring", stiffness: 90, damping: 13, delay: 0.1 }}
              >
                <Caveira className="absolute -left-3 -top-4 w-11 -rotate-12" />
                <span className="absolute -right-2 -top-5 rotate-12 text-3xl">💜</span>
                <span className="pointer-events-none absolute inset-2 rounded-[1.6rem] border-2 border-dashed border-pink-200/25" />

                {/* balão de fala  →  mensagem final */}
                <div className="relative z-10 flex min-h-[8rem] w-full items-end justify-center">
                  <AnimatePresence mode="wait">
                    {final ? (
                      <motion.div key="fim" className="w-full text-center" exit={{ opacity: 0 }}>
                        <motion.h2
                          className="titulo texto-brilho font-bold text-white"
                          initial={{ scale: 2.6, opacity: 0, rotate: -8, filter: "blur(14px)" }}
                          animate={{ scale: 1, opacity: 1, rotate: 0, filter: "blur(0px)" }}
                          transition={{ type: "spring", stiffness: 200, damping: 11, delay: 0.15 }}
                        >
                          {textos.final}
                        </motion.h2>
                        <motion.p
                          className="sub mx-auto mt-3 max-w-[30ch] leading-snug text-pink-100"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 1.2, duration: 0.9 }}
                        >
                          {textos.finalSub}
                        </motion.p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={passo}
                        onClick={() => setN(letras.length)}
                        className="balao relative w-full rounded-3xl px-4 py-3 text-center font-medium leading-snug"
                        initial={{ opacity: 0, y: 14, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                        transition={{ type: "spring", stiffness: 260, damping: 18, delay: passo === 0 ? 0.9 : 0 }}
                      >
                        <p>
                          {digitado}
                          {!pronta && <span className="cursor" />}
                          <span className="invisible">{resto}</span>
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Kuromi: salta, flutua, brilha */}
                <div className="relative z-10 mt-6 w-fit">
                  <motion.div
                    className="brilho-kuromi absolute -inset-[24%] rounded-full"
                    animate={{ scale: final ? [1.1, 1.4, 1.1] : [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: final ? 1.3 : 3.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  {final && (
                    <motion.div
                      className="aura absolute -inset-[34%] rounded-full opacity-60"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
                    />
                  )}
                  <motion.div
                    initial={{ y: 90, scale: 0.3, rotate: -18, opacity: 0 }}
                    animate={
                      final
                        ? { y: [0, -42, 0, -24, 0], scale: [1, 1.14, 1, 1.07, 1], rotate: [0, -9, 9, -4, 0], opacity: 1 }
                        : { y: 0, scale: 1, rotate: 0, opacity: 1 }
                    }
                    transition={
                      final
                        ? { duration: 1.2, ease: "easeOut", repeat: 2, repeatDelay: 0.15 }
                        : { type: "spring", stiffness: 140, damping: 9, delay: 0.35 }
                    }
                  >
                    <motion.div
                      className="foto sombra-kuromi relative"
                      animate={{ y: [0, -9, 0], rotate: [-2.5, 2.5, -2.5] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      {pilha}
                    </motion.div>
                  </motion.div>

                  {/* coraçõezinhos e brilhos ao redor, só no grande final */}
                  {final &&
                    [
                      ["-left-6 top-2", "💜"],
                      ["-right-5 top-10", "💖"],
                      ["-left-3 bottom-8", "✨"],
                      ["-right-6 bottom-3", "💗"],
                      ["left-1/4 -top-6", "⭐"],
                      ["right-1/4 -top-4", "💜"],
                    ].map(([pos, e], i) => (
                      <motion.span
                        key={i}
                        className={`absolute text-2xl ${pos}`}
                        animate={{ y: [0, -30], opacity: [0, 1, 0], scale: [0.5, 1.2, 0.8] }}
                        transition={{ duration: 2.3, repeat: Infinity, delay: i * 0.35 }}
                      >
                        {e}
                      </motion.span>
                    ))}
                </div>

                {/* botão: Continuar → surpresa → Ver de novo */}
                <div className="relative z-10 mt-5 flex h-14 items-center justify-center">
                  {final ? (
                    <motion.button
                      type="button"
                      onClick={reiniciar}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 0.75 }}
                      whileHover={{ opacity: 1 }}
                      transition={{ delay: 3.6, duration: 0.8 }}
                      className="rounded-full px-4 py-2 text-sm text-pink-200"
                    >
                      {textos.reveja}
                    </motion.button>
                  ) : (
                    <motion.button
                      key={ultima ? "surpresa" : "continuar"}
                      type="button"
                      disabled={!pronta}
                      onClick={ultima ? surpresa : proximo}
                      initial={false}
                      animate={{ opacity: pronta ? 1 : 0, y: pronta ? 0 : 10 }}
                      whileTap={{ scale: 0.94 }}
                      className={
                        ultima
                          ? "btn-surpresa rounded-full px-7 py-3.5 text-lg font-bold text-white"
                          : "rounded-full border-2 border-pink-200/70 bg-white/10 px-7 py-2.5 font-semibold text-pink-100"
                      }
                    >
                      {ultima ? textos.surpresa : textos.continuar}
                    </motion.button>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {final && <Explosao key={rodada} rodada={rodada} />}
        {final && (
          <motion.div
            key={`flash-${rodada}`}
            className="pointer-events-none fixed inset-0 z-30 bg-white"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
          />
        )}
      </main>
    </MotionConfig>
  );
}
