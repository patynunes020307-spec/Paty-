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
import { SEGS_01, WORDS_01 } from "./naData01";
import { SEGS_02, WORDS_02 } from "./naData02";

// Reels falados da Paty (brutos de 16/12/2026), no estilo aprovado no teste do "A noiva atrasou":
// voz original, cortes de pausa/repetição, B-roll real, 3 quadrinhos acima da cabeça,
// legenda grande no ritmo da fala com palavras-chave em Cormorant itálico nude/verde-água.

export const FPS = 30;
const P = "brutos/na/";
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Variante = "base" | "direct" | "tiktok";
type Broll = {
  de: number;
  ate: number;
  video?: string;
  inicio?: number;
  img?: string;
};
type Config = {
  paty: string;
  segs: [number, number][];
  words: [number, string][];
  gancho: { l1: string; l2: string; ate: number }; // ate = s do bruto até onde o gancho fica na tela
  broll: Broll[];
  quadros: { de: number; ate: number; itens: { em: number; img: string }[] };
  fimTiktok: number; // a versão TikTok termina antes da chamada falada para o direct
  final: { img: string; linha: string; italico: string };
  nude: string[];
  verde: string[];
  // enquadramento: no vídeo 01 a Paty fica mais baixa no quadro
  ganchoTopo?: boolean;
  legendaBaixo?: number;
  desce?: number;
};

const C01: Config = {
  paty: P + "paty01.mp4",
  segs: SEGS_01,
  words: WORDS_01,
  gancho: { l1: "OBRIGAÇÃO OU", l2: "responsabilidade?", ate: 44.6 },
  broll: [
    { de: 53.2, ate: 56.6, video: P + "b8104.mp4", inicio: 0 }, // "quem trabalha muitas horas no seu casamento"
    { de: 71.4, ate: 74.2, video: P + "b8023.mp4", inicio: 0.5 }, // "o bufê fornece a refeição da equipe"
    { de: 87.7, ate: 91.1, video: P + "b8146.mp4", inicio: 0 }, // "horário combinado no roteiro"
    { de: 92.5, ate: 95.5, video: P + "b8052.mp4", inicio: 2 }, // "nenhuma função descoberta no momento importante"
    { de: 101.1, ate: 105.9, video: P + "b8027.mp4", inicio: 0 }, // "contrato, lista da equipe e roteiro do dia"
  ],
  quadros: {
    de: 58.75,
    ate: 66.1,
    itens: [
      { em: 58.8, img: P + "s7969.jpg" }, // cerimonial
      { em: 60.6, img: P + "s8073.jpg" }, // foto, filmagem
      { em: 64.6, img: P + "s8106.jpg" }, // segurança e muito mais
    ],
  },
  fimTiktok: 106.0,
  ganchoTopo: true,
  legendaBaixo: 340,
  desce: 0,
  final: {
    img: P + "lidiane_equipe_abraco-casal.jpg",
    linha: "Equipe bem cuidada,",
    italico: "dia bem cuidado.",
  },
  nude: [
    "fornecedores",
    "comer",
    "horas",
    "noivos",
    "bufê",
    "refeição",
    "digna",
    "quente",
    "banquete",
    "revezamento",
    "reservado",
    "contrato",
    "contratos",
    "lanche",
    "responsabilidade",
    "direct",
  ],
  verde: ["planejamento", "roteiro", "combinado", "equipe"],
};

const C02: Config = {
  paty: P + "paty02.mp4",
  segs: SEGS_02,
  words: WORDS_02,
  gancho: { l1: "QUANTAS PESSOAS", l2: "trabalham no seu dia?", ate: 5.95 },
  broll: [
    { de: 9.9, ate: 12.05, video: P + "b8075.mp4", inicio: 0 }, // "uma pessoa conduz o cortejo"
    { de: 12.05, ate: 13.95, video: P + "b8014.mp4", inicio: 1 }, // "a outra recebe os convidados"
    { de: 13.95, ate: 15.85, video: P + "b7969.mp4", inicio: 0 }, // "a outra confere o salão"
    { de: 15.85, ate: 18.95, video: P + "b8073.mp4", inicio: 0 }, // "som, luz, fornecedores"
    { de: 28.3, ate: 30.3, video: P + "b8043.mp4", inicio: 2 }, // "número de convidados"
    { de: 52.4, ate: 55.2, video: P + "b8052.mp4", inicio: 2 }, // "equipe boa tem função clara"
  ],
  quadros: {
    de: 44.6,
    ate: 51.95,
    itens: [
      { em: 45.35, img: P + "q1-cabelo.jpg" }, // making of
      { em: 46.35, img: P + "s8035.jpg" }, // vestido
      { em: 47.05, img: P + "s8103.jpg" }, // buquê
    ],
  },
  fimTiktok: 57.3,
  final: {
    img: P + "lidiane_equipe_abraco-noiva.jpg",
    linha: "Nenhum momento",
    italico: "fica sem dono.",
  },
  nude: [
    "cortejo",
    "convidados",
    "salão",
    "som",
    "luz",
    "fornecedores",
    "funções",
    "função",
    "Premium",
    "exclusiva",
    "noiva",
    "making",
    "vestido",
    "buquê",
    "água",
    "brinde",
    "respiro",
    "dono",
    "direct",
  ],
  verde: ["equipe", "clara", "plano", "relaxar"],
};

