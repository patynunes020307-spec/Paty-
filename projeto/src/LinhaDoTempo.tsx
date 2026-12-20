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

// Reel "Linha do tempo" — casamento Lauren & Gustavo (19/12/2026, Vila Relicário), último evento do ano. Feito em 20/12/2026.
// Peça de prova e gratidão: SEM CTA e sem tela final. Só mídia real da pasta do casamento (miniaturas conferidas uma a uma).
// Voz: trechos inteiros da fala original da Paty (2026-12-19_Paty-ultimo-evento-do-ano v1/v2), frases completas, sem picar palavra.
// Legenda sincronizada (tempos do whisper.cpp local), palavra-chave em Cormorant itálico nude.
// Sem fala: som real baixo só na entrada do casal e no brinde; o resto é piano instrumental original (scripts/piano_lg.py).

const FPS = 30;
export const LDT_DUR = 52.6;
const P = "brutos/ldt/";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sombra = "0 0 3px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.75), 0 0 26px rgba(0,0,0,0.6), 0 0 60px rgba(0,0,0,0.4)";

type Cena = { src: string; de: number; dur: number; foto?: boolean; som?: number; origem?: string };
const CENAS: Cena[] = [
  // 1. MESES ATRÁS (fala A: planejamento à distância)
  { src: "a_face1.mp4", de: 0, dur: 2.3 },
  { src: "a_casal.jpg", de: 2.3, dur: 1.8, foto: true, origem: "50% 40%" },
  { src: "a_tecnica.jpg", de: 4.1, dur: 1.7, foto: true, origem: "50% 40%" },
  { src: "a_visita.mp4", de: 5.8, dur: 1.8 },
  { src: "a_face2.mp4", de: 7.6, dur: 4.5 },
  // 2. ONTEM, VÉSPERA
  { src: "b_chuva.mp4", de: 12.1, dur: 4.0 },
  // 3. HOJE, 13H (fala B: equipe que chega antes)
  { src: "c_caminho.mp4", de: 16.1, dur: 1.4 },
  { src: "c_cris.mp4", de: 17.5, dur: 2.0 },
  { src: "c_confere.mp4", de: 19.5, dur: 1.7 },
  { src: "c_fitas.mp4", de: 21.2, dur: 1.9 },
  // 4. 15H30
  { src: "d_mesa.mp4", de: 23.1, dur: 1.9 },
  { src: "d_convidados.mp4", de: 25.0, dur: 2.1 },
  // 5. 16H
  { src: "e_cauda.mp4", de: 27.1, dur: 2.0 },
  { src: "e_cerimonia.jpg", de: 29.1, dur: 2.5, foto: true, origem: "50% 45%" },
  // 6. NOITE (entrada com som real baixo, fala C, brinde com som real baixo)
  { src: "f_entrada.mp4", de: 31.6, dur: 2.8, som: 0.35 },
  { src: "f_danca.mp4", de: 34.4, dur: 2.3 },
  { src: "f_danca2.mp4", de: 36.7, dur: 2.3 },
  { src: "f_torre.mp4", de: 39.0, dur: 2.2 },
  { src: "f_brinde.mp4", de: 41.2, dur: 2.6, som: 0.4 },
  // 7. FECHAMENTO (fala D)
  { src: "g_face.mp4", de: 43.8, dur: 2.9 },
  { src: "g_pista.mp4", de: 46.7, dur: 2.8 },
  { src: "g_equipe.jpg", de: 49.5, dur: 3.1, foto: true, origem: "50% 40%" },
];

type Fase = { de: number; ate: number; marca: string; l1: string; l2: string };
const FASES: Fase[] = [
  { de: 0, ate: 12.1, marca: "MESES ATRÁS", l1: "Meses ligando", l2: "contrato com contrato" },
  { de: 12.1, ate: 16.1, marca: "ONTEM · VÉSPERA", l1: "Ontem: chuva.", l2: "O plano B já estava na mão" },
  { de: 16.1, ate: 23.1, marca: "HOJE · 13H", l1: "13h: conferir", l2: "tudo, antes de todo mundo" },
  { de: 23.1, ate: 27.1, marca: "15H30", l1: "15h30: cada lugar", l2: "no seu lugar" },
  { de: 27.1, ate: 31.6, marca: "16H", l1: "16h: Deus segurou a chuva", l2: "e o sol veio" },
  { de: 31.6, ate: 43.8, marca: "NOITE", l1: "A gente conduz.", l2: "Vocês vivem cada momento" },
  { de: 43.8, ate: LDT_DUR, marca: "FECHAMENTO", l1: "Último evento do ano.", l2: "Obrigada, 2026" },
];

