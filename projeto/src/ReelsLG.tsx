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

// Peças do casamento Lauren & Gustavo (19/12/2026), feitas em 20/12/2026.
// Só mídia real da pasta do Drive. Texto gigante direto na imagem: sem caixa, sem fundo azul, sem névoa.
// Montserrat 700 no texto forte e Cormorant itálico nude no destaque (pedido da Paty de 20/12).
// Áudio: as cenas com conversa ou música de terceiros ficam mudas; a trilha é um piano original gerado em código.

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sombra = "0 2px 5px rgba(0,0,0,0.6), 0 0 22px rgba(0,0,0,0.5), 0 0 48px rgba(0,0,0,0.3)";
// Sombra reforçada só para cenas muito claras (vestido branco, céu): continua sendo sombra do texto, sem caixa nem véu.
const sombraForte = "0 0 3px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.75), 0 0 26px rgba(0,0,0,0.6), 0 0 60px rgba(0,0,0,0.4)";

type Midia = { src: string; de: number; dur: number; foto?: boolean; sobe?: number };
type Texto = { de: number; ate: number; forte: string; destaque?: string; tf?: number; td?: number; cta?: boolean };
export type Versao = "ig" | "tiktok" | "stories";
type Peca = { midia: Midia[]; textos: Texto[]; musica: string; dur: number; fimCta?: string; forte?: boolean };

const CTA = {
  ig: "MANDA A DATA E A CIDADE NO DIRECT",
  tiktok: "MANDA A DATA E A CIDADE NOS COMENTÁRIOS",
};