export const CONFIGS = { "01": C01, "02": C02 };
export type FaladoNProps = { video: "01" | "02"; variante: Variante };

const norm = (w: string) => w.toLowerCase().replace(/[“”".,?!:;]/g, "");

type Item = { a: number; b: number; ini: number; dur: number; zoom: number };
// cada trecho é subdividido no fim das frases para alternar o enquadramento (punch-in seco)
const timeline = (c: Config, v: Variante) => {
  const segs =
    v === "tiktok"
      ? c.segs
          .filter(([a]) => a < c.fimTiktok)
          .map(([a, b]) => [a, Math.min(b, c.fimTiktok)] as [number, number])
      : c.segs;
  const fimFrase = c.words
    .filter(([, w]) => /[.?!]$/.test(w))
    .map(([t]) => t + 0.45);
  const itens: Item[] = [];
  let t = 0;
  let k = 0;
  for (const [a, b] of segs) {
    const cortes = [
      a,
      ...fimFrase.filter((x) => x > a + 1.2 && x < b - 1.2),
      b,
    ];
    for (let i = 0; i < cortes.length - 1; i++) {
      const dur = f(cortes[i + 1]) - f(cortes[i]);
      itens.push({
        a: cortes[i],
        b: cortes[i + 1],
        ini: t,
        dur,
        zoom: k++ % 2 ? 1.1 : 1,
      });
      t += dur;
    }
  }
  return { itens, fimFala: t };
};

export const duracaoFaladoN = (p: FaladoNProps) =>
  timeline(CONFIGS[p.video], p.variante).fimFala +
  (p.variante === "base" ? 0 : f(3.3));

const mapa = (itens: Item[], t: number) => {
  for (const it of itens)
    if (t >= it.a - 0.05 && t <= it.b + 0.02)
      return it.ini + Math.round((t - it.a) * FPS);
  return null;
};

const Fala: React.FC<{
  src: string;
  it: Item;
  zoom: number;
  muted?: boolean;
  estilo?: React.CSSProperties;
}> = ({ src, it, zoom, muted, estilo }) => (
  <Video
    src={staticFile(src)}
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
const grupos = (c: Config, itens: Item[], fimFala: number): Grupo[] => {
  const ws: { t: number; w: string }[] = [];
  for (const [t, w] of c.words) {
    // palavra que começa nos últimos 0,1 s de um trecho foi cortada do áudio: não entra na legenda
    const it = itens.find((x) => t >= x.a - 0.05 && t <= x.b - 0.1);
    const q = it ? it.ini + Math.round((t - it.a) * FPS) : null;
    if (q !== null && q < fimFala) ws.push({ t: q, w });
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
    const prox = gs[i + 1]?.ini ?? fimFala;
    g.fim = Math.min(prox, g.palavras[g.palavras.length - 1].t + f(1.2));
  });
  return gs;
};

const Legenda: React.FC<{
  g: Grupo;
  baixo: number;
  nude: Set<string>;
  verde: Set<string>;
}> = ({ g, baixo, nude, verde }) => {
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
        const n = nude.has(k);
        const vd = verde.has(k);
        const d = n || vd;
        const v = interpolate(frame, [p.t - 2, p.t + 3], [0, 1], clamp);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              margin: "0 14px",
              opacity: v,
              translate: `0px ${interpolate(v, [0, 1], [14, 0])}px`,
              fontFamily: d ? serif : sans,
              fontStyle: d ? "italic" : "normal",
              fontWeight: 600,
              fontSize: d ? 122 : 92,
              color: n ? COR.nude : vd ? COR.verdeAgua : COR.fundoClaro,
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

const Gancho: React.FC<{
  l1: string;
  l2: string;
  dur: number;
  topo?: boolean;
}> = ({ l1, l2, dur, topo }) => {
  const frame = useCurrentFrame();
  const palavras = l2.split(" ");
  const sai = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  const meio = l1.split(" ");
  const quebra = Math.ceil(meio.length / 2);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        ...(topo ? { top: 230 } : { bottom: 380 }),
        textAlign: "center",
        opacity: sai,
      }}
    >
      <div
        style={{
          fontFamily: serif,
          fontWeight: 600,
          fontSize: 150,
          lineHeight: 0.92,
          letterSpacing: 2,
          color: COR.fundoClaro,
          textShadow: "0 4px 24px rgba(7,33,38,0.8)",
        }}
      >
        {meio.slice(0, quebra).join(" ")}
        <br />
        {meio.slice(quebra).join(" ")}
      </div>
      <div style={{ marginTop: 18 }}>
        {palavras.map((w, i) => (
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
                [8 + i * 5, 13 + i * 5],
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

const Final: React.FC<{ c: Config; variante: Variante; dur: number }> = ({
  c,
  variante,
  dur,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      <Img
        src={staticFile(c.final.img)}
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
          linha: c.final.linha,
          italico: c.final.italico,
        }}
        duracao={dur + 12}
      />
    </AbsoluteFill>
  );
};

export const FaladoN: React.FC<FaladoNProps> = ({ video, variante }) => {
  const c = CONFIGS[video];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { itens, fimFala } = timeline(c, variante);
  const qIni = mapa(itens, c.quadros.de) ?? 0;
  const qFim = mapa(itens, c.quadros.ate) ?? 0;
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
  const desce = (c.desce ?? 260) * split;
  const ganchoFim = mapa(itens, c.gancho.ate) ?? f(3);
  const gs = grupos(c, itens, fimFala);
  const nude = new Set(c.nude.map((w) => w.toLowerCase()));
  const verde = new Set(c.verde.map((w) => w.toLowerCase()));
  const noSplit = (it: Item) => it.ini + it.dur > qIni && it.ini < qFim;

  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      {itens.map((it, i) =>
        noSplit(it) ? (
          <Sequence
            key={"bg" + i}
            from={it.ini}
            durationInFrames={it.dur}
            premountFor={fps}
          >
            <AbsoluteFill style={{ opacity: split }}>
              <Fala
                src={c.paty}
                it={it}
                zoom={1.2}
                muted
                estilo={{ filter: "blur(30px) brightness(0.8)" }}
              />
            </AbsoluteFill>
          </Sequence>
        ) : null,
      )}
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
            <Fala src={c.paty} it={it} zoom={noSplit(it) ? 1 : it.zoom} />
          </AbsoluteFill>
        </Sequence>
      ))}
      {c.quadros.itens.map((q, i) => {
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
      {c.broll.map((b, i) => {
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
      <Sequence durationInFrames={fimFala}>
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(to top, rgba(7,33,38,0.55) 0%, rgba(7,33,38,0.25) 22%, rgba(7,33,38,0) 40%)",
          }}
        />
      </Sequence>
      <Sequence durationInFrames={ganchoFim}>
        <Gancho
          l1={c.gancho.l1}
          l2={c.gancho.l2}
          dur={ganchoFim}
          topo={c.ganchoTopo}
        />
      </Sequence>
      {gs.map((g, i) =>
        g.ini >= ganchoFim ? (
          <Sequence
            key={"g" + i}
            from={g.ini}
            durationInFrames={Math.max(1, g.fim - g.ini)}
          >
            <Legenda
              g={g}
              baixo={c.legendaBaixo ?? 470 - 90 * split}
              nude={nude}
              verde={verde}
            />
          </Sequence>
        ) : null,
      )}
      {variante !== "base" ? (
        <Sequence from={fimFala} durationInFrames={f(3.3)} premountFor={fps}>
          <Final c={c} variante={variante} dur={f(3.3)} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

// Capa: frame real da Paty + gancho grande (legível no recorte 3:4 do perfil)
export const CapaFaladoN: React.FC<{
  video: "01" | "02";
  inicio: number;
  l1: string;
  l2: string;
  topo?: boolean;
  tam?: number;
  tam2?: number;
}> = ({ video, inicio, l1, l2, topo, tam = 150, tam2 }) => (
  <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
    <Video
      src={staticFile(CONFIGS[video].paty)}
      trimBefore={f(inicio)}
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
      src={staticFile(
        topo ? "marca/png/script-petroleo.png" : "marca/png/script-nude.png",
      )}
      style={
        topo
          ? { position: "absolute", top: 1430, left: 800, width: 230 }
          : { position: "absolute", top: 262, left: 800, width: 230 }
      }
    />
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        ...(topo ? { top: 330 } : { bottom: 430 }),
        textAlign: "center",
        fontFamily: serif,
        fontWeight: 600,
        fontSize: tam,
        lineHeight: 0.92,
        letterSpacing: 2,
        color: COR.fundoClaro,
        textShadow: "0 6px 30px rgba(7,33,38,0.85)",
      }}
    >
      {l1}
      <br />
      <span
        style={{ fontStyle: "italic", color: COR.nude, fontSize: tam2 ?? tam }}
      >
        {l2}
      </span>
    </div>
  </AbsoluteFill>
);
