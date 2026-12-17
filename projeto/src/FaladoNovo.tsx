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
import {
  SEGS_N1,
  SEGS_N2,
  SEGS_N3,
  WORDS_N1,
  WORDS_N2,
  WORDS_N3,
} from "./naDataNovo";

// Gravação nova da Paty (16/12/2026, pasta "Gravacao Paty 2026-12-16 - 3 videos novos para Claude").
// O filtro e a cor que ela aplicou ficam como estão (nenhum ajuste de cor no vídeo dela).
// Acrescentado: cortes de pausa, legenda gigante no ritmo da fala, cenas reais em tela cheia,
// quadrinhos acima da cabeça (vários blocos), poucos emojis estáticos onde combinam com a fala.

export const FPS = 30;
const P = "brutos/novo/";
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
type Bloco = { de: number; ate: number; itens: { em: number; img: string }[] };
type Config = {
  paty: string;
  segs: [number, number][];
  words: [number, string][];
  gancho: { l1: string; l2: string; ate: number };
  broll: Broll[];
  quadros: Bloco[];
  emojis: { em: number; e: string }[]; // tempo (bruto) da palavra que recebe o emoji
  fimTiktok: number;
  final: { img: string; linha: string; italico: string };
  nude: string[];
  verde: string[];
  ganchoTopo?: boolean; // no 03 a Paty fica mais baixa: gancho acima da cabeça
  desce?: number;
  legendaBaixo?: number;
};

const MAKING = P + "lidiane_video_making-of-detalhes-madrinhas.mp4";

const N1: Config = {
  paty: P + "paty1.mp4",
  segs: SEGS_N1,
  words: WORDS_N1,
  gancho: { l1: "A NOIVA ATRASOU", l2: "uma hora e vinte.", ate: 5.5 },
  broll: [
    { de: 28.06, ate: 32.6, video: P + "b8103.mp4", inicio: 0 }, // "quando a noiva chega atrasada"
    { de: 42.88, ate: 47.2, video: MAKING, inicio: 26 }, // "a hora da noiva estar pronta"
    { de: 48.44, ate: 53.2, video: P + "b8027.mp4", inicio: 0 }, // "não é sorte, é roteiro… planejamento"
    { de: 54.44, ate: 56.5, video: MAKING, inicio: 16 }, // "combinado antes com a maquiadora"
    { de: 59.92, ate: 61.5, video: P + "b8073.mp4", inicio: 0 }, // "combinado com o fotógrafo"
    { de: 73.28, ate: 75.25, img: P + "lidiane_equipe_abraco-noiva.jpg" }, // "tranquila, sem estresse"
    { de: 75.32, ate: 77.5, video: P + "b8043.mp4", inicio: 2 }, // "seus convidados jamais…"
  ],
  quadros: [
    {
      de: 33.0,
      ate: 41.9,
      itens: [
        { em: 33.4, img: P + "m18.jpg" }, // maquiagem / produção
        { em: 36.66, img: P + "m23.jpg" }, // a foto que demorou
        { em: 38.44, img: P + "lidiane_equipe_ajudando-vestido.jpg" }, // o vestido
      ],
    },
    {
      de: 61.6,
      ate: 66.6,
      itens: [
        { em: 61.76, img: P + "m28.jpg" },
        { em: 63.3, img: P + "m33.jpg" },
        { em: 64.88, img: P + "m38.jpg" }, // fotos de making of
      ],
    },
  ],
  emojis: [
    { em: 16.94, e: "⏰" }, // atrasou
    { em: 74.1, e: "😌" }, // tranquila
  ],
  fimTiktok: 78.95,
  final: {
    img: P + "m28.jpg",
    linha: "Pontualidade não é sorte,",
    italico: "é roteiro bem feito.",
  },
  nude: [
    "noiva",
    "atrasou",
    "maquiagem",
    "foto",
    "vestido",
    "ajuste",
    "folga",
    "pronta",
    "sorte,",
    "maquiadora",
    "fotógrafo",
    "tranquila,",
    "estresse",
    "direct",
  ].map((w) => w.replace(/[,.]/g, "")),
  verde: ["roteiro", "planejamento", "combinado", "alinhamento", "organização"],
};

