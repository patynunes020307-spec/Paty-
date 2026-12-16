import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BlocoFrase } from "./CorteFilme";
import { SANS as sans, SERIF as serif } from "./fontes";
import { COR } from "./marca";
import { NA_SEGS, NA_WORDS } from "./naData";

// Reel falado "A noiva atrasou" (Paty, bruto de 16/12/2026).
// Voz original da Paty; cortes de pausa e da repetição; B-roll real (Lidiane & Thiago,
// pasta "05 Fotos e vídeos para usar (autorizados)"); 3 quadrinhos acima da cabeça;
// legenda grande no ritmo da fala com palavras-chave em Cormorant itálico nude/verde-água.

export const FPS = 30;
const P = "brutos/na/";
const PATY = P + "paty.mp4";
const MAKING = P + "lidiane_video_making-of-detalhes-madrinhas.mp4";
const NOIVO = P + "lidiane_video_noivo-padrinhos.mp4";

export type Variante = "base" | "direct" | "tiktok";
export type FaladoProps = { variante: Variante };

// Abertura: a própria fala "A noiva atrasou uma hora e vinte minutos." antecipada (gancho nos 3 s).
const COLD: [number, number] = [17.95, 21.98];
const FIM_TIKTOK = 95.6; // versão TikTok termina antes da frase falada "manda pra gente lá no Direct"
const FIM_SEG = 3.3; // cena final com CTA

// B-roll de tela cheia (tempo do bruto da fala → cena real que cobre a imagem; a voz continua)
type Broll = {
  de: number;
  ate: number;
  video?: string;
  inicio?: number;
  img?: string;
};
const BROLL: Broll[] = [
  { de: 37.68, ate: 40.76, video: MAKING, inicio: 17.0 }, // "foi a maquiagem que terminou depois…" → noiva em produção
  { de: 41.02, ate: 42.32, video: MAKING, inicio: 28.0 }, // "a foto que demorou" → noiva posando
  { de: 42.56, ate: 44.85, img: P + "lidiane_equipe_ajudando-vestido.jpg" }, // "o vestido que precisou de ajuste"
  { de: 47.6, ate: 50.74, video: NOIVO, inicio: 16.0 }, // "aí o cortejo espera" → padrinhos em fila
  { de: 51.38, ate: 54.0, video: MAKING, inicio: 13.0 }, // "a hora da noiva estar pronta"
  { de: 89.06, ate: 91.26, img: P + "lidiane_equipe_abraco-noiva.jpg" }, // "tranquila, sem estresse"
];

// Quadrinhos acima da cabeça (Paty fala; o quadro dela desce para abrir espaço, sem encolher)
const QUADROS = {
  de: 63.82,
  ate: 80.62,
  itens: [
    { em: 65.45, img: P + "q1-cabelo.jpg" }, // maquiadora → noiva em produção
    { em: 75.1, img: P + "q2-madrinhas-foto.jpg" }, // fotógrafo → madrinhas posando para foto
    { em: 79.5, img: P + "q3-noiva-posando.jpg" }, // making of → noiva posando de robe
  ],
};