// Falas: início no Reel, arquivo e blocos de legenda (tempos relativos ao início do trecho).
// Em cada bloco: [palavra, início]; kw marca a palavra-chave (Cormorant itálico nude).
type Bloco = { p: [string, number][]; kw?: number };
type Fala = { de: number; src: string; dur: number; blocos: Bloco[] };
const FALAS: Fala[] = [
  {
    de: 0, src: "fala_A.wav", dur: 11.55,
    blocos: [
      { p: [["Foram", 0], ["meses", 0.65]] },
      { p: [["de", 0.85], ["planejamento,", 1.02]], kw: 1 },
      { p: [["muita", 2.24], ["reunião", 2.59]] },
      { p: [["à", 3.15], ["distância,", 3.29]], kw: 1 },
      { p: [["visita", 4.12], ["técnica", 4.75]], kw: 1 },
      { p: [["nas", 5.6], ["vindas", 5.84], ["deles", 6.3]] },
      { p: [["aqui", 6.65], ["ao", 6.93], ["Brasil,", 7.07]] },
      { p: [["contrato", 7.61], ["ligado", 8.16]] },
      { p: [["com", 8.57], ["contrato,", 8.78]], kw: 1 },
      { p: [["fornecedor", 9.6], ["ligado", 10.12]] },
      { p: [["com", 10.5], ["fornecedor.", 10.59]], kw: 1 },
    ],
  },
  {
    de: 16.15, src: "fala_B.wav", dur: 6.75,
    blocos: [
      { p: [["Obrigada", 0.12], ["à", 0.48], ["nossa", 0.54], ["equipe", 0.84]], kw: 3 },
      { p: [["que", 1.2], ["chega", 1.38], ["antes,", 1.8]], kw: 2 },
      { p: [["confere", 2.19], ["tudo", 2.85]], kw: 1 },
      { p: [["e", 3.24], ["só", 3.28], ["descansa", 3.44]] },
      { p: [["quando", 3.84], ["o", 4.0], ["último", 4.14]] },
      { p: [["convidado", 4.4], ["vai", 4.92], ["embora.", 5.0]], kw: 2 },
    ],
  },
  {
    de: 34.5, src: "fala_C.wav", dur: 6.55,
    blocos: [
      { p: [["E", 0], ["Lauren", 0.08], ["e", 0.51], ["Gustavo,", 0.59]] },
      { p: [["obrigada", 1.4], ["por", 1.87], ["escolherem", 2.08]], kw: 0 },
      { p: [["a", 2.61], ["gente", 2.66], ["para", 2.98]] },
      { p: [["conduzir", 3.18], ["esse", 3.48], ["dia.", 3.66]], kw: 0 },
      { p: [["A", 4.12], ["gente", 4.17], ["conduz,", 4.53]], kw: 2 },
      { p: [["vocês", 4.82], ["vivem", 5.14]], kw: 1 },
      { p: [["cada", 5.37], ["momento.", 5.63]], kw: 1 },
    ],
  },
  {
    de: 43.8, src: "fala_D.wav", dur: 8.3,
    blocos: [
      { p: [["Hoje", 0.03], ["é", 0.38], ["o", 0.43]] },
      { p: [["último", 0.5], ["evento", 1.01]], kw: 0 },
      { p: [["do", 1.45], ["ano", 1.59], ["da", 1.81], ["Impactar", 1.95]] },
      { p: [["e", 2.58], ["a", 2.74], ["gente", 2.81], ["encerra", 3.21]], kw: 3 },
      { p: [["aqui", 3.66], ["no", 4.09], ["casamento", 4.2]] },
      { p: [["da", 4.78], ["Lauren", 4.92], ["e", 5.76], ["do", 5.83], ["Gustavo", 5.97]] },
      { p: [["com", 6.46], ["o", 6.66], ["coração", 6.74], ["cheio,", 7.37]], kw: 3 },
      { p: [["gente.", 7.86]] },
    ],
  },
];

