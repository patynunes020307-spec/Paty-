import { Caption, createTikTokStyleCaptions } from "@remotion/captions";
import { Video } from "@remotion/media";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SANS as sans, SERIF as serif } from "./fontes";
import { COR } from "./marca";

// Método "uma gravação, vários ganchos": cada versão = 1 gancho + o MESMO corpo.
// Os dados vêm de ganchos/<slug>.json (gerado por scripts/achar-ganchos.mjs e
// confirmado pela Paty) e são renderizados por scripts/versoes-gancho.mjs.
// É um modelo único controlado por dados (de propósito): as 5 versões precisam
// ser idênticas fora do gancho, então os trechos não são editados um a um no Studio.
//
// Regras do CLAUDE.md aplicadas: sem tremida, sem pulsar, sem seguir rosto
// (enquadramento fixo), nenhum SFX aqui (sem risco de som empilhado),
// e nada parado > 2 s (legenda troca a cada 2–4 palavras + zoom a cada corte).

export const FPS = 30;

// arquivo/legendas no trecho substituem os padrões (Reel gravado em vários clipes)
type Trecho = {
  inicio: number;
  fim: number;
  texto?: string;
  arquivo?: string;
  legendas?: string;
  titulo?: Frase; // só nos ganchos: bloco de título digitado nos 2 primeiros segundos
  // enquadramento fixo do trecho (nunca segue o rosto): zoom e quanto subir a imagem
  // em px, para o texto do terço de baixo não cobrir o rosto
  zoom?: number;
  subir?: number;
  palavra?: Palavra;
};

// Palavra gigante ATRÁS da pessoa (Guia 2B: "palavra gigante" / texto animado,
// um efeito principal por Reel). de/ate em segundos DO ARQUIVO do trecho, para a
// mesma palavra atravessar um corte seco dentro do mesmo clipe. O recorte da pessoa
// vem de scripts/recortar-pessoa.py (rotoscopia local): <recorte>/<n>.jpg = quadro
// inteiro e <n>.webp = só a pessoa, n = quadro do arquivo a 30 fps.
type Palavra = {
  texto: string;
  de: number;
  ate: number;
  recorte: string; // pasta em public/
  topo: number; // px do topo da tela até o topo da palavra
  tamanho: number; // px
  cor?: string; // padrão: petróleo (contrasta com céu/parede clara atrás da pessoa)
};

// Bloco de texto do Guia (seção 11): fio nude + etiqueta Montserrat maiúscula,
// frase em Cormorant com a 2ª linha em itálico nude. Máximo 2 linhas.
export type Frase = { etiqueta: string; linha: string; italico: string };

export type VersaoGanchoProps = {
  arquivo: string; // em public/
  legendas: string; // em public/ (Caption[] em ms, tempo do arquivo original)
  enquadramento: string; // object-position fixo, ex.: "50% 35%"
  palavrasChave: string[]; // destacadas em Cormorant itálico nude
  ganchos: Trecho[];
  corpo: Trecho[];
  versao: number; // 1 = primeiro gancho
  final?: Frase & { segundos: number }; // frase final + CTA sobre a última cena
  captions?: Record<string, Caption[]>; // por arquivo de legendas; preenchido pelo calculateMetadata
};

const quadros = (t: Trecho) => Math.round((t.fim - t.inicio) * FPS);

export const trechosDaVersao = (p: VersaoGanchoProps) => [
  p.ganchos[p.versao - 1],
  ...p.corpo,
];

export const calcularVersao: CalculateMetadataFunction<
  VersaoGanchoProps
> = async ({ props }) => {
  const trechos = trechosDaVersao(props).filter(Boolean);
  const arquivos = [
    ...new Set(trechos.map((t) => t.legendas ?? props.legendas)),
  ].filter(Boolean);
  const captions: Record<string, Caption[]> = Object.fromEntries(
    await Promise.all(
      arquivos.map(async (a) => [
        a,
        await fetch(staticFile(a)).then((r) => r.json()),
      ]),
    ),
  );
  return {
    durationInFrames: Math.max(
      1,
      trechos.reduce((t, c) => t + quadros(c), 0),
    ),
    props: { ...props, captions },
  };
};

