import { Audio, Video } from "@remotion/media";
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
import { SANS, SERIF } from "./fontes";
import { COR } from "./marca";

// Stories 19/12/2026 — casamento Lauren & Gustavo, Vila Relicário (Ouro Preto).
// Mídia: só arquivos reais da pasta do Drive "2026-12-19 — Lauren & Gustavo".
// Texto direto sobre a imagem, sem névoa, sem caixa, sem fundo azul (pedido da Paty no briefing do dia).
// Música: piano original gerado em código (scripts/piano_lg.py), contínua entre as telas.

export const FPS_LG = 30;
export const TELA_S = 6;
const T = TELA_S * FPS_LG;
const P = "brutos/lg/";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Midia = { src: string; de: number; ate: number; foto?: boolean; sobe?: number };
type Tela = {
  nome: string;
  midia: Midia[];
  l1: string;
  l2: string;
  l3: string;
  t3: number; // tamanho do destaque
  cta?: string;
};

export const TELAS: Tela[] = [
  {
    nome: "01-planejamento-casal",
    midia: [{ src: "t1.jpg", de: 0, ate: 6, foto: true, sobe: 200 }],
    l1: "MESES ATRÁS...",
    l2: "isso aqui já estava",
    l3: "sendo ligado",
    t3: 150,
  },
  {
    nome: "02-visita-tecnica",
    midia: [{ src: "t2.jpg", de: 0, ate: 6, foto: true, sobe: 240 }],
    l1: "VISITA TÉCNICA",
    l2: "cada data no Brasil",
    l3: "tinha que render",
    t3: 132,
  },
  {
    nome: "03-ceu-ontem",
    midia: [{ src: "t3.mp4", de: 0, ate: 6 }],
    l1: "ONTEM: CHUVA",
    l2: "e o plano B?",
    l3: "já estava na mão",
    t3: 132,
  },
  {
    nome: "04-caminho-vivi-dirigindo",
    midia: [
      { src: "t4a.mp4", de: 0, ate: 1.6 },
      { src: "t4b.mp4", de: 1.6, ate: 6 },
    ],
    l1: "HOJE: CÉU AZUL",
    l2: "último evento",
    l3: "do ano",
    t3: 160,
  },
  {
    nome: "05-cris-abrindo-porta",
    midia: [{ src: "t5.mp4", de: 0, ate: 6 }],
    l1: "CHEGAMOS",
    l2: "primeira coisa?",
    l3: "conferir tudo",
    t3: 150,
  },
  {
    nome: "06-conferencias-producao",
    midia: [
      { src: "t6a.mp4", de: 0, ate: 3 },
      { src: "t6b.jpg", de: 3, ate: 4.5, foto: true, sobe: 260 },
      { src: "t6c.jpg", de: 4.5, ate: 6, foto: true, sobe: 220 },
    ],
    l1: "NÃO É SÓ RECEPÇÃO",
    l2: "foram meses ligando",
    l3: "contrato com contrato",
    t3: 108,
    cta: "Manda a data e a cidade no direct",
  },
];

const sombra = "0 2px 5px rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.5), 0 0 48px rgba(0,0,0,0.3)";

const Linha: React.FC<{ inicio: number; children: React.ReactNode; style: React.CSSProperties }> = ({
  inicio,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [inicio * FPS_LG, (inicio + 0.55) * FPS_LG], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * 50}px)`, textShadow: sombra }}>
      {children}
    </div>
  );
};

const Foto: React.FC<{ src: string; sobe: number; dur: number }> = ({ src, sobe, dur }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dur * FPS_LG], [1, 1.06], clamp);
  return (
    <AbsoluteFill>
      {/* fundo: a própria foto desfocada, para a parte que fica livre embaixo */}
      <Img
        src={staticFile(P + src)}
        style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(38px) brightness(0.92)", transform: "scale(1.15)" }}
      />
      <AbsoluteFill style={{ transform: `translateY(${-sobe}px)` }}>
        <Img
          src={staticFile(P + src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${z})`,
            transformOrigin: "50% 40%",
            WebkitMaskImage: sobe ? "linear-gradient(to bottom, black 72%, transparent 100%)" : undefined,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TelaLG: React.FC<{ i: number; comMusica?: boolean }> = ({ i, comMusica = true }) => {
  const t = TELAS[i];
  const { durationInFrames } = useVideoConfig();
  const temCta = Boolean(t.cta);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {t.midia.map((m) => {
        const dur = m.ate - m.de;
        return (
          <Sequence key={m.src} from={Math.round(m.de * FPS_LG)} durationInFrames={Math.round(dur * FPS_LG)}>
            {m.foto ? (
              <Foto src={m.src} sobe={m.sobe ?? 0} dur={dur} />
            ) : (
              <Video src={staticFile(P + m.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )}
          </Sequence>
        );
      })}
      {/* bloco de texto: parte de baixo, acima dos 300 px da base (área segura) */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 330,
          paddingLeft: 60,
          paddingRight: 60,
          textAlign: "center",
          color: "white",
        }}
      >
        <Linha inicio={0} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, letterSpacing: 3, lineHeight: 1.1 }}>
          {t.l1}
        </Linha>
        <Linha
          inicio={0.4}
          style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 86, lineHeight: 1.1, marginTop: 10 }}
        >
          {t.l2}
        </Linha>
        <Linha
          inicio={0.8}
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: t.t3,
            lineHeight: 1.05,
            color: COR.nude,
            whiteSpace: "nowrap",
          }}
        >
          {t.l3}
        </Linha>
        {temCta ? (
          <Linha
            inicio={2.0}
            style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, lineHeight: 1.2, marginTop: 22, letterSpacing: 0.5 }}
          >
            {t.cta}
          </Linha>
        ) : null}
      </AbsoluteFill>
      {comMusica ? (
        <Audio
          src={staticFile("brutos/lg-piano.wav")}
          trimBefore={i * T}
          volume={(f) =>
            interpolate(f, [0, 8, durationInFrames - 10, durationInFrames], [0, 1, 1, 0], clamp)
          }
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const StoriesLGCompleto: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {TELAS.map((_, i) => (
      <Sequence key={i} from={i * T} durationInFrames={T}>
        <TelaLG i={i} comMusica={false} />
      </Sequence>
    ))}
    <Audio src={staticFile("brutos/lg-piano.wav")} />
  </AbsoluteFill>
);