const N2: Config = {
  paty: P + "paty2.mp4",
  segs: SEGS_N2,
  words: WORDS_N2,
  gancho: { l1: "QUANTAS PESSOAS", l2: "trabalham no seu dia?", ate: 5.9 },
  broll: [
    { de: 9.98, ate: 12.1, video: P + "b8075.mp4", inicio: 0 }, // "uma pessoa conduz o cortejo"
    { de: 12.1, ate: 14.05, video: P + "b8014.mp4", inicio: 1 }, // "a outra recebe os convidados"
    { de: 14.05, ate: 15.9, video: P + "b7969.mp4", inicio: 0 }, // "a outra confere o salão"
    { de: 15.9, ate: 18.9, video: P + "b8073.mp4", inicio: 0 }, // "som, luz, fornecedores"
    { de: 28.5, ate: 30.5, video: P + "b8043.mp4", inicio: 2 }, // "número de convidados"
    { de: 45.48, ate: 50.3, video: P + "b8054.mp4", inicio: 1 }, // "equipe boa tem função clara"
  ],
  quadros: [
    {
      de: 19.24,
      ate: 24.6,
      itens: [
        { em: 19.3, img: P + "s8104.jpg" },
        { em: 20.5, img: P + "s8052.jpg" },
        { em: 22.0, img: P + "s8078.jpg" }, // cada uma na sua função
      ],
    },
    {
      de: 37.44,
      ate: 44.9,
      itens: [
        { em: 38.3, img: P + "m18.jpg" }, // making of
        { em: 39.26, img: P + "s8035.jpg" }, // vestido
        { em: 40.02, img: P + "s8103.jpg" }, // buquê
      ],
    },
  ],
  emojis: [
    { em: 40.02, e: "💐" }, // buquê
    { em: 44.58, e: "😌" }, // relaxar
  ],
  fimTiktok: 50.85,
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

const N3: Config = {
  paty: P + "paty3.mp4",
  segs: SEGS_N3,
  words: WORDS_N3,
  gancho: { l1: "OBRIGAÇÃO OU", l2: "responsabilidade?", ate: 4.2 },
  ganchoTopo: true,
  desce: 0,
  legendaBaixo: 290,
  broll: [
    { de: 11.42, ate: 15.9, video: P + "b7877.mp4", inicio: 0.5 }, // "quem trabalha muitas horas no seu casamento"
    { de: 28.94, ate: 31.5, video: P + "b8042.mp4", inicio: 0 }, // "o bufê fornece a refeição da equipe"
    { de: 44.24, ate: 47.2, video: P + "b8068.mp4", inicio: 2.2 }, // "horário combinado no roteiro"
    { de: 49.1, ate: 52.3, video: P + "b8078.mp4", inicio: 1 }, // "nenhuma função descoberta"
    { de: 56.68, ate: 61.6, video: P + "b8104.mp4", inicio: 2.5 }, // "contrato, lista de equipe e roteiro do dia"
  ],
  quadros: [
    {
      de: 17.0,
      ate: 24.5,
      itens: [
        { em: 17.12, img: P + "s7988.jpg" }, // cerimonial (equipe junta)
        { em: 18.5, img: P + "s8148.jpg" }, // foto, filmagem (equipe + fotógrafos)
        { em: 22.86, img: P + "s8105.jpg" }, // segurança e muito mais (equipe à noite)
      ],
    },
  ],
  emojis: [
    { em: 30.1, e: "🍲" }, // refeição
    { em: 45.6, e: "⏰" }, // horário
  ],
  fimTiktok: 62.2,
  final: {
    img: P + "lidiane_equipe_abraco-casal.jpg",
    linha: "Equipe bem cuidada,",
    italico: "dia bem cuidado.",
  },
  nude: [
    "fornecedores",
    "lanche",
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
    "responsabilidade",
    "direct",
  ],
  verde: ["planejamento", "roteiro", "combinado", "equipe"],
};

export const CONFIGS = { N1, N2, N3 };
export type Vid = keyof typeof CONFIGS;
export type FaladoNovoProps = { video: Vid; variante: Variante };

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

export const duracaoFaladoNovo = (p: FaladoNovoProps) =>
  timeline(CONFIGS[p.video], p.variante).fimFala +
  (p.variante === "base" ? 0 : f(3.3));

// tempo do bruto → quadro de saída; se cair numa pausa cortada, vai para o início do trecho seguinte
const mapa = (itens: Item[], t: number) => {
  for (const it of itens)
    if (t >= it.a - 0.05 && t <= it.b + 0.02)
      return it.ini + Math.round((t - it.a) * FPS);
  const prox = itens.find((it) => it.a > t);
  return prox ? prox.ini : null;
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
      (cur.length >= 2 || /[.,?!:;”]$/.test(prev.w) || x.t - prev.t > 18)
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
  emojis: Map<number, string>;
}> = ({ g, baixo, nude, verde, emojis }) => {
  const frame = useCurrentFrame() + g.ini;
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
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
              margin: "0 16px",
              opacity: v,
              translate: `0px ${interpolate(v, [0, 1], [14, 0])}px`,
              fontFamily: d ? serif : sans,
              fontStyle: d ? "italic" : "normal",
              fontWeight: 600,
              fontSize: d ? 158 : 118,
              color: n ? COR.nude : vd ? COR.verdeAgua : COR.fundoClaro,
              textShadow:
                "0 4px 22px rgba(7,33,38,0.85), 0 2px 4px rgba(7,33,38,0.7)",
            }}
          >
            {p.w.replace(/[“”"]/g, "")}
            {emojis.has(p.t) ? (
              <span
                style={{
                  fontFamily: "Noto Color Emoji",
                  fontStyle: "normal",
                  fontSize: 104,
                  marginLeft: 14,
                  textShadow: "none",
                }}
              >
                {emojis.get(p.t)}
              </span>
            ) : null}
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
  const quebra = l1.length <= 13 ? meio.length : Math.ceil(meio.length / 2);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        ...(topo ? { top: 200 } : { bottom: 330 }),
        textAlign: "center",
        opacity: sai,
      }}
    >
      <div
        style={{
          fontFamily: serif,
          fontWeight: 600,
          fontSize: l1.length <= 13 ? 112 : 132,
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

export const FaladoNovo: React.FC<FaladoNovoProps> = ({ video, variante }) => {
  const c = CONFIGS[video];
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { itens, fimFala } = timeline(c, variante);
  // blocos de quadrinhos (tempo de saída)
  const blocos = c.quadros
    .map((q) => ({ q, ini: mapa(itens, q.de), fim: mapa(itens, q.ate) }))
    .filter(
      (b): b is { q: Bloco; ini: number; fim: number } =>
        b.ini !== null && b.fim !== null && b.fim > b.ini,
    );
  const splitDe = (ini: number, fim: number) =>
    Math.min(
      interpolate(frame, [ini, ini + 0.4 * fps], [0, 1], {
        ...clamp,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      }),
      interpolate(frame, [fim - 0.4 * fps, fim], [1, 0], {
        ...clamp,
        easing: Easing.bezier(0.7, 0, 0.84, 0),
      }),
    );
  const split = Math.max(0, ...blocos.map((b) => splitDe(b.ini, b.fim)));
  const desce = (c.desce ?? 260) * split;
  const ganchoFim = mapa(itens, c.gancho.ate) ?? f(3);
  const gs = grupos(c, itens, fimFala);
  const nude = new Set(c.nude.map((w) => w.toLowerCase()));
  const verde = new Set(c.verde.map((w) => w.toLowerCase()));
  const emojis = new Map<number, string>();
  for (const e of c.emojis) {
    const q = mapa(itens, e.em);
    if (q !== null) emojis.set(q, e.e);
  }
  const noSplit = (it: Item) =>
    blocos.some((b) => it.ini + it.dur > b.ini && it.ini < b.fim);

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
      {blocos.map((b, j) =>
        b.q.itens.map((q, i) => {
          const de = mapa(itens, q.em);
          if (de === null || de >= b.fim) return null;
          return (
            <Sequence
              key={"q" + j + "-" + i}
              from={de}
              durationInFrames={b.fim - de}
              premountFor={fps}
            >
              <AbsoluteFill style={{ opacity: split }}>
                <Quadro img={q.img} x={50 + i * 330} dur={b.fim - de} />
              </AbsoluteFill>
            </Sequence>
          );
        }),
      )}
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
              baixo={c.legendaBaixo ?? 400 - 60 * split}
              nude={nude}
              verde={verde}
              emojis={emojis}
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

// Capa: foto real do assunto ou frame da Paty + gancho grande (legível no feed e no recorte 3:4 do perfil)
export const CapaFaladoNovo: React.FC<{
  video?: Vid;
  inicio?: number;
  img?: string;
  l1: string;
  l2: string;
  tam?: number;
  tam2?: number;
  topo?: boolean;
}> = ({ video, inicio = 0, img, l1, l2, tam = 168, tam2, topo }) => (
  <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
    {img ? (
      <Img
        src={staticFile(img)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
    ) : (
      <Video
        src={staticFile(CONFIGS[video ?? "N1"].paty)}
        trimBefore={f(inicio)}
        muted
        objectFit="cover"
        style={{ width: "100%", height: "100%" }}
      />
    )}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(to top, rgba(7,33,38,0.8) 0%, rgba(7,33,38,0.45) 30%, rgba(7,33,38,0) 52%)",
      }}
    />
    <Img
      src={staticFile("marca/png/script-nude.png")}
      style={{
        position: "absolute",
        top: topo ? 70 : 262,
        left: 800,
        width: 230,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        ...(topo ? { top: 250 } : { bottom: 300 }),
        textAlign: "center",
        fontFamily: serif,
        fontWeight: 600,
        fontSize: tam,
        lineHeight: 0.92,
        letterSpacing: 2,
        color: COR.fundoClaro,
        textShadow: "0 6px 30px rgba(7,33,38,0.9)",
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