export const PECAS: Record<string, Peca> = {
  // v2 (20/12, nova direção da Paty): dor → decisão técnica → resolução; CTA discreto só no final.
  chuva: {
    dur: 21.3,
    forte: true,
    musica: "brutos/lgn/piano_chuva.wav",
    midia: [
      { src: "lg/t3.mp4", de: 0, dur: 3.5 },
      { src: "lgn/p1_nuvens.mp4", de: 3.5, dur: 3.5 },
      { src: "lgn/cerimonia.jpg", de: 7.0, dur: 3.5, foto: true, sobe: 170 },
      { src: "lgn/p1_cer1.mp4", de: 10.5, dur: 3.6 },
      { src: "lgn/p1_cer2.mp4", de: 14.1, dur: 3.0 },
      { src: "lgn/p1_cer3.mp4", de: 17.1, dur: 4.2 },
    ],
    textos: [
      { de: 0, ate: 3.5, forte: "CHOVEU NA VÉSPERA", destaque: "cerimônia ao ar livre", tf: 72, td: 100 },
      { de: 3.5, ate: 7.0, forte: "PLANO B PRONTO", destaque: "decisão na hora certa", tf: 80, td: 100 },
      { de: 7.0, ate: 10.5, forte: "DEUS SEGUROU", destaque: "a chuva", td: 170 },
      { de: 10.5, ate: 14.1, forte: "E O SOL VEIO", tf: 92 },
      { de: 18.0, ate: 21.3, forte: "", destaque: "último sim do ano", td: 96, cta: true },
    ],
  },
  contratos: {
    dur: 20.0,
    forte: true,
    musica: "brutos/lgn/piano_prova.wav",
    midia: [
      { src: "lg/t1.jpg", de: 0, dur: 3.5, foto: true, sobe: 200 },
      { src: "lg/t2.jpg", de: 3.5, dur: 3.5, foto: true, sobe: 240 },
      { src: "lgn/p2_cadeiras.mp4", de: 7.0, dur: 3.5 },
      { src: "lg/t6a.mp4", de: 10.5, dur: 2.0 },
      { src: "lgn/p2_vestido.mp4", de: 12.5, dur: 3.0 },
      { src: "lgn/p2_mesa.mp4", de: 15.5, dur: 2.0 },
      { src: "lgn/p2_bolo.mp4", de: 17.5, dur: 2.5 },
    ],
    textos: [
      { de: 0, ate: 3.5, forte: "CASAL MORANDO FORA", destaque: "casamento em Ouro Preto", tf: 62, td: 94 },
      { de: 3.5, ate: 7.0, forte: "VISITA TÉCNICA", destaque: "planejamento à distância", tf: 80, td: 92 },
      { de: 7.0, ate: 10.5, forte: "CONTRATO COM CONTRATO", destaque: "fornecedor com fornecedor", tf: 64, td: 88 },
      { de: 10.5, ate: 15.5, forte: "NO DIA", destaque: "tudo conferido", td: 130 },
      { de: 16.8, ate: 20.0, forte: "", destaque: "do sim ao bolo", td: 96, cta: true },
    ],
  },
  danca: {
    dur: 24.8,
    forte: true,
    musica: "brutos/lgn/piano_danca.wav",
    midia: [
      { src: "lgn/p3_danca1.mp4", de: 0, dur: 7.0 },
      { src: "lgn/p3_danca2.mp4", de: 7.0, dur: 3.0 },
      { src: "lgn/p3_giro.mp4", de: 10.0, dur: 4.8 },
      { src: "lgn/p3_brinde.mp4", de: 14.8, dur: 10.0 },
    ],
    textos: [
      { de: 0, ate: 6.0, forte: "PRIMEIRA DANÇA", destaque: "só os dois", tf: 80 },
      { de: 15.3, ate: 21.0, forte: "E O BRINDE", destaque: "em cascata", tf: 84 },
      { de: 21.5, ate: 24.8, forte: "", destaque: "pra fechar o ano", td: 96, cta: true },
    ],
  },
  equipe: {
    dur: 20.0,
    forte: true,
    musica: "brutos/lgn/piano_fundo.wav",
    midia: [
      { src: "lgn/p4_fita.mp4", de: 0, dur: 4.0 },
      { src: "lgn/p4_alinha.mp4", de: 4.0, dur: 3.5 },
      { src: "lgn/p4_cortejo.mp4", de: 7.5, dur: 4.0 },
      { src: "lgn/p4_cauda.mp4", de: 11.5, dur: 4.5 },
      { src: "lgn/p4_cadeiras.mp4", de: 16.0, dur: 4.0 },
    ],
    textos: [
      { de: 0, ate: 4.0, forte: "O QUE A EQUIPE FAZ", destaque: "e ninguém vê", tf: 72, td: 140 },
      { de: 4.0, ate: 7.5, forte: "ANTES DE TUDO", destaque: "a equipe alinhada", td: 120 },
      { de: 7.5, ate: 11.5, forte: "O CORTEJO", destaque: "no tempo certo", td: 130 },
      { de: 11.5, ate: 16.0, forte: "A CAUDA NA MÃO", destaque: "pra noiva só andar", tf: 76, td: 126 },
      { de: 16.6, ate: 20.0, forte: "", destaque: "isso é cerimonial", td: 96, cta: true },
    ],
  },
  // Stories da peça 1: tela 1 com espaço livre para a enquete do app; tela 2 com a virada do tempo.
  chuvaS1: {
    dur: 6,
    musica: "brutos/lgn/piano_chuva.wav",
    midia: [{ src: "lg/t3.mp4", de: 0, dur: 6 }],
    textos: [{ de: 0, ate: 6, forte: "DEUS SEGUROU", destaque: "a chuva", td: 170 }],
  },
  chuvaS2: {
    dur: 6,
    musica: "brutos/lgn/piano_chuva.wav",
    midia: [{ src: "lgn/cerimonia.jpg", de: 0, dur: 6, foto: true, sobe: 170 }],
    textos: [{ de: 0, ate: 6, forte: "E O SOL VEIO", tf: 92 }],
  },
};