const fadeIO = (t: number, de: number, ate: number, inD = 0.45, outD = 0.25) =>
  interpolate(t, [de, de + inD], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) *
  interpolate(t, [ate - outD, ate], [1, 0], clamp);

const Foto: React.FC<{ src: string; dur: number; origem?: string }> = ({ src, dur, origem }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], [1.02, 1.1], clamp);
  return (
    <Img
      src={staticFile(P + src)}
      style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: origem ?? "50% 50%" }}
    />
  );
};

// Marcador da fase + texto da fase (bloco fixo no terço inferior, uma fase por vez).
const FaseTexto: React.FC<{ t: number; fase: Fase; fim: boolean }> = ({ t, fase, fim }) => {
  const a = fadeIO(t, fase.de, fim ? 999 : fase.ate);
  const b = fadeIO(t, fase.de + 0.2, fim ? 999 : fase.ate);
  const c = fadeIO(t, fase.de + 0.4, fim ? 999 : fase.ate);
  const sobe = (p: number) => `translateY(${(1 - p) * 60}px)`;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 175, textAlign: "center", paddingLeft: 40, paddingRight: 40 }}>
      <div style={{ opacity: a, transform: sobe(a), fontFamily: SANS, fontWeight: 700, fontSize: fase.marca.length > 12 ? 96 : 118, letterSpacing: fase.marca.length > 12 ? 3 : 5, color: "white", lineHeight: 1, textShadow: sombra, whiteSpace: "nowrap" }}>
        {fase.marca}
      </div>
      <div style={{ opacity: b, transform: sobe(b), fontFamily: SANS, fontWeight: 700, fontSize: 74, letterSpacing: 1, color: "white", lineHeight: 1.08, marginTop: 20, maxWidth: 1000, textWrap: "balance", textShadow: sombra }}>
        {fase.l1}
      </div>
      <div style={{ opacity: c, transform: sobe(c), fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 96, color: COR.nude, lineHeight: 0.98, marginTop: 6, textShadow: sombra, maxWidth: 1020, textWrap: "balance" }}>
        {fase.l2}
      </div>
    </AbsoluteFill>
  );
};