const normalizar = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "");

// Legenda da fala (Guia, "Paty & Vivi respondem" + estilo falado de 11/12/2026):
// Montserrat pequena, alinhada à esquerda, uma frase curta por vez, cada palavra
// entrando com fade da esquerda para a direita junto com a voz;
// palavra-chave em Cormorant itálico nude. Sem caixa atrás.
const Legenda: React.FC<{
  captions: Caption[];
  trecho: Trecho;
  palavrasChave: string[];
  ocultarApos?: number; // quadro a partir do qual some (frase final na tela)
  ocultarEntre?: [number, number]; // quadros em que some (palavra gigante na tela)
}> = ({ captions, trecho, palavrasChave, ocultarApos, ocultarEntre }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chaves = new Set(palavrasChave.map(normalizar));

  // Palavras deste trecho, com o tempo relativo ao início do trecho
  const locais = captions
    .filter(
      (c) =>
        c.startMs >= trecho.inicio * 1000 - 50 &&
        c.startMs < trecho.fim * 1000 + 50,
    )
    .map((c) => ({
      ...c,
      startMs: c.startMs - trecho.inicio * 1000,
      endMs: c.endMs - trecho.inicio * 1000,
      timestampMs:
        c.timestampMs === null ? null : c.timestampMs - trecho.inicio * 1000,
    }));

  const { pages } = createTikTokStyleCaptions({
    captions: locais,
    combineTokensWithinMilliseconds: 1100,
  });
  const agoraMs = (frame / fps) * 1000;
  const pagina = pages.find(
    (p, i) =>
      agoraMs >= p.startMs &&
      agoraMs < (pages[i + 1]?.startMs ?? p.startMs + p.durationMs + 400),
  );
  if (
    !pagina ||
    (ocultarApos !== undefined && frame >= ocultarApos) ||
    (ocultarEntre && frame >= ocultarEntre[0] && frame < ocultarEntre[1])
  )
    return <div style={{ height: 62 }} />;

  return (
    <div style={{ minHeight: 62, lineHeight: 1.2 }}>
      {pagina.tokens.map((t, i) => {
        const chave = chaves.has(normalizar(t.text));
        const v = interpolate(agoraMs - t.fromMs, [0, 160], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        return (
          <span
            key={i}
            style={{
              whiteSpace: "pre",
              display: "inline-block",
              opacity: v,
              translate: `${interpolate(v, [0, 1], [-10, 0])}px 0px`,
              fontFamily: chave ? serif : sans,
              fontStyle: chave ? "italic" : "normal",
              fontWeight: 600,
              fontSize: chave ? 62 : 44,
              color: chave ? COR.nude : COR.fundoClaro,
            }}
          >
            {t.text}
          </span>
        );
      })}
    </div>
  );
};

const suave = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
  easing: Easing.bezier(0.16, 1, 0.3, 1),
} as const;

