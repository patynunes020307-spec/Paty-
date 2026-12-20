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

// Reel falado "Ninguém pode ver a noiva pronta" — Vivi no casamento Lauren & Gustavo (19/12/2026).
// Fala real (h_811de9, 16,0 s → 35,55 s), transcrita localmente com whisper.cpp. Só correções de grafia
// do reconhecimento ("noiga" → "noiva", "feitar" → "feitas"); nenhuma palavra acrescentada.
// Estilo "falado com camadas" do Guia (11/12): legenda palavra por palavra em Montserrat, palavra-chave
// em Cormorant itálico nude revelada da esquerda para a direita. Nada cobre o rosto (rosto no terço de cima).

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sombra = "0 0 3px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.75), 0 0 26px rgba(0,0,0,0.6), 0 0 60px rgba(0,0,0,0.4)";
const INI = 16.0; // início do trecho no bruto
const FALA = 19.55; // duração da fala
export const VIVI_DUR = 23.05;

type Frase = { de: number; ate: number; palavras: [string, number][]; chave?: [string, number]; pergunta?: boolean };

// Tempos em segundos do bruto (whisper, palavra a palavra).
const FRASES: Frase[] = [
  {
    de: 16.0, ate: 20.95, pergunta: true,
    palavras: [["E", 17.0], ["nessa", 17.13], ["hora", 17.64], ["pode", 18.0], ["ficar", 18.44], ["a", 18.99], ["pessoa", 19.12], ["aqui", 19.36], ["circulando", 19.51], ["enquanto", 20.0], ["ela", 20.41], ["faz", 20.52], ["foto?", 20.66]],
  },
  {
    de: 21.0, ate: 22.98,
    palavras: [["Não", 21.0], ["pode,", 21.17], ["né?", 21.42], ["Ninguém", 21.68], ["pode", 22.02], ["ver", 22.19], ["a", 22.32], ["noiva", 22.36], ["pronta.", 22.59]],
    chave: ["noiva pronta", 22.3],
  },
  {
    de: 23.0, ate: 25.98,
    palavras: [["Então", 23.0], ["a", 23.42], ["gente", 23.53], ["segura", 23.9], ["o", 24.25], ["pessoal,", 24.38], ["pede", 25.0], ["pra", 25.12], ["eles", 25.21], ["aguardarem", 25.35], ["um", 25.68], ["pouquinho,", 25.69]],
    chave: ["segura o pessoal", 23.9],
  },
  {
    de: 26.0, ate: 28.1,
    palavras: [["porque", 26.0], ["agora", 26.52], ["é", 26.77], ["o", 26.9], ["momento", 26.98], ["dela.", 27.47]],
    chave: ["o momento dela", 26.9],
  },
  {
    de: 28.15, ate: 31.0,
    palavras: [["Então", 28.15], ["a", 28.41], ["gente", 28.6], ["faz", 28.81], ["todas", 29.01], ["as", 29.48], ["fotos,", 29.5], ["aí", 30.0], ["depois", 30.14], ["de", 30.36], ["feitas", 30.45], ["as", 30.68], ["fotos", 30.82]],
    chave: ["todas as fotos", 29.0],
  },
  {
    de: 31.0, ate: 33.98,
    palavras: [["a", 31.01], ["gente", 31.08], ["libera", 31.49], ["a", 32.0], ["todos", 32.06], ["os", 32.49], ["participantes", 32.5], ["do", 33.29], ["evento.", 33.64]],
    chave: ["libera", 31.5],
  },
  {
    de: 34.0, ate: 35.55,
    palavras: [["Mas", 34.05], ["só", 34.08], ["um", 34.21], ["pouquinho,", 34.21], ["só", 34.5], ["um", 34.63], ["pouquinho.", 34.66]],
  },
];

const CTA = {
  ig: "MANDA A DATA E A CIDADE NO DIRECT",
  tiktok: "MANDA A DATA E A CIDADE NOS COMENTÁRIOS",
};

