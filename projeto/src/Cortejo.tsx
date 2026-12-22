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

// Reel "O cortejo não é uma fila" (briefings/2026-12-22-cortejo.md).
// Foto limpa, sem degradê (Guia, 22/12/2026): o texto fica no tapete, no céu
// ou no fundo claro. Efeito principal único: quadro fixo, só troca quem chega.

export const FPS_CORTEJO = 30;
export const DURACAO_CORTEJO = 540;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.bezier(0.16, 1, 0.3, 1);
const foto = (n: string) => staticFile(`brutos/cortejo/${n}.jpg`);

// Recorte: x e y são o canto do recorte e h a altura dele, em fração da foto
type Corte = {
  n: string;
  w: number;
  h0: number;
  x: number;
  y: number;
  h: number;
};
const F = {
  noivo: { n: "032", w: 4600, h0: 3070, x: 0.4255, y: 0, h: 1 },
  espera: { n: "278", w: 4595, h0: 3455, x: 0.255, y: 0, h: 1 },
  padrinhos: { n: "107", w: 3071, h0: 4600, x: 0.14, y: 0.5, h: 0.49 },
  criancas: { n: "181", w: 4600, h0: 3071, x: 0.3, y: 0.27, h: 0.62 },
  noiva: { n: "303", w: 4600, h0: 3071, x: 0.345, y: 0.45, h: 0.55 },
  altar: { n: "545", w: 3071, h0: 4600, x: 0.12, y: 0, h: 1 },
  colNoivo: { n: "032", w: 4600, h0: 3070, x: 0.481, y: 0.44, h: 0.3 },
  colPadrinhos: { n: "146", w: 4600, h0: 3071, x: 0.514, y: 0.42, h: 0.5 },
  colNoiva: { n: "315", w: 4600, h0: 3071, x: 0.42, y: 0.52, h: 0.45 },
} satisfies Record<string, Corte>;

const Foto: React.FC<{
  c: Corte;
  largura: number;
  altura: number;
  duracao: number;
  origem?: string;
}> = ({ c, largura, altura, duracao, origem = "50% 60%" }) => {
  const frame = useCurrentFrame();
  const alt = altura / c.h;
  const larg = (alt * c.w) / c.h0;
  return (
    <div
      style={{
        position: "relative",
        width: largura,
        height: altura,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: origem,
          scale: interpolate(frame, [0, duracao], [1, 1.05], clamp),
        }}
      >
        <Img
          src={foto(c.n)}
          style={{
            position: "absolute",
            width: larg,
            height: alt,
            maxWidth: "none",
            left: -c.x * larg,
            top: -c.y * alt,
          }}
        />
      </div>
    </div>
  );
};

const Etiqueta: React.FC<{ texto: string; cor: string; de?: number }> = ({
  texto,
  cor,
  de = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 22,
        marginBottom: 24,
      }}
    >
      <div
        style={{
          height: 3,
          backgroundColor: cor,
          width: interpolate(frame, [de, de + 0.5 * fps], [0, 64], {
            ...clamp,
            easing: suave,
          }),
        }}
      />
      <div
        style={{
          color: cor,
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 28,
          letterSpacing: 4,
          whiteSpace: "nowrap",
          opacity: interpolate(frame, [de, de + 0.4 * fps], [0, 1], clamp),
        }}
      >
        {texto}
      </div>
    </div>
  );
};

const Sobe: React.FC<{
  de?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ de = 0, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontWeight: 600,
        lineHeight: 1.06,
        whiteSpace: "nowrap",
        ...style,
        opacity: interpolate(frame, [de, de + 0.45 * fps], [0, 1], clamp),
        translate: interpolate(
          frame,
          [de, de + 0.45 * fps],
          ["0px 26px", "0px 0px"],
          { ...clamp, easing: suave },
        ),
      }}
    >
      {children}
    </div>
  );
};

// 1) Gancho digitado sobre o tapete
const Gancho: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l1 = "O cortejo";
  const l2 = "não é uma fila.";
  const n = Math.floor((frame / fps) * 25) + 1;
  const total = l1.length + l2.length;
  const cursor = <span style={{ fontWeight: 500 }}>|</span>;
  return (
    <AbsoluteFill>
      <Foto
        c={F.noivo}
        largura={1080}
        altura={1920}
        duracao={duracao}
        origem="24% 62%"
      />
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 1392,
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 104,
          lineHeight: 1.02,
          whiteSpace: "nowrap",
          color: COR.petroleoEscuro,
        }}
      >
        {l1.slice(0, n)}
        {n <= l1.length ? cursor : null}
        <br />
        <span style={{ fontStyle: "italic" }}>
          {l2.slice(0, Math.max(0, n - l1.length))}
          {n > l1.length && n < total ? cursor : null}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// 2) A virada, no céu