const Entra: React.FC<{ de: number; ate: number; dur: number; atraso?: number; children: React.ReactNode; style: React.CSSProperties; sf?: boolean }> = ({ de, ate, dur, atraso = 0, children, style, sf }) => {
  const f = useCurrentFrame() / FPS;
  const i = interpolate(f, [de + atraso, de + atraso + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fimTela = ate >= dur - 0.01;
  const o = fimTela ? 1 : interpolate(f, [ate - 0.3, ate], [1, 0], clamp);
  return <div style={{ ...style, opacity: i * o, transform: `translateY(${(1 - i) * 50}px)`, textShadow: sf ? sombraForte : sombra }}>{children}</div>;
};

const Foto: React.FC<{ src: string; sobe: number; dur: number }> = ({ src, sobe, dur }) => {
  const z = interpolate(useCurrentFrame(), [0, dur * FPS], [1, 1.05], clamp);
  return (
    <AbsoluteFill>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(38px) brightness(0.92)", transform: "scale(1.15)" }} />
      <AbsoluteFill style={{ transform: `translateY(${-sobe}px)` }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: "50% 40%",
            WebkitMaskImage: sobe ? "linear-gradient(to bottom, black 72%, transparent 100%)" : undefined,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const ReelLG: React.FC<{ peca: string; versao: Versao }> = ({ peca, versao }) => {
  const p = PECAS[peca];
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {p.midia.map((m) => (
        <Sequence key={m.src + m.de} from={Math.round(m.de * FPS)} durationInFrames={Math.round(m.dur * FPS)}>
          {m.foto ? (
            <Foto src={"brutos/" + m.src} sobe={m.sobe ?? 0} dur={m.dur} />
          ) : (
            <Video src={staticFile("brutos/" + m.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </Sequence>
      ))}
      {p.textos.map((t, k) => {
        if (t.cta && versao === "stories") return null;
        return (
          <AbsoluteFill
            key={k}
            style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 360, paddingLeft: 56, paddingRight: 56, textAlign: "center", color: "white" }}
          >
            {t.cta ? (
              <>
                <Entra sf={p.forte} de={t.de} ate={t.ate} dur={p.dur} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: t.td ?? 130, lineHeight: 1.05, color: COR.nude, whiteSpace: "nowrap" }}>
                  {t.destaque}
                </Entra>
                <Entra sf={p.forte} de={t.de} ate={t.ate} dur={p.dur} atraso={0.4} style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, maxWidth: 900, letterSpacing: 1.5, lineHeight: 1.2, marginTop: 12 }}>
                  {CTA[versao as "ig" | "tiktok"]}
                </Entra>
              </>
            ) : (
              <>
                {t.forte ? (
                  <Entra sf={p.forte} de={t.de} ate={t.ate} dur={p.dur} style={{ fontFamily: SANS, fontWeight: 700, fontSize: t.tf ?? 76, letterSpacing: 3, lineHeight: 1.1, maxWidth: 900 }}>
                    {t.forte}
                  </Entra>
                ) : null}
                {t.destaque ? (
                  <Entra sf={p.forte} de={t.de} ate={t.ate} dur={p.dur} atraso={0.4} style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: t.td ?? 150, lineHeight: 1.05, color: COR.nude, whiteSpace: "nowrap" }}>
                    {t.destaque}
                  </Entra>
                ) : null}
              </>
            )}
          </AbsoluteFill>
        );
      })}
      <Audio
        src={staticFile(p.musica)}
        trimBefore={peca === "chuvaS2" ? 6 * FPS : 0}
        volume={(f) => interpolate(f, [0, 12, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], clamp)}
      />
    </AbsoluteFill>
  );
};

// Capa: foto real colorida, gancho curto, logo oficial PNG pequena no canto.
type Capa = { sf?: boolean; lx?: number; ly?: number; sobe?: number; foto: string; forte: string; destaque: string; logo: "nude" | "petroleo"; tf?: number; td?: number };
export const CAPAS: Record<string, Capa> = {
  chuva: { lx: 790, ly: 250, sobe: 230, foto: "lgn/cerimonia.jpg", forte: "DEUS SEGUROU", destaque: "a chuva", logo: "petroleo", td: 180 },
  contratos: { lx: 790, ly: 250, foto: "lgn/cadeiras_frame.jpg", forte: "NÃO É SÓ", destaque: "recepção", logo: "nude", tf: 90, td: 180 },
  equipe: { lx: 790, ly: 250, foto: "lgn/cauda_frame.jpg", forte: "O QUE NINGUÉM VÊ", destaque: "no casamento", logo: "petroleo", tf: 84, td: 170, sf: true },
  danca: { lx: 60, ly: 1000, sobe: 260, foto: "lgn/danca_foto.jpg", forte: "PRIMEIRA DANÇA", destaque: "e o brinde", logo: "petroleo", tf: 84, td: 170 },
};

export const CapaLG: React.FC<{ peca: string }> = ({ peca }) => {
  const c = CAPAS[peca];
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Foto src={"brutos/" + c.foto} sobe={c.sobe ?? 0} dur={1} />
      <Img src={staticFile(`marca/png/script-${c.logo}.png`)} style={{ position: "absolute", top: c.ly ?? 270, left: c.lx ?? 64, width: 230 }} />
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 380, textAlign: "center", color: "white" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: c.tf ?? 96, letterSpacing: 3, lineHeight: 1.1, textShadow: c.sf ? sombraForte : sombra }}>{c.forte}</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: c.td ?? 170, lineHeight: 1.05, color: COR.nude, textShadow: c.sf ? sombraForte : sombra }}>{c.destaque}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