const DESTAQUE_NUDE = new Set([
  "atrasou",
  "making of",
  "atrasada",
  "atrás",
  "começo",
  "problema",
  "maquiagem",
  "foto",
  "vestido",
  "ajuste",
  "folga",
  "cortejo",
  "espera",
  "pronta",
  "sorte",
  "maquiadora",
  "fotógrafo",
  "making",
  "of",
  "convidados",
  "amigo",
  "direct",
  "alegria",
  "triste",
]);
const DESTAQUE_VERDE = new Set([
  "roteiro",
  "planejamento",
  "pontual",
  "tranquila",
  "estresse",
  "combinado",
]);
const norm = (w: string) => w.toLowerCase().replace(/[“”".,?!:;]/g, "");

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const f = (s: number) => Math.round(s * FPS);

const segsDe = (v: Variante) =>
  v === "tiktok"
    ? NA_SEGS.filter(([a]) => a < FIM_TIKTOK).map(
        ([a, b]) => [a, Math.min(b, FIM_TIKTOK)] as [number, number],
      )
    : NA_SEGS;

type Item = { a: number; b: number; ini: number; dur: number };
const timeline = (v: Variante) => {
  const itens: Item[] = [];
  let t = 0;
  for (const [a, b] of [COLD, ...segsDe(v)]) {
    const dur = f(b - a);
    itens.push({ a, b, ini: t, dur });
    t += dur;
  }
  return { itens, fimFala: t };
};

export const duracaoFalado = (p: FaladoProps) =>
  timeline(p.variante).fimFala + (p.variante === "base" ? 0 : f(FIM_SEG));

// tempo do bruto → quadro de saída (ignora a abertura antecipada)
const mapa = (itens: Item[], t: number) => {
  for (const it of itens.slice(1)) {
    if (t >= it.a - 0.05 && t <= it.b + 0.02)
      return it.ini + Math.round((t - it.a) * FPS);
  }
  return null;
};

const Paty: React.FC<{
  it: Item;
  zoom: number;
  muted?: boolean;
  estilo?: React.CSSProperties;
}> = ({ it, zoom, muted, estilo }) => (
  <Video
    src={staticFile(PATY)}
    trimBefore={f(it.a)}
    muted={muted}
    objectFit="cover"
    style={{
      width: "100%",
      height: "100%",
      scale: zoom,
      transformOrigin: "50% 28%",
      ...estilo,
    }}
  />
);

const CenaBroll: React.FC<{ b: Broll; dur: number }> = ({ b, dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur], [1, 1.05], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      {b.video ? (
        <Video
          src={staticFile(b.video)}
          trimBefore={f(b.inicio ?? 0)}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%", scale: z }}
        />
      ) : (
        <Img
          src={staticFile(b.img!)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            scale: z,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const Quadro: React.FC<{ img: string; x: number; dur: number }> = ({
  img,
  x,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = interpolate(frame, [0, 0.45 * fps], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: 170,
        width: 310,
        height: 380,
        borderRadius: 18,
        overflow: "hidden",
        opacity: v,
        translate: `0px ${interpolate(v, [0, 1], [26, 0])}px`,
        boxShadow: "0 10px 30px rgba(7,33,38,0.35)",
      }}
    >
      <Img
        src={staticFile(img)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: interpolate(frame, [0, dur], [1, 1.06], clamp),
        }}
      />
    </div>
  );
};

type Grupo = { ini: number; fim: number; palavras: { t: number; w: string }[] };
const grupos = (itens: Item[], ateQuadro: number): Grupo[] => {
  const ws: { t: number; w: string }[] = [];
  for (const [t, w] of NA_WORDS) {
    const q = mapa(itens, t);
    if (q !== null && q < ateQuadro) ws.push({ t: q, w });
  }
  const gs: Grupo[] = [];
  let cur: { t: number; w: string }[] = [];
  const fecha = () => {
    if (cur.length) gs.push({ ini: cur[0].t, fim: 0, palavras: cur });
    cur = [];
  };
  ws.forEach((x, i) => {
    const prev = ws[i - 1];
    if (
      cur.length &&
      (cur.length >= 3 || /[.,?!:;”]$/.test(prev.w) || x.t - prev.t > 18)
    )
      fecha();
    cur.push(x);
  });
  fecha();
  gs.forEach((g, i) => {
    const prox = gs[i + 1]?.ini ?? ateQuadro;
    g.fim = Math.min(prox, g.palavras[g.palavras.length - 1].t + f(1.2));
  });
  return gs;
};

const Legenda: React.FC<{ g: Grupo; baixo: number }> = ({ g, baixo }) => {
  const frame = useCurrentFrame() + g.ini;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        bottom: baixo,
        textAlign: "center",
        lineHeight: 1.12,
      }}
    >
      {g.palavras.map((p, i) => {
        const k = norm(p.w);
        const nude = DESTAQUE_NUDE.has(k);
        const verde = DESTAQUE_VERDE.has(k);
        const v = interpolate(frame, [p.t - 2, p.t + 3], [0, 1], clamp);
        const destaque = nude || verde;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 14px",
              opacity: v,
              translate: `0px ${interpolate(v, [0, 1], [14, 0])}px`,
              fontFamily: destaque ? serif : sans,
              fontStyle: destaque ? "italic" : "normal",
              fontWeight: 600,
              fontSize: destaque ? 122 : 92,
              color: nude ? COR.nude : verde ? COR.verdeAgua : COR.fundoClaro,
              textShadow:
                "0 3px 18px rgba(7,33,38,0.75), 0 1px 3px rgba(7,33,38,0.6)",
            }}
          >
            {p.w.replace(/[“”"]/g, "")}
          </span>
        );
      })}
    </div>
  );
};

const Gancho: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const linha2 = ["uma", "hora", "e", "vinte", "minutos."];
  // tempos (bruto) de cada palavra da 2ª linha, relativos ao início da abertura
  const tw = NA_WORDS.filter(([t]) => t >= COLD[0] + 0.9 && t <= COLD[1]).map(
    ([t]) => f(t - COLD[0]),
  );
  const sai = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        bottom: 380,
        textAlign: "center",
        opacity: sai,
      }}
    >
      <div
        style={{
          fontFamily: serif,
          fontWeight: 600,
          fontSize: 168,
          lineHeight: 0.92,
          letterSpacing: 2,
          color: COR.fundoClaro,
          textShadow: "0 4px 24px rgba(7,33,38,0.8)",
        }}
      >
        A NOIVA
        <br />
        ATRASOU
      </div>
      <div style={{ marginTop: 18 }}>
        {linha2.map((w, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 10px",
              fontFamily: serif,
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 96,
              color: COR.nude,
              textShadow: "0 3px 18px rgba(7,33,38,0.8)",
              opacity: interpolate(
                frame,
                [(tw[i] ?? 0) - 2, (tw[i] ?? 0) + 3],
                [0, 1],
                clamp,
              ),
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};

const Final: React.FC<{ variante: Variante; dur: number }> = ({
  variante,
  dur,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      <Img
        src={staticFile(P + "lidiane_equipe_abraco-casal.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: interpolate(frame, [0, dur], [1, 1.05], clamp),
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to top, rgba(7,33,38,0.85) 0%, rgba(7,33,38,0.55) 22%, rgba(7,33,38,0) 45%)",
        }}
      />
      <BlocoFrase
        frase={{
          kicker:
            variante === "tiktok"
              ? "Manda a data e a cidade nos comentários"
              : "Manda a data e a cidade no direct",
          linha: "Casamento pontual",
          italico: "é roteiro bem feito.",
        }}
        duracao={dur + 12}
      />
    </AbsoluteFill>
  );
};

export const Falado: React.FC<FaladoProps> = ({ variante }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { itens, fimFala } = timeline(variante);
  const qIni = mapa(itens, QUADROS.de)!;
  const qFim = mapa(itens, Math.min(QUADROS.ate, itens[itens.length - 1].b))!;
  // abertura do espaço para os quadrinhos: o quadro da Paty encolhe e desce (0,4 s)
  const split = Math.min(
    interpolate(frame, [qIni, qIni + 0.4 * fps], [0, 1], {
      ...clamp,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }),
    interpolate(frame, [qFim - 0.4 * fps, qFim], [1, 0], {
      ...clamp,
      easing: Easing.bezier(0.7, 0, 0.84, 0),
    }),
  );
  const desce = 260 * split; // px que o quadro da Paty desce para abrir espaço aos quadrinhos
  const gs = grupos(itens, fimFala);

  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      {/* fundo desfocado só durante os quadrinhos */}
      {itens.map((it, i) =>
        it.ini + it.dur > qIni && it.ini < qFim ? (
          <Sequence
            key={"bg" + i}
            from={it.ini}
            durationInFrames={it.dur}
            premountFor={fps}
          >
            <AbsoluteFill style={{ opacity: split }}>
              <Paty
                it={it}
                zoom={1.2}
                muted
                estilo={{ filter: "blur(30px) brightness(0.8)" }}
              />
            </AbsoluteFill>
          </Sequence>
        ) : null,
      )}
      {/* fala da Paty (voz original) com punch-in alternado a cada corte */}
      {itens.map((it, i) => (
        <Sequence
          key={"p" + i}
          from={it.ini}
          durationInFrames={it.dur}
          premountFor={fps}
        >
          <AbsoluteFill
            style={{
              translate: `0px ${desce}px`,
              maskImage: `linear-gradient(to bottom, rgba(0,0,0,${1 - split}) 0px, black ${10 + 110 * split}px)`,
            }}
          >
            <Paty
              it={it}
              zoom={
                i === 0 || i % 2 || (it.ini + it.dur > qIni && it.ini < qFim)
                  ? 1
                  : 1.1
              }
            />
          </AbsoluteFill>
        </Sequence>
      ))}
      {/* quadrinhos */}
      {QUADROS.itens.map((q, i) => {
        const de = mapa(itens, q.em);
        if (de === null || de >= qFim) return null;
        return (
          <Sequence
            key={"q" + i}
            from={de}
            durationInFrames={qFim - de}
            premountFor={fps}
          >
            <AbsoluteFill style={{ opacity: split }}>
              <Quadro img={q.img} x={50 + i * 330} dur={qFim - de} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {/* B-roll real de tela cheia */}
      {BROLL.map((b, i) => {
        const de = mapa(itens, b.de);
        const ate = mapa(itens, b.ate);
        if (de === null || ate === null || ate <= de) return null;
        return (
          <Sequence
            key={"b" + i}
            from={de}
            durationInFrames={ate - de}
            premountFor={fps}
          >
            <CenaBroll b={b} dur={ate - de} />
          </Sequence>
        );
      })}
      {/* névoa leve só na faixa de baixo, para a legenda */}
      <Sequence durationInFrames={fimFala}>
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(to top, rgba(7,33,38,0.55) 0%, rgba(7,33,38,0.25) 22%, rgba(7,33,38,0) 40%)",
          }}
        />
      </Sequence>
      <Sequence durationInFrames={itens[0].dur}>
        <Gancho dur={itens[0].dur} />
      </Sequence>
      {gs.map((g, i) =>
        g.ini >= itens[0].dur ? (
          <Sequence
            key={"g" + i}
            from={g.ini}
            durationInFrames={Math.max(1, g.fim - g.ini)}
          >
            <Legenda g={g} baixo={470 - 90 * split} />
          </Sequence>
        ) : null,
      )}
      {variante !== "base" ? (
        <Sequence
          from={fimFala}
          durationInFrames={f(FIM_SEG)}
          premountFor={fps}
        >
          <Final variante={variante} dur={f(FIM_SEG)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

// Capa: frame real da Paty + gancho grande, legível também no recorte 3:4 do perfil (faixa central)
export const CapaFalado: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
    <Video
      src={staticFile(PATY)}
      trimBefore={f(6.5)}
      muted
      objectFit="cover"
      style={{ width: "100%", height: "100%" }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(to top, rgba(7,33,38,0.7) 0%, rgba(7,33,38,0.35) 30%, rgba(7,33,38,0) 50%)",
      }}
    />
    <Img
      src={staticFile("marca/png/script-nude.png")}
      style={{ position: "absolute", top: 262, left: 800, width: 230 }}
    />
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        bottom: 430,
        textAlign: "center",
        fontFamily: serif,
        fontWeight: 600,
        fontSize: 210,
        lineHeight: 0.9,
        letterSpacing: 2,
        color: COR.fundoClaro,
        textShadow: "0 6px 30px rgba(7,33,38,0.85)",
      }}
    >
      A NOIVA
      <br />
      <span style={{ fontStyle: "italic", color: COR.nude }}>ATRASOU</span>
    </div>
  </AbsoluteFill>
);
