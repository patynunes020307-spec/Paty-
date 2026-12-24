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
} from "remotion";
import { SANS, SERIF } from "./fontes";
import { COR } from "./marca";

// Agradecimentos 2026 (briefings/2026-12-24-agradecimentos.md).
// Voz original, legenda dinâmica Impactar e fotos reais nas passagens. Sem degradê.

export const FPS_AGR = 30;
const P = "brutos/agradecimentos/";
const f = (s: number) => Math.round(s * FPS_AGR);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.16, 1, 0.3, 1);

// Trechos do bruto, já divididos onde o enquadramento muda (s).
// Entre 55,12 e 59,66 sai a frase do casal, a pedido da Paty.
const TRECHOS: { a: number; b: number; zoom: number }[] = [
  { a: 25.9, b: 29.45, zoom: 1 },
  { a: 29.45, b: 35.5, zoom: 1 },
  { a: 35.5, b: 38.2, zoom: 1 },
  { a: 38.2, b: 41.58, zoom: 1.12 },
  { a: 41.58, b: 44.75, zoom: 1 },
  { a: 44.75, b: 47.7, zoom: 1 },
  { a: 47.7, b: 49.25, zoom: 1 },
  { a: 49.25, b: 51.2, zoom: 1.12 },
  { a: 51.2, b: 52.6, zoom: 1 },
  { a: 52.6, b: 53.95, zoom: 1.12 },
  { a: 53.95, b: 55.12, zoom: 1 },
  { a: 59.66, b: 61.2, zoom: 1 },
  { a: 61.2, b: 62.5, zoom: 1.12 },
  { a: 62.5, b: 64.9, zoom: 1 },
];

const ITENS = TRECHOS.reduce<
  { a: number; b: number; zoom: number; ini: number; dur: number }[]
>((acc, t) => {
  const ult = acc[acc.length - 1];
  return [
    ...acc,
    { ...t, ini: ult ? ult.ini + ult.dur : 0, dur: f(t.b) - f(t.a) },
  ];
}, []);
const FIM = ITENS[ITENS.length - 1];
export const DURACAO_AGR = FIM.ini + FIM.dur;

const q = (t: number) => {
  const it = ITENS.find((x) => t >= x.a && t < x.b) ?? FIM;
  return it.ini + f(t) - f(it.a);
};

// Fotos em tela cheia (passagens) e em quadro no céu, acima da cabeça
const CHEIAS = [
  { de: 27.4, ate: 29.45, img: "duas365", pos: "50% 0%" },
  { de: 59.66, ate: 61.2, img: "caderno", pos: "50% 50%" },
  { de: 62.5, ate: 64.9, img: "capa", pos: "70% 50%" },
];
const QUADROS = [
  { de: 36.3, ate: 38.2, img: "equipe", larg: 330, pos: "50% 45%" },
  { de: 51.2, ate: 52.6, img: "vestido", larg: 400, pos: "50% 35%" },
  { de: 30.5, ate: 33.2, img: "casal", larg: 660, pos: "50% 50%" },
  { de: 42.9, ate: 44.75, img: "festa", larg: 660, pos: "50% 50%" },
  { de: 45.95, ate: 47.7, img: "abraco", larg: 660, pos: "50% 50%" },
];