// Bloco de título. "digitar": gancho letra por letra (~25 letras/s) com cursor
// fino parado (sem piscar). "entrar": fade + subida curta de 24 px em 0,45 s.
// Fio nude se desenha da esquerda para a direita em 0,5 s. Saída em fade de 0,3 s.
const BlocoTitulo: React.FC<{
  frase: Frase;
  modo: "digitar" | "entrar";
  duracao: number; // quadros visíveis
}> = ({ frase, modo, duracao }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = frame / fps;
  const saida = interpolate(
    frame,
    [duracao - 0.3 * fps, duracao],
    [1, 0],
    suave,
  );
  const entrada =
    modo === "entrar" ? interpolate(frame, [0, 0.45 * fps], [0, 1], suave) : 1;
  const fio = interpolate(frame, [0, 0.5 * fps], [0, 64], suave);

  const letras = modo === "digitar" ? Math.floor(seg * 25) : Infinity;
  const l1 = frase.linha.slice(0, letras);
  const l2 = frase.italico.slice(0, Math.max(0, letras - frase.linha.length));
  const digitando = letras < frase.linha.length + frase.italico.length;
  const cursor = (
    <span
      style={{
        display: "inline-block",
        width: 3,
        height: "0.85em",
        marginLeft: 4,
        verticalAlign: "-0.08em",
        backgroundColor: COR.nude,
      }}
    />
  );

  return (
    <div
      style={{
        opacity: entrada * saida,
        translate: `0px ${interpolate(entrada, [0, 1], [24, 0])}px`,
        marginBottom: 22,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          marginBottom: 18,
        }}
      >
        <div style={{ width: fio, height: 3, backgroundColor: COR.nude }} />
        <div
          style={{
            color: COR.nude,
            fontFamily: sans,
            fontWeight: 500,
            fontSize: 26,
            letterSpacing: 5,
            textTransform: "uppercase",
          }}
        >
          {frase.etiqueta}
        </div>
      </div>
      <div
        style={{
          color: COR.fundoClaro,
          fontFamily: serif,
          fontWeight: 600,
          fontSize: 74,
          lineHeight: 1.05,
        }}
      >
        {l1}
        {digitando && l2 === "" ? cursor : null}
        <br />
        <span style={{ fontStyle: "italic", color: COR.nude }}>
          {l2}
          {digitando && l2 !== "" ? cursor : null}
        </span>
      </div>
    </div>
  );
};

