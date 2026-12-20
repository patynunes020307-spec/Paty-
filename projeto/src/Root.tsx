import { Composition } from "remotion";
import { StoriesLGCompleto, TELAS, TelaLG } from "./StoriesLG";
import { CAPAS, CapaLG, PECAS, ReelLG } from "./ReelsLG";
import { CapaVivi, ReelVivi, VIVI_DUR } from "./ReelVivi";
import { CapaEncerramento, ENC_DUR, Encerramento } from "./Encerramento";
import { CapaLinhaDoTempo, CapaLinhaDoTempo2, CapaLinhaDoTempo3, LDT_DUR, LinhaDoTempo } from "./LinhaDoTempo";
import { MyComposition } from "./Composition";
import { CapaPlanoBChuva, CAPA_PLANO_B_DUR } from "./PlanoBChuva";
import { TesteEdita } from "./TesteEdita";
import { BastidoresSemana, BASTIDORES_DURACAO } from "./BastidoresSemana";
import { CORTES, CorteFilme, duracaoCorte, FPS } from "./CorteFilme";
import { DIARIO, Diario, duracaoDiario } from "./Diario";
import { CapaFalado, duracaoFalado, Falado } from "./Falado";
import { CapaFaladoN, duracaoFaladoN, FaladoN } from "./Falado2";
import { CapaFaladoNovo, duracaoFaladoNovo, FaladoNovo } from "./FaladoNovo";
import {
  ANTES_CONVIDADOS,
  ASSESSORA,
  duracaoMotion,
  MONTAGEM,
  MotionReel,
  PADRINHOS,
  LAPELA,
  CONJUNTO,
  QUINZE_FESTA,
  ALIANCA,
  ULTIMA_VOLTA,
  ROTEIRO,
  CAUDA,
  GOLA,
  GOLA_B,
  CAUDA_B,
} from "./MotionReel";
import {
  Capa,
  CAPA_ALIANCA,
  CAPA_ANTES_CONVIDADOS,
  CAPA_ASSESSORA,
  CAPA_CAUDA,
  CAPA_DIARIO,
  CAPA_LAPELA,
  CAPA_GOLA,
  CAPA_15_FESTA,
  CAPA_CONJUNTO,
  CAPA_PADRINHOS,
  CAPA_ROTEIRO,
  CAPA_ULTIMA_VOLTA,
  CAPA_DAMARYS,
  CAPA_MONTAGEM,
  CAPA_ENSAIO,
  STORIES,
  Story,
} from "./EnsaioExtras";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Composition
        id="TesteEdita"
        component={TesteEdita}
        durationInFrames={5 * 30}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BastidoresSemana"
        component={BastidoresSemana}
        durationInFrames={BASTIDORES_DURACAO}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CasamentoTC1MakingOf"
        component={CorteFilme}
        defaultProps={CORTES.CasamentoTC1MakingOf}
        durationInFrames={duracaoCorte(CORTES.CasamentoTC1MakingOf)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CasamentoTC2Entrada"
        component={CorteFilme}
        defaultProps={CORTES.CasamentoTC2Entrada}
        durationInFrames={duracaoCorte(CORTES.CasamentoTC2Entrada)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CasamentoTC3Aliancas"
        component={CorteFilme}
        defaultProps={CORTES.CasamentoTC3Aliancas}
        durationInFrames={duracaoCorte(CORTES.CasamentoTC3Aliancas)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CasamentoTC4Brinde"
        component={CorteFilme}
        defaultProps={CORTES.CasamentoTC4Brinde}
        durationInFrames={duracaoCorte(CORTES.CasamentoTC4Brinde)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Ensaio1AntesDoGrandeDia"
        component={CorteFilme}
        defaultProps={CORTES.Ensaio1AntesDoGrandeDia}
        durationInFrames={duracaoCorte(CORTES.Ensaio1AntesDoGrandeDia)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryEnsaio1"
        component={Story}
        defaultProps={STORIES.StoryEnsaio1}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryEnsaio2"
        component={Story}
        defaultProps={STORIES.StoryEnsaio2}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryEnsaio3"
        component={Story}
        defaultProps={STORIES.StoryEnsaio3}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryEnsaio4"
        component={Story}
        defaultProps={STORIES.StoryEnsaio4}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaEnsaio"
        component={Capa}
        defaultProps={CAPA_ENSAIO}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CasamentoDamarys"
        component={CorteFilme}
        defaultProps={CORTES.CasamentoDamarys}
        durationInFrames={duracaoCorte(CORTES.CasamentoDamarys)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryDamarys1"
        component={Story}
        defaultProps={STORIES.StoryDamarys1}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryDamarys2"
        component={Story}
        defaultProps={STORIES.StoryDamarys2}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryDamarys3"
        component={Story}
        defaultProps={STORIES.StoryDamarys3}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaDamarys"
        component={Capa}
        defaultProps={CAPA_DAMARYS}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelAssessora"
        component={MotionReel}
        defaultProps={ASSESSORA}
        durationInFrames={duracaoMotion(ASSESSORA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelMontagem"
        component={MotionReel}
        defaultProps={MONTAGEM}
        durationInFrames={duracaoMotion(MONTAGEM)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaAssessora"
        component={Capa}
        defaultProps={CAPA_ASSESSORA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaMontagem"
        component={Capa}
        defaultProps={CAPA_MONTAGEM}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelAntesConvidados"
        component={MotionReel}
        defaultProps={ANTES_CONVIDADOS}
        durationInFrames={duracaoMotion(ANTES_CONVIDADOS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaAntesConvidados"
        component={Capa}
        defaultProps={CAPA_ANTES_CONVIDADOS}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelDiario"
        component={Diario}
        defaultProps={DIARIO}
        durationInFrames={duracaoDiario(DIARIO)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelPadrinhos"
        component={MotionReel}
        defaultProps={PADRINHOS}
        durationInFrames={duracaoMotion(PADRINHOS)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelCauda"
        component={MotionReel}
        defaultProps={CAUDA}
        durationInFrames={duracaoMotion(CAUDA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaPadrinhos"
        component={Capa}
        defaultProps={CAPA_PADRINHOS}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaCauda"
        component={Capa}
        defaultProps={CAPA_CAUDA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaDiario"
        component={Capa}
        defaultProps={CAPA_DIARIO}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelRoteiro"
        component={MotionReel}
        defaultProps={ROTEIRO}
        durationInFrames={duracaoMotion(ROTEIRO)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryFotos1"
        component={Story}
        defaultProps={STORIES.StoryFotos1}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryFotos2"
        component={Story}
        defaultProps={STORIES.StoryFotos2}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryFotos3"
        component={Story}
        defaultProps={STORIES.StoryFotos3}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="StoryPirulito"
        component={Story}
        defaultProps={STORIES.StoryPirulito}
        durationInFrames={5 * FPS}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaRoteiro"
        component={Capa}
        defaultProps={CAPA_ROTEIRO}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelAlianca"
        component={MotionReel}
        defaultProps={ALIANCA}
        durationInFrames={duracaoMotion(ALIANCA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelUltimaVolta"
        component={MotionReel}
        defaultProps={ULTIMA_VOLTA}
        durationInFrames={duracaoMotion(ULTIMA_VOLTA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaAlianca"
        component={Capa}
        defaultProps={CAPA_ALIANCA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaUltimaVolta"
        component={Capa}
        defaultProps={CAPA_ULTIMA_VOLTA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Reel15Festa"
        component={MotionReel}
        defaultProps={QUINZE_FESTA}
        durationInFrames={duracaoMotion(QUINZE_FESTA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelConjunto"
        component={MotionReel}
        defaultProps={CONJUNTO}
        durationInFrames={duracaoMotion(CONJUNTO)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelLapela"
        component={MotionReel}
        defaultProps={LAPELA}
        durationInFrames={duracaoMotion(LAPELA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaLapela"
        component={Capa}
        defaultProps={CAPA_LAPELA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelGola"
        component={MotionReel}
        defaultProps={GOLA}
        durationInFrames={duracaoMotion(GOLA)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaGola"
        component={Capa}
        defaultProps={CAPA_GOLA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="Capa15Festa"
        component={Capa}
        defaultProps={CAPA_15_FESTA}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaConjunto"
        component={Capa}
        defaultProps={CAPA_CONJUNTO}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelCaudaB"
        component={MotionReel}
        defaultProps={CAUDA_B}
        durationInFrames={duracaoMotion(CAUDA_B)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="ReelGolaB"
        component={MotionReel}
        defaultProps={GOLA_B}
        durationInFrames={duracaoMotion(GOLA_B)}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoNoivaAtrasou"
        component={Falado}
        defaultProps={{ variante: "base" as const }}
        durationInFrames={duracaoFalado({ variante: "base" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoNoivaAtrasouDirect"
        component={Falado}
        defaultProps={{ variante: "direct" as const }}
        durationInFrames={duracaoFalado({ variante: "direct" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoNoivaAtrasouTikTok"
        component={Falado}
        defaultProps={{ variante: "tiktok" as const }}
        durationInFrames={duracaoFalado({ variante: "tiktok" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaFaladoNoivaAtrasou"
        component={CapaFalado}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoLanche"
        component={FaladoN}
        defaultProps={{ video: "01" as const, variante: "base" as const }}
        durationInFrames={duracaoFaladoN({ video: "01", variante: "base" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoLancheDirect"
        component={FaladoN}
        defaultProps={{ video: "01" as const, variante: "direct" as const }}
        durationInFrames={duracaoFaladoN({ video: "01", variante: "direct" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoLancheTikTok"
        component={FaladoN}
        defaultProps={{ video: "01" as const, variante: "tiktok" as const }}
        durationInFrames={duracaoFaladoN({ video: "01", variante: "tiktok" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoEquipe"
        component={FaladoN}
        defaultProps={{ video: "02" as const, variante: "base" as const }}
        durationInFrames={duracaoFaladoN({ video: "02", variante: "base" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoEquipeDirect"
        component={FaladoN}
        defaultProps={{ video: "02" as const, variante: "direct" as const }}
        durationInFrames={duracaoFaladoN({ video: "02", variante: "direct" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="FaladoEquipeTikTok"
        component={FaladoN}
        defaultProps={{ video: "02" as const, variante: "tiktok" as const }}
        durationInFrames={duracaoFaladoN({ video: "02", variante: "tiktok" })}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaFaladoLanche"
        component={CapaFaladoN}
        defaultProps={{
          video: "01" as const,
          inicio: 48,
          topo: true,
          l1: "OBRIGAÇÃO OU",
          l2: "RESPONSABILIDADE?",
          tam: 150,
          tam2: 102,
        }}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaFaladoEquipe"
        component={CapaFaladoN}
        defaultProps={{
          video: "02" as const,
          inicio: 8,
          l1: "NÃO É UMA",
          l2: "PESSOA SÓ",
          tam: 170,
        }}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      {/* Gravação nova de 16/12/2026 (filtro da Paty mantido) */}
      {(
        [
          ["N1", "NovoNoivaAtrasou"],
          ["N2", "NovoEquipe"],
          ["N3", "NovoLanche"],
        ] as const
      ).flatMap(([video, nome]) =>
        (
          [
            ["base", ""],
            ["direct", "Instagram"],
            ["tiktok", "TikTok"],
          ] as const
        ).map(([variante, suf]) => (
          <Composition
            key={nome + suf}
            id={nome + suf}
            component={FaladoNovo}
            defaultProps={{ video, variante }}
            durationInFrames={duracaoFaladoNovo({ video, variante })}
            fps={FPS}
            width={1080}
            height={1920}
          />
        )),
      )}
      <Composition
        id="CapaNovoNoivaAtrasou"
        component={CapaFaladoNovo}
        defaultProps={{
          video: "N1" as const,
          inicio: 2.5,
          l1: "A NOIVA",
          l2: "ATRASOU 1H20",
          tam: 176,
          tam2: 132,
        }}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaNovoEquipe"
        component={CapaFaladoNovo}
        defaultProps={{
          img: "brutos/novo/s8052.jpg",
          l1: "NÃO É UMA",
          l2: "PESSOA SÓ",
          tam: 176,
        }}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="CapaNovoLanche"
        component={CapaFaladoNovo}
        defaultProps={{
          video: "N3" as const,
          inicio: 2.5,
          topo: true,
          l1: "OBRIGAÇÃO OU",
          l2: "RESPONSABILIDADE?",
          tam: 124,
          tam2: 96,
        }}
        durationInFrames={1}
        fps={FPS}
        width={1080}
        height={1920}
      />
          {TELAS.map((t, i) => (
        <Composition
          key={t.nome}
          id={"LG" + t.nome.replace(/[^a-zA-Z0-9]/g, "")}
          component={TelaLG}
          defaultProps={{ i, comMusica: true }}
          durationInFrames={180}
          fps={30}
          width={1080}
          height={1920}
        />
      ))}
      <Composition
        id="LGStoriesCompleto"
        component={StoriesLGCompleto}
        durationInFrames={1080}
        fps={30}
        width={1080}
        height={1920}
      />
      {Object.keys(PECAS).flatMap((peca) =>
        (peca.startsWith("chuvaS") ? (["stories"] as const) : (["ig", "tiktok"] as const)).map((versao) => (
          <Composition
            key={peca + versao}
            id={`LGN-${peca}-${versao}`}
            component={ReelLG}
            defaultProps={{ peca, versao }}
            durationInFrames={Math.round(PECAS[peca].dur * 30)}
            fps={30}
            width={1080}
            height={1920}
          />
        )),
      )}
      {(["ig", "tiktok"] as const).map((versao) => (
        <Composition key={"vivi" + versao} id={`LGN-vivi-${versao}`} component={ReelVivi} defaultProps={{ versao }} durationInFrames={Math.round(VIVI_DUR * 30)} fps={30} width={1080} height={1920} />
      ))}
      <Composition id="Encerramento2026" component={Encerramento} durationInFrames={ENC_DUR * 30} fps={30} width={1080} height={1920} />
      <Composition id="Encerramento2026-capa" component={CapaEncerramento} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="LinhaDoTempoLG" component={LinhaDoTempo} durationInFrames={Math.round(LDT_DUR * 30)} fps={30} width={1080} height={1920} />
      <Composition id="LinhaDoTempoLG-capa" component={CapaLinhaDoTempo} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="PlanoBChuva-capa" component={CapaPlanoBChuva} durationInFrames={CAPA_PLANO_B_DUR} fps={30} width={1080} height={1920} />
      <Composition id="LinhaDoTempoLG-capa2" component={CapaLinhaDoTempo2} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="LinhaDoTempoLG-capa3" component={CapaLinhaDoTempo3} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="LGN-capa-vivi" component={CapaVivi} durationInFrames={1} fps={30} width={1080} height={1920} />
      {Object.keys(CAPAS).map((peca) => (
        <Composition key={"capa" + peca} id={`LGN-capa-${peca}`} component={CapaLG} defaultProps={{ peca }} durationInFrames={1} fps={30} width={1080} height={1920} />
      ))}
</>
  );
};