// "n" = destaque nude (o verde-água some na blusa azul); "c" = destaque claro, sobre o vestido rosado
type Tom = "n" | "c" | undefined;
type Palavra = [number, string, Tom?];
// Cada linha é uma tela de legenda
const LEGENDAS: Palavra[][] = [
  [
    [26.08, "Aqui"],
    [26.44, "a"],
    [26.55, "gente"],
  ],
  [
    [26.98, "está"],
    [27.43, "muito"],
    [27.89, "feliz", "n"],
  ],
  [
    [28.31, "e"],
    [28.48, "muito"],
    [28.72, "grata.", "n"],
  ],
  [
    [29.62, "Obrigada"],
    [30.21, "a"],
    [30.28, "cada"],
    [30.58, "casal,", "n"],
  ],
  [
    [31.1, "a"],
    [31.18, "cada"],
    [31.48, "debutante,", "n"],
  ],
  [
    [32.31, "a"],
    [32.38, "cada"],
    [32.68, "família", "n"],
  ],
  [
    [33.29, "que"],
    [33.52, "confiou", "n"],
  ],
  [
    [34.04, "na"],
    [34.32, "Impactar"],
    [34.72, "em"],
    [34.76, "2026.", "n"],
  ],
  [
    [35.4, "Obrigada"],
    [35.94, "à"],
    [36.01, "nossa"],
    [36.35, "equipe", "n"],
  ],
  [
    [36.76, "que"],
    [36.98, "chega"],
    [37.31, "antes,", "n"],
  ],
  [
    [37.83, "confere"],
    [38.26, "tudo", "n"],
  ],
  [
    [38.54, "e"],
    [38.61, "só"],
    [38.83, "descansa", "n"],
  ],
  [
    [39.37, "quando"],
    [39.78, "o"],
    [39.85, "último"],
  ],
  [
    [40.44, "convidado", "n"],
    [40.8, "vai"],
    [40.96, "embora."],
  ],
  [
    [41.77, "Obrigada"],
    [42.49, "a"],
    [42.58, "cada"],
  ],
  [
    [42.93, "fornecedor", "n"],
    [43.84, "parceiro.", "n"],
  ],
  [
    [44.83, "Sem"],
    [45.1, "vocês,", "n"],
  ],
  [
    [45.82, "os"],
    [46.0, "sonhos", "n"],
    [46.54, "de"],
    [46.72, "2026"],
  ],
  [
    [47.8, "não"],
    [48.16, "seriam"],
    [48.76, "realizados.", "n"],
  ],
  [
    [49.36, "Obrigada"],
    [49.87, "pelo"],
    [50.13, "comprometimento,", "n"],
  ],
  [
    [51.23, "pela"],
    [51.49, "responsabilidade,", "n"],
  ],
  [
    [52.65, "pelo"],
    [52.91, "profissionalismo", "n"],
  ],
  [
    [53.96, "e"],
    [54.0, "pelo"],
    [54.31, "amor", "n"],
  ],
  [
    [54.55, "pelo"],
    [54.62, "que"],
    [54.7, "fazem."],
  ],
  [
    [59.72, "A"],
    [59.8, "gente"],
    [60.1, "conduz,", "n"],
  ],
  [
    [60.6, "vocês"],
    [61.2, "vivem"],
  ],
  [
    [61.62, "cada"],
    [62.11, "momento.", "n"],
  ],
  [
    [62.57, "E"],
    [62.63, "que"],
    [62.83, "venha"],
    [63.16, "2027!", "c"],
  ],
];

