# Gravação nova da Paty — 3 Reels falados (pedido de 16/12/2026)
- Data: 17/12/2026 | Slug: novo-* | Status: prévia para aprovação (nada publicado/agendado)

## Pedido
Pasta do Drive "Gravacao Paty 2026-12-16 - 3 videos novos para Claude" (1eV_p-P210I0C-sEwdgg236nfR92w5bVq).
Manter filtro, cor, imagem e voz da Paty como estão. Acrescentar: cortes no ritmo da fala (só pausas longas/erros/repetições),
legenda GIGANTE com palavras de destaque, cenas reais ligadas à fala (tela cheia em alguns momentos; quadrinhos acima da cabeça em outros),
emojis com moderação, só material real da Impactar. Capas chamativas. Entregar por vídeo: Instagram (CTA direct), TikTok (CTA comentários), capa, legenda do post.

## Guia conferido
Notion "Guia de Publicações — fonte única", versão de 15/12/2026 (consultado em 16/12). Estilo "falado com camadas" (liberado 11/12), logo só na capa,
final sem logo com cena real + frase e CTA na etiqueta, Cormorant + Montserrat, cores oficiais.

## Brutos (originais/lote-2026-12-16-novo, baixados do Drive, tamanhos conferidos)
| Arquivo | Duração | Formato | Tema |
|---|---|---|---|
| 01-noiva-atrasou-novo.mov | 88,2 s | 1080×1920 30 fps H.264 | A noiva atrasou |
| 02-equipe-funcao-novo.mp4 | 55,1 s | 1080×1920 30 fps HEVC | Funções da equipe |
| 03-video-novo.mp4 | 67,2 s | 1080×1920 30 fps HEVC | Lanche dos fornecedores |
Cópias em public/brutos/novo/paty1–3.mp4 recodificadas para H.264 (CRF 15) sem nenhum ajuste de cor.
O 02 termina cortado ("…no direct que a gente"); a versão Instagram termina em "direct".

## Transcrição (local: whisper.cpp medium, -mc 0, -dtw medium)
Correções: "12h/16h" → "12 horas/16 horas"; "sol" → "som"; "buffet"/"Bifinha" → "bufê"; "make-off" → "making of".

## Edição (src/FaladoNovo.tsx, dados em src/naDataNovo.ts)
- Cortes: silencedetect (−32 dB; −26 dB no 02, mais alto), pausas ≥ 0,3 s removidas com 0,12 s de folga; tomadas sem repetição.
- Legenda: 2 palavras por vez, Montserrat 118 px / destaque em Cormorant itálico 158 px nude/verde-água.
- Emojis estáticos (2 por vídeo): 01 ⏰ atrasou, 😌 tranquila; 02 💐 buquê, 😌 relaxar; 03 🍽️ refeição, ⏰ horário.
- B-roll: Lidiane & Thiago (05 Fotos e vídeos para usar — autorizados) e bastidores 09/08/2025 (IMG_7969…8146).
- Final (só versões Instagram/TikTok): cena real + frase + CTA na etiqueta.
- TikTok termina antes da chamada falada para o direct.

## Pontos para a Paty
- ⚠ Guia proíbe "emojis animados"; usei emojis ESTÁTICOS (pedido dela). Confirmar.
- ⚠ Guia pede legenda palavra-por-palavra "pequena"; pedido atual é "gigante" — segui o pedido mais recente.
- ⚠ Durações 47–83 s × Guia 15–20 s (exceção "Paty & Vivi respondem").
- ⚠ 02 cita "plano Premium: profissional exclusiva para a noiva por cinco horas" — conferir na proposta vigente antes de publicar.
- Sem cena real de equipe comendo/bufê servindo no Drive autorizado: no 03 usei bastidores de equipe em função.

## Log de versões
- v1 (17/12): exports/novo-noiva-atrasou (IG 83 s / TikTok 75 s), novo-equipe (55 / 51 s), novo-lanche (67 / 62 s) + capa.jpg + legenda.txt em cada pasta. Enviado para aprovação; Drive não atualizado (arquivos > 7 MB).
- v2 (17/12, pedido da Paty): lanche — cenas trocadas por equipe junta (IMG_7877 chegada com malas, 8042 duas da equipe lado a lado, 8068, 8078 com madrinhas, 8104 à noite com fotógrafos; quadrinhos 7988, 8148, 8105); emoji 🍽️ → 🍲 (o 🍽️ não renderizava). Equipe — removida a repetição (s8035 aparecia 2x; b8052 aparecia como cena e quadrinho): quadrinho → 8078, cena final de função clara → 8054 (equipe com o véu). Noiva atrasou sem mudança (v1).

## Entrega (17/12/2026) — aprovado pela Paty
- Aprovados: Noiva atrasou v1, Equipe v2, Lanche v2, 3 capas, 3 legendas.
- Drive › 02 Criativos prontos para postar:
  - 2026-12-17_Reel_Noiva-atrasou (1d_AbG2NS3YyCFB7HdQUcbLeoawOsIg45)
  - 2026-12-17_Reel_Equipe-por-funcoes (1i6zaKs7TNLWppNg5rTorhWw1F5R5IIN7)
  - 2026-12-17_Reel_Lanche-dos-fornecedores (1-ZV77bplM1PIA_yZ2-OdLJDdo2GQm_K6)
  - Cada uma com _CAPA.jpg e _LEGENDA (Doc, com tamanho e sha256 dos MP4).
- MP4 com os nomes finais em exports/para-drive-2026-12-17/ (a Paty sobe; o conector não aceita > 7 MB).
- Notion › Calendário Editorial: 3 cartões novos, Etapa Aprovado, sem data (nada agendado).
- Pendente: upload dos 6 MP4 + conferência de bytes/hash; fala Premium/5 horas (Equipe) contra a proposta vigente.