const Virada: React.FC<{ duracao: number }> = ({ duracao }) => (
  <AbsoluteFill>
    <Foto c={F.espera} largura={1080} altura={1920} duracao={duracao} />
    <div style={{ position: "absolute", left: 96, top: 250 }}>
      <Sobe de={3} style={{ fontSize: 104, color: COR.petroleo }}>
        É a história
      </Sobe>
      <Sobe
        de={14}
        style={{ fontSize: 120, color: COR.petroleo, fontStyle: "italic" }}
      >
        chegando ao altar.
      </Sobe>
    </div>
  </AbsoluteFill>
);

// 3) Quadro fixo: o corredor é o mesmo, só troca quem chega
const Entrada: React.FC<{
  c: Corte;
  num: string;
  artigo: string;
  palavra: string;
  duracao: number;
}> = ({ c, num, artigo, palavra, duracao }) => (
  <AbsoluteFill style={{ backgroundColor: COR.fundoClaro }}>
    <div style={{ position: "absolute", left: 96, top: 230 }}>
      <Foto c={c} largura={888} altura={990} duracao={duracao} />
    </div>
    <div style={{ position: "absolute", left: 96, top: 1282 }}>
      <Etiqueta texto={num} cor={COR.azulAuxiliar} />
      <Sobe style={{ fontSize: 152, color: COR.petroleo }}>
        {artigo} <span style={{ fontStyle: "italic" }}>{palavra}</span>
      </Sobe>
    </div>
  </AbsoluteFill>
);

// 4) Três quadros lado a lado, um por um
const Tres: React.FC<{ duracao: number }> = ({ duracao }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: COR.fundoClaro }}>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 230,
          display: "flex",
          gap: 18,
        }}
      >
        {[F.colNoivo, F.colPadrinhos, F.colNoiva].map((c, i) => (
          <div
            key={c.n}
            style={{
              opacity: interpolate(frame, [i * 8 - 9, i * 8], [0, 1], clamp),
            }}
          >
            <Foto c={c} largura={284} altura={990} duracao={duracao} />
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 96, top: 1290 }}>
        <Sobe de={6} style={{ fontSize: 104, color: COR.petroleo }}>
          A ordem se ensaia.
        </Sobe>
        <Sobe
          de={32}
          style={{ fontSize: 104, color: COR.petroleo, fontStyle: "italic" }}
        >
          O tempo se marca.
        </Sobe>
      </div>
    </AbsoluteFill>
  );
};

// 5) Final em cena real, sem logo, chamada única
const Final: React.FC<{ duracao: number }> = ({ duracao }) => (
  <AbsoluteFill>
    <Foto
      c={F.altar}
      largura={1080}
      altura={1920}
      duracao={duracao}
      origem="50% 0%"
    />
    <div style={{ position: "absolute", left: 96, top: 224 }}>
      <Sobe de={4} style={{ fontSize: 84, color: COR.petroleo }}>
        A gente conduz.
      </Sobe>
      <Sobe
        de={24}
        style={{
          fontSize: 84,
          color: COR.petroleo,
          fontStyle: "italic",
          marginBottom: 26,
        }}
      >
        Vocês vivem cada momento.
      </Sobe>
      <Etiqueta
        texto="MANDA A DATA E A CIDADE NO DIRECT"
        cor={COR.petroleo}
        de={44}
      />
    </div>
  </AbsoluteFill>
);

export const Cortejo: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COR.fundoClaro }}>
    <Sequence durationInFrames={90}>
      <Gancho duracao={90} />
    </Sequence>
    <Sequence from={90} durationInFrames={90}>
      <Virada duracao={90} />
    </Sequence>
    <Sequence from={180} durationInFrames={50}>
      <Entrada
        c={F.padrinhos}
        num="01"
        artigo="Os"
        palavra="padrinhos."
        duracao={50}
      />
    </Sequence>
    <Sequence from={230} durationInFrames={50}>
      <Entrada
        c={F.criancas}
        num="02"
        artigo="As"
        palavra="crianças."
        duracao={50}
      />
    </Sequence>
    <Sequence from={280} durationInFrames={56}>
      <Entrada c={F.noiva} num="03" artigo="A" palavra="noiva." duracao={56} />
    </Sequence>
    <Sequence from={336} durationInFrames={84}>
      <Tres duracao={84} />
    </Sequence>
    <Sequence from={420} durationInFrames={120}>
      <Final duracao={120} />
    </Sequence>
  </AbsoluteFill>
);

// Capa: foto real limpa, gancho no céu, logo oficial pequena no canto
export const CapaCortejo: React.FC = () => (
  <AbsoluteFill>
    <Foto c={F.espera} largura={1080} altura={1920} duracao={1} />
    <Img
      src={staticFile("marca/png/script-petroleo.png")}
      style={{ position: "absolute", right: 90, top: 262, width: 190 }}
    />
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 290,
        fontFamily: SERIF,
        fontWeight: 600,
        fontSize: 128,
        lineHeight: 1,
        whiteSpace: "nowrap",
        color: COR.petroleo,
      }}
    >
      O cortejo
      <br />
      <span style={{ fontStyle: "italic" }}>não é uma fila.</span>
    </div>
  </AbsoluteFill>
);