const Legenda: React.FC<{ linha: Palavra[]; ini: number }> = ({
  linha,
  ini,
}) => {
  const frame = useCurrentFrame() + ini;
  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        right: 100,
        top: 1400,
        height: 250,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "center",
        alignItems: "baseline",
        columnGap: 24,
        lineHeight: 1.05,
      }}
    >
      {linha.map(([t, w, tom], i) => {
        const v = interpolate(frame, [q(t) - 2, q(t) + 3], [0, 1], clamp);
        return (
          <span
            key={i}
            style={{
              opacity: v,
              translate: `0px ${interpolate(v, [0, 1], [14, 0])}px`,
              fontFamily: tom ? SERIF : SANS,
              fontStyle: tom ? "italic" : "normal",
              fontWeight: 600,
              fontSize: tom ? 126 : 86,
              color: tom === "n" ? COR.nude : COR.fundoClaro,
              textShadow:
                "0 2px 4px rgba(7,33,38,0.85), 0 4px 22px rgba(7,33,38,0.85)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Cheia: React.FC<{ img: string; pos: string; dur: number }> = ({
  img,
  pos,
  dur,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ opacity: interpolate(frame, [0, 6], [0, 1], clamp) }}
    >
      <Img
        src={staticFile(`${P}${img}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          scale: interpolate(frame, [0, dur], [1, 1.06], clamp),
        }}
      />
    </AbsoluteFill>
  );
};

const Quadro: React.FC<{
  img: string;
  larg: number;
  pos: string;
  dur: number;
}> = ({ img, larg, pos, dur }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [0, 9], [0, 1], { ...clamp, easing: suave });
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - larg) / 2,
        top: 120,
        width: larg,
        height: 440,
        borderRadius: 18,
        overflow: "hidden",
        opacity: v,
        translate: `0px ${interpolate(v, [0, 1], [40, 0])}px`,
        boxShadow: "0 10px 30px rgba(7,33,38,0.35)",
      }}
    >
      <Img
        src={staticFile(`${P}${img}.jpg`)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          scale: interpolate(frame, [0, dur], [1, 1.06], clamp),
        }}
      />
    </div>
  );
};

export const Agradecimentos: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
    {ITENS.map((it) => (
      <Sequence
        key={it.a}
        from={it.ini}
        durationInFrames={it.dur}
        premountFor={FPS_AGR}
      >
        <Video
          src={staticFile(`${P}paty.mp4`)}
          trimBefore={f(it.a)}
          objectFit="cover"
          style={{
            width: "100%",
            height: "100%",
            scale: it.zoom,
            transformOrigin: "50% 75%",
          }}
        />
      </Sequence>
    ))}
    {QUADROS.map((x) => {
      const dur = q(x.ate - 0.01) + 1 - q(x.de);
      return (
        <Sequence
          key={x.img}
          from={q(x.de)}
          durationInFrames={dur}
          premountFor={FPS_AGR}
        >
          <Quadro img={x.img} larg={x.larg} pos={x.pos} dur={dur} />
        </Sequence>
      );
    })}
    {CHEIAS.map((x) => {
      const dur = q(x.ate - 0.01) + 1 - q(x.de);
      return (
        <Sequence
          key={x.img}
          from={q(x.de)}
          durationInFrames={dur}
          premountFor={FPS_AGR}
        >
          <Cheia img={x.img} pos={x.pos} dur={dur} />
        </Sequence>
      );
    })}
    {LEGENDAS.map((l, i) => {
      const ini = Math.max(0, q(l[0][0]) - 2);
      const prox = LEGENDAS[i + 1];
      const fim = prox ? q(prox[0][0]) - 2 : DURACAO_AGR;
      return (
        <Sequence key={i} from={ini} durationInFrames={fim - ini}>
          <Legenda linha={l} ini={ini} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

// Capa: "capa-fundo" = foto real do ensaio (THI00438); "capa-fundo-b" = imagem enviada pela Paty.
// Nas duas, o fundo é só prolongado para cima.
export const CapaAgradecimentos: React.FC<{ fundo: string }> = ({ fundo }) => (
  <AbsoluteFill style={{ backgroundColor: COR.fundoClaro }}>
    <Img
      src={staticFile(`${P}${fundo}.jpg`)}
      style={{ width: 1080, height: 1920 }}
    />
    <Img
      src={staticFile("marca/png/script-petroleo.png")}
      style={{ position: "absolute", left: 460, top: 256, width: 160 }}
    />
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 432,
        textAlign: "center",
        color: COR.petroleo,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 31,
          letterSpacing: 2,
        }}
      >
        A TODOS OS CLIENTES, PARCEIROS E EQUIPE,
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 128,
          lineHeight: 0.95,
          marginTop: 22,
        }}
      >
        o nosso muito
        <br />
        <span style={{ fontStyle: "italic" }}>obrigado por 2026!</span>
      </div>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 58,
          lineHeight: 1.1,
          marginTop: 28,
        }}
      >
        Feliz Natal e um próspero Ano Novo.
      </div>
    </div>
  </AbsoluteFill>
);