const Legenda: React.FC<{ t: number }> = ({ t }) => {
  for (const fala of FALAS) {
    const r = t - fala.de;
    if (r < 0 || r > fala.dur + 0.15) continue;
    let atual = -1;
    fala.blocos.forEach((b, i) => {
      if (r >= b.p[0][1]) atual = i;
    });
    if (atual < 0) return null;
    const bl = fala.blocos[atual];
    const fimBloco = atual + 1 < fala.blocos.length ? fala.blocos[atual + 1].p[0][1] : fala.dur + 0.15;
    if (r > fimBloco) return null;
    return (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1390, paddingLeft: 60, paddingRight: 60 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: 18 }}>
          {bl.p.map(([w, s], i) => {
            const p = interpolate(r, [s - 0.04, s + 0.12], [0, 1], clamp);
            const kw = bl.kw === i;
            return (
              <span
                key={i}
                style={{
                  opacity: p,
                  transform: `translateY(${(1 - p) * 18}px)`,
                  textShadow: sombra,
                  ...(kw
                    ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 104, color: COR.nude }
                    : { fontFamily: SANS, fontWeight: 700, fontSize: 70, color: "white" }),
                  clipPath: kw ? `inset(0 ${(1 - interpolate(r, [s, s + 0.35], [0, 1], clamp)) * 100}% 0 0)` : undefined,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }
  return null;
};

const Textos: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const i = FASES.findIndex((f) => t >= f.de && t < f.ate);
  const fase = FASES[i < 0 ? FASES.length - 1 : i];
  return (
    <>
      <FaseTexto t={t} fase={fase} fim={fase === FASES[FASES.length - 1]} />
      <Legenda t={t} />
    </>
  );
};

// Piano baixo sob a fala, um pouco mais alto onde não há fala nem som real.
const volPiano = (f: number) => {
  const t = f / FPS;
  const fala = FALAS.some((x) => t >= x.de - 0.3 && t <= x.de + x.dur + 0.3);
  const real = CENAS.some((c) => c.som && t >= c.de && t <= c.de + c.dur);
  const base = fala ? 0.13 : real ? 0.2 : 0.42;
  return base * interpolate(t, [0, 0.6, LDT_DUR - 1.4, LDT_DUR], [0, 1, 1, 0], clamp);
};

export const LinhaDoTempo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {CENAS.map((c) => (
      <Sequence key={c.src} from={Math.round(c.de * FPS)} durationInFrames={Math.round(c.dur * FPS)}>
        {c.foto ? (
          <Foto src={c.src} dur={c.dur} origem={c.origem} />
        ) : (
          <Video
            src={staticFile(P + c.src)}
            muted={!c.som}
            volume={(f) => (c.som ? c.som * interpolate(f, [0, 6, c.dur * FPS - 6, c.dur * FPS], [0, 1, 1, 0], clamp) : 0)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </Sequence>
    ))}
    <Textos />
    {FALAS.map((fala) => (
      <Sequence key={fala.src} from={Math.round(fala.de * FPS)} durationInFrames={Math.ceil((fala.dur + 0.1) * FPS)}>
        <Audio src={staticFile(P + fala.src)} volume={1} />
      </Sequence>
    ))}
    <Audio src={staticFile(P + "piano.wav")} volume={volPiano} />
  </AbsoluteFill>
);

// Capa: sombra ainda mais carregada (sem caixa) porque o fundo da torre e da toalha é claro.
const sombraCapa = sombra + ", 0 0 90px rgba(0,0,0,0.55), 0 0 140px rgba(0,0,0,0.35)";
const forte = (size: number): React.CSSProperties => ({ fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: 3, lineHeight: 1.05, color: "white", textShadow: sombraCapa });
const destaque = (size: number): React.CSSProperties => ({ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: size, lineHeight: 1.0, color: COR.nude, textShadow: sombraCapa, whiteSpace: "nowrap" });

export const CapaLinhaDoTempo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Img src={staticFile(P + "capa.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Img src={staticFile("marca/png/script-petroleo.png")} style={{ position: "absolute", top: 200, left: 800, width: 220 }} />
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520, textAlign: "center" }}>
      <div style={forte(104)}>LINHA DO TEMPO:</div>
      <div style={{ ...destaque(150), marginTop: 6 }}>último evento</div>
      <div style={{ ...destaque(150), marginTop: -6 }}>do ano</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Capa escolhida pela Paty em 20/12: Lauren no altar do deck (print do Story dela, recortado sem a interface do app).
// Texto sobre o céu, longe da noiva; logo oficial pequeno.
export const CapaLinhaDoTempo2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Img src={staticFile(P + "capa2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Img src={staticFile("marca/png/script-nude.png")} style={{ position: "absolute", top: 190, left: 810, width: 210 }} />
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 360, textAlign: "center" }}>
      <div style={forte(104)}>LINHA DO TEMPO:</div>
      <div style={{ ...destaque(150), marginTop: 6 }}>último evento</div>
      <div style={{ ...destaque(150), marginTop: -6 }}>do ano</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Capa pedida pela Paty em 20/12 (retrato da Lauren com buquê, céu e serra). Texto no topo, sobre o céu, longe do rosto.
export const CapaLinhaDoTempo3: React.FC = () => {
  const pet = COR.petroleo;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Img src={staticFile(P + "capa3.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <Img src={staticFile("marca/png/script-petroleo.png")} style={{ position: "absolute", top: 1560, left: 780, width: 210 }} />
      {/* Texto na parte de baixo, sobre o vestido branco, em petróleo (contraste alto e sem caixa). */}
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 250, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, letterSpacing: 3, lineHeight: 1.05, color: pet }}>LINHA DO TEMPO:</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 128, lineHeight: 1.0, color: pet, marginTop: 4 }}>último evento</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 128, lineHeight: 1.0, color: pet, marginTop: -14 }}>do ano</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