// Camadas: quadro inteiro (fundo) → palavra → pessoa recortada (frente).
// Fundo e frente saem do MESMO quadro decodificado, então o recorte nunca "escorrega".
// Entrada: fade + subida de 24 px em 0,45 s; saída: fade de 0,3 s (Guia 2B).
const PalavraAtras: React.FC<{
  palavra: Palavra;
  trecho: Trecho;
  estiloImagem: React.CSSProperties;
}> = ({ palavra, trecho, estiloImagem }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = trecho.inicio + frame / fps; // tempo no arquivo
  if (seg < palavra.de || seg >= palavra.ate) return null;
  const n = Math.round(seg * fps);
  const desde = seg - palavra.de;
  const ate = palavra.ate - seg;
  const imagem: React.CSSProperties = {
    position: "absolute",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    ...estiloImagem,
  };
  return (
    <AbsoluteFill>
      <Img src={staticFile(`${palavra.recorte}/${n}.jpg`)} style={imagem} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: palavra.topo,
          textAlign: "center",
          fontFamily: serif,
          fontWeight: 700,
          fontSize: palavra.tamanho,
          lineHeight: 1,
          letterSpacing: -2,
          color: palavra.cor ?? COR.petroleo,
          whiteSpace: "nowrap",
          opacity: Math.min(
            interpolate(desde, [0, 0.45], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            interpolate(ate, [0, 0.3], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          ),
          translate: interpolate(desde, [0, 0.45], ["0px 24px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        {palavra.texto}
      </div>
      <Img src={staticFile(`${palavra.recorte}/${n}.webp`)} style={imagem} />
    </AbsoluteFill>
  );
};

export const VersaoGancho: React.FC<VersaoGanchoProps> = (props) => {
  const { fps } = useVideoConfig();
  const trechos = trechosDaVersao(props).filter(Boolean);
  const inicios = trechos.map((_, i) =>
    trechos.slice(0, i).reduce((t, c) => t + quadros(c), 0),
  );
  const total = trechos.reduce((t, c) => t + quadros(c), 0);

  if (
    trechos.length === 0 ||
    !trechos.every((t) => t.arquivo ?? props.arquivo)
  ) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: COR.petroleoEscuro,
          color: COR.nude,
          fontFamily: sans,
          fontSize: 44,
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          padding: 120,
        }}
      >
        Sem gravação configurada. Rode scripts/achar-ganchos.mjs e
        scripts/versoes-gancho.mjs.
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: COR.petroleoEscuro }}>
      {trechos.map((t, i) => {
        const dur = quadros(t);
        // fade de 2 quadros no som em cada corte: evita estalo sem "engolir" palavra
        const volume = (f: number) =>
          interpolate(f, [0, 2, dur - 2, dur], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
        return (
          <Sequence
            key={i}
            name={i === 0 ? `Gancho ${props.versao}` : `Corpo ${i}`}
            from={inicios[i]}
            durationInFrames={dur}
            premountFor={fps}
          >
            <Video
              src={staticFile(t.arquivo ?? props.arquivo)}
              trimBefore={Math.round(t.inicio * fps)}
              volume={volume}
              objectFit="cover"
              style={{
                width: "100%",
                height: "100%",
                objectPosition: props.enquadramento,
                // zoom leve alternado a cada corte (disfarça o pulo do corte seco);
                // valor fixo dentro do trecho: não pulsa nem segue rosto
                scale: t.zoom ?? (i % 2 === 0 ? 1 : 1.08),
                translate: `0px ${-(t.subir ?? 0)}px`,
              }}
            />
            {t.palavra ? (
              <PalavraAtras
                palavra={t.palavra}
                trecho={t}
                estiloImagem={{
                  objectPosition: props.enquadramento,
                  scale: t.zoom ?? (i % 2 === 0 ? 1 : 1.08),
                  translate: `0px ${-(t.subir ?? 0)}px`,
                }}
              />
            ) : null}
            {/* Degradê petróleo em faixa pequena e discreta na base (Guia 15/12/2026:
                gradiente pesado proibido; no Reel falado, mais leve e rosto limpo) */}
            <AbsoluteFill
              style={{
                background: `linear-gradient(to top, ${COR.petroleoEscuro}d9 0%, ${COR.petroleoEscuro}a6 18%, ${COR.petroleoEscuro}59 28%, ${COR.petroleoEscuro}00 38%)`,
              }}
            />
            {/* Terço de baixo, margem 96 px, acima da faixa de botões do Instagram */}
            <div
              style={{
                position: "absolute",
                left: 96,
                right: 96,
                bottom: 330,
                // sombra suave só para leitura sobre roupa clara (nunca sombra pesada)
                textShadow: `0 2px 14px ${COR.petroleoEscuro}b3`,
              }}
            >
              {i === trechos.length - 1 && props.final ? (
                <Sequence
                  from={dur - Math.round(props.final.segundos * fps)}
                  layout="none"
                >
                  <BlocoTitulo
                    frase={props.final}
                    modo="entrar"
                    duracao={Math.round(props.final.segundos * fps) + 30}
                  />
                </Sequence>
              ) : null}
              <Legenda
                captions={props.captions?.[t.legendas ?? props.legendas] ?? []}
                trecho={t}
                palavrasChave={props.palavrasChave}
                ocultarApos={
                  i === trechos.length - 1 && props.final
                    ? dur - Math.round(props.final.segundos * fps)
                    : undefined
                }
                ocultarEntre={
                  t.palavra
                    ? [
                        Math.round((t.palavra.de - t.inicio) * fps),
                        Math.round((t.palavra.ate - t.inicio) * fps),
                      ]
                    : undefined
                }
              />
            </div>
          </Sequence>
        );
      })}
      {/* Título do gancho: atravessa os cortes do início (até 5,5 s), logo acima
          da linha da legenda (bottom 330 + altura reservada da legenda 62) */}
      {trechos[0].titulo ? (
        <Sequence
          name="Título do gancho"
          durationInFrames={Math.min(total, Math.round(5.5 * fps))}
          premountFor={fps}
        >
          <div
            style={{
              position: "absolute",
              left: 96,
              right: 96,
              bottom: 330 + 62,
              textShadow: `0 2px 14px ${COR.petroleoEscuro}b3`,
            }}
          >
            <BlocoTitulo
              frase={trechos[0].titulo}
              modo="digitar"
              duracao={Math.min(total, Math.round(5.5 * fps))}
            />
          </div>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

export const VERSAO_GANCHO_PADRAO: VersaoGanchoProps = {
  arquivo: "",
  legendas: "",
  enquadramento: "50% 35%",
  palavrasChave: [],
  ganchos: [],
  corpo: [],
  versao: 1,
};
