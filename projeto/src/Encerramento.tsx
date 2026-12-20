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
} from "remotion";
import { SANS, SERIF } from "./fontes";
import { COR } from "./marca";

// Reel de encerramento do ano — casamento Lauren & Gustavo (19/12/2026, Vila Relicário). Feito em 20/12/2026.
// Peça de gratidão: SEM CTA em nenhuma tela e sem tela final. Só mídia real da pasta do casamento.
// Texto gigante direto na imagem (Montserrat 700 + Cormorant itálico nude), sombra forte, sem caixa nem névoa.
// Áudio: som original da festa (entrada, torre, brinde) baixo; na pista o som original tem música de terceiros
// e fica mudo, coberto pelo piano instrumental original da Impactar.

const FPS = 30;
export const ENC_DUR = 25;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sombra = "0 0 3px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.75), 0 0 26px rgba(0,0,0,0.6), 0 0 60px rgba(0,0,0,0.4)";

type Clip = { src: string; de: number; dur: number; som?: boolean };
const CLIPS: Clip[] = [
  { src: "a_entrada.mp4", de: 0, dur: 3.0, som: true },
  { src: "b_torre.mp4", de: 3.0, dur: 4.0, som: true },
  { src: "c_servir.mp4", de: 7.0, dur: 3.0, som: true },
  { src: "d_brinde.mp4", de: 10.0, dur: 4.0, som: true },
  { src: "e_pista.mp4", de: 14.0, dur: 2.0 },
  { src: "f_giro.mp4", de: 16.0, dur: 4.0 },
];

// Linha que entra subindo, uma por vez.
const Linha: React.FC<{ t: number; de: number; ate: number; fim?: boolean; style: React.CSSProperties; children: React.ReactNode }> = ({ t, de, ate, fim, style, children }) => {
  const i = interpolate(t, [de, de + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = fim ? 1 : interpolate(t, [ate - 0.25, ate], [1, 0], clamp);
  return (
    <div style={{ ...style, opacity: i * o, transform: `translateY(${(1 - i) * 70}px) scale(${0.94 + 0.06 * i})`, textShadow: sombra }}>
      {children}
    </div>
  );
};

const forte = (size: number): React.CSSProperties => ({ fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: 2, lineHeight: 1.08, color: "white", maxWidth: 1000 });
const destaque = (size: number): React.CSSProperties => ({ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: size, lineHeight: 1.0, color: COR.nude, whiteSpace: "nowrap" });

const Textos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const bloco = (de: number, ate: number, a: React.ReactNode, b: React.ReactNode, fim = false, inverte = false, tf = 118) =>
    t >= de && t < ate + 0.01 ? (
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 340, paddingLeft: 50, paddingRight: 50, textAlign: "center" }}>
        <Linha t={t} de={de} ate={ate} fim={fim} style={inverte ? destaque(158) : forte(tf)}>{a}</Linha>
        <Linha t={t} de={de + 0.35} ate={ate} fim={fim} style={inverte ? { ...forte(66), maxWidth: 940, marginTop: 14 } : destaque(200)}>{b}</Linha>
      </AbsoluteFill>
    ) : null;
  return (
    <>
      {bloco(0.0, 6.8, "ÚLTIMO EVENTO", "do ano", false, false, 96)}
      {bloco(7.0, 13.8, "DEUS SEGUROU", "a chuva", false, false, 104)}
      {t >= 14.0 && t < 19.81 ? (
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 340, textAlign: "center" }}>
          <Linha t={t} de={14.0} ate={19.8} style={forte(86)}>E FECHAMOS 2026</Linha>
          <Linha t={t} de={14.35} ate={19.8} style={destaque(200)}>assim</Linha>
        </AbsoluteFill>
      ) : null}
      {bloco(20.0, 25, "Obrigada, 2026.", "QUEM TEM UM BOM CERIMONIAL, TEM TUDO.", true, true)}
    </>
  );
};

const Bar: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 5 * FPS], [1, 1.07], clamp);
  return <Img src={staticFile("brutos/enc/bar.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 45%" }} />;
};

export const Encerramento: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {CLIPS.map((c) => (
      <Sequence key={c.src} from={Math.round(c.de * FPS)} durationInFrames={Math.round(c.dur * FPS)}>
        <Video
          src={staticFile("brutos/enc/" + c.src)}
          muted={!c.som}
          volume={(f) => (c.som ? 0.55 * interpolate(f, [0, 5, c.dur * FPS - 5, c.dur * FPS], [0, 1, 1, 0], clamp) : 0)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>
    ))}
    <Sequence from={20 * FPS}>
      <Bar />
    </Sequence>
    <Textos />
    {/* piano entra por baixo no brinde e assume na pista (som original da pista tem música de terceiros) */}
    <Sequence from={Math.round(12.5 * FPS)}>
      <Audio
        src={staticFile("brutos/enc/piano.wav")}
        volume={(f) => interpolate(f, [0, 1.5 * FPS, (ENC_DUR - 12.5 - 1.2) * FPS, (ENC_DUR - 12.5) * FPS], [0, 0.9, 0.9, 0], clamp)}
      />
    </Sequence>
  </AbsoluteFill>
);

export const CapaEncerramento: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Img src={staticFile("brutos/enc/capa_entrada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Img src={staticFile("marca/png/script-nude.png")} style={{ position: "absolute", top: 230, left: 800, width: 220 }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 360, textAlign: "center" }}>
      <div style={{ ...forte(96), textShadow: sombra }}>ÚLTIMO EVENTO</div>
      <div style={{ ...destaque(210), textShadow: sombra }}>do ano</div>
    </AbsoluteFill>
  </AbsoluteFill>
);