const Legenda: React.FC = () => {
  const t = useCurrentFrame() / FPS + INI;
  const f = FRASES.find((x) => t >= x.de && t < x.ate);
  if (!f) return null;
  const sai = interpolate(t, [f.ate - 0.15, f.ate], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 330, paddingLeft: 70, paddingRight: 70, textAlign: "center" }}>
      {f.pergunta ? (
        <div style={{ opacity: sai * interpolate(t, [16.1, 16.5], [0, 1], clamp), marginBottom: 18, textShadow: sombra }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 74, letterSpacing: 3, color: "white", lineHeight: 1.1 }}>NA HORA DAS FOTOS</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 118, color: COR.nude, lineHeight: 1.05, whiteSpace: "nowrap" }}>pode circular gente?</div>
        </div>
      ) : null}
      {f.chave ? (
        <div
          style={{
            fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 132, lineHeight: 1.0, color: COR.nude, whiteSpace: "nowrap",
            textShadow: sombra, opacity: sai, marginBottom: 14,
            clipPath: `inset(-30% ${100 - interpolate(t, [f.chave[1], f.chave[1] + 0.6], [0, 100], { ...clamp, easing: Easing.out(Easing.quad) })}% -30% -5%)`,
          }}
        >
          {f.chave[0]}
        </div>
      ) : null}
      <div style={{ maxWidth: 900, opacity: sai, lineHeight: 1.25 }}>
        {f.palavras.map(([w, ini], k) => {
          const o = interpolate(t, [ini - 0.05, ini + 0.2], [0, 1], clamp);
          return (
            <span
              key={k}
              style={{
                fontFamily: SANS, fontWeight: 700, fontSize: f.pergunta ? 46 : 52, letterSpacing: 0.5,
                color: "white", textShadow: sombra, opacity: o,
                display: "inline-block", marginRight: 14, transform: `translateX(${(1 - o) * -10}px)`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Fim: React.FC<{ versao: "ig" | "tiktok" }> = ({ versao }) => {
  const f = useCurrentFrame() / FPS;
  const a = interpolate(f, [0.2, 0.7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const b = interpolate(f, [0.6, 1.1], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 360, textAlign: "center", color: "white" }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 104, color: COR.nude, textShadow: sombra, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, whiteSpace: "nowrap" }}>
        o momento é dela
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, letterSpacing: 1.5, lineHeight: 1.2, maxWidth: 900, marginTop: 12, textShadow: sombra, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>
        {CTA[versao]}
      </div>
    </AbsoluteFill>
  );
};

// Fecho em cena real: a cerimônia ao ar livre com céu azul (resultado do trabalho da equipe).
const FotoFim: React.FC = () => {
  const z = interpolate(useCurrentFrame(), [0, (VIVI_DUR - FALA) * FPS], [1, 1.05], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile("brutos/lgn/cerimonia.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(38px)", transform: "scale(1.15)" }} />
      <AbsoluteFill style={{ transform: "translateY(-170px)" }}>
        <Img src={staticFile("brutos/lgn/cerimonia.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, WebkitMaskImage: "linear-gradient(to bottom, black 72%, transparent 100%)" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ReelVivi: React.FC<{ versao: "ig" | "tiktok" }> = ({ versao }) => {
  const { durationInFrames } = useVideoConfig();
  const fimF = Math.round(FALA * FPS);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Sequence durationInFrames={fimF}>
        <Video src={staticFile("brutos/lgn/p5_vivi.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
      {/* corte de bastidor: a noiva pronta, protegida pela equipe, enquanto a Vivi diz "agora é o momento dela" */}
      <Sequence from={Math.round((26.0 - INI) * FPS)} durationInFrames={Math.round(2.1 * FPS)}>
        <Video src={staticFile("brutos/lgn/p5_noiva.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Sequence>
      <Sequence from={fimF}>
        <FotoFim />
        <Fim versao={versao} />
      </Sequence>
      <Sequence durationInFrames={fimF}>
        <Legenda />
      </Sequence>
      <Audio src={staticFile("brutos/lgn/p5_vivi_fala.wav")} />
      <Audio
        src={staticFile("brutos/lgn/piano_fundo.wav")}
        volume={(f) => interpolate(f, [0, 15, fimF - 20, fimF + 10, durationInFrames - 30, durationInFrames], [0, 0.1, 0.1, 0.85, 0.85, 0], clamp)}
      />
    </AbsoluteFill>
  );
};

export const CapaVivi: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Img src={staticFile("brutos/lgn/vestido_frame.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Img src={staticFile("marca/png/script-petroleo.png")} style={{ position: "absolute", top: 250, left: 790, width: 230 }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380, textAlign: "center", color: "white" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 84, letterSpacing: 3, lineHeight: 1.1, textShadow: sombra }}>NINGUÉM PODE VER</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 160, lineHeight: 1.05, color: COR.nude, textShadow: sombra }}>a noiva pronta</div>
    </AbsoluteFill>
  </AbsoluteFill>
);
