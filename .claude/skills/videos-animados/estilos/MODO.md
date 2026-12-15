# Modo ESTILOS DE CINEMA (66 estilos, 15 recomendados)

Reel vertical 1080x1920 feito inteiro em código, num dos 66 estilos da biblioteca **Lemo-Opuscar** (LemoLab, MIT).
Narração com a voz do aluno na Inworld (grátis pra começar; código com dois tracinhos baixos é reconhecido sozinho) ou no ElevenLabs. Sem IA de vídeo, renderizado no computador dele, de graça.

Você conduz uma pessoa LEIGA: português simples, um passo por vez, você faz tudo e ela só escolhe o estilo, aprova o roteiro e assiste.

`SKILL` = pasta desta skill · `PY` = Python da skill (`~/.reel-mascote/venv/bin/python`; Windows `%USERPROFILE%\.reel-mascote\venv\Scripts\python.exe`).

## Passo 1. Biblioteca (só na 1ª vez, ~5 min)
- Mac: `sh SKILL/estilos/setup.sh` → baixa a biblioteca em `~/lemo-opuscar` (só os guias, ferramentas e estilos; ~15 MB) e imprime `LIB=<pasta>` na última linha. Guarde o `LIB`.
- Windows: precisa do Git. Sem `git --version`: `winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements`, peça pra fechar e abrir o app de novo. Rode com `"C:\Program Files\Git\bin\bash.exe" SKILL/estilos/setup.sh`.
- Logo em seguida, em segundo plano: `sh SKILL/estilos/setup.sh deps` (pacotes do render, alguns minutos). **Não instale o `voice`** da Lemo: a voz é a do aluno (Passo 4). Node e FFmpeg o `preparar.py` da skill já instalou.

## Passo 2. Estilo e assunto
- Pergunte o assunto (ou use o reel de referência pela Apify, SKILL.md §4) e sugira 2 ou 3 dos 15 RECOMENDADOS abaixo que combinam com o assunto. Se ela quiser ver mais opções, mostre a lista completa (logo depois dos 15) e o link da galeria com todos rodando: https://lemomo-ai.github.io/lemo-opuscar/
- Os 15 RECOMENDADOS pra reel (nome em português e, entre parênteses, o nome que você procura em `$LIB/styles/README.md`):
  1. **Quadro branco** (Whiteboard Explainer): canetas desenhando um diagrama. Bom pra explicar sistema e passo a passo.
  2. **Giz no quadro-negro** (Chalkboard): aula, dica, "o erro que todo mundo comete".
  3. **Aquarela** (Watercolor Brush): história, emoção, bastidor. Demora mais pra renderizar.
  4. **Pixel de videogame** (16-bit Pixel RPG): missão, desafio, rotina, fases.
  5. **Anime anos 80** (80s Cel Anime): gancho forte, virada, motivação.
  6. **Cartoon anos 30** (1930s Rubber Hose Cartoon): humor, antes e depois.
  7. **Keynote escuro** (Dark Tech Keynote): números, comparação, resultado, tecnologia.
  8. **Infográfico isométrico** (Isometric Infographic): processo, funil, como funciona por dentro.
  9. **Planta técnica** (Blueprint): construir algo, método, estrutura.
  10. **Papel recortado** (Red Paper-cut ou Paper Pop-up Book): conto, lista de passos, algo leve.
  11. **Dados animados** (Data Storytelling): gráficos que crescem, antes e depois em números.
  12. **Holograma futurista** (Sci-fi Hologram HUD): IA, tecnologia, futuro.
  13. **Terminal retrô** (ASCII / CRT Terminal): código, automação, "o comando secreto".
  14. **Mapa de metrô** (Transit Map): jornada, etapas, do zero ao resultado.
  15. **Livro de giz de cera** (Crayon Picture Book): história simples, infância, algo afetivo.
- **Todos os outros** (funcionam, mas não foram testados na vertical; avise que o primeiro vídeo nesse estilo pode precisar de um ajuste):
  - Pintura e desenho: tinta a óleo (Impasto Oil Painting), traço único (One-line Drawing), caneta e aquarela (Urban Sketch), nanquim chinês (Chinese Ink Wash)
  - Cartoon e games: cartoon anos 50 (Mid-century Cartoon), sitcom de ficção (Sci-Fi Sitcom Toon), HD-2D, minigames (Microgame Frenzy), programa de auditório (Game Show Flat)
  - Explicar: tela ao vivo (Living Screencast), livro isométrico (Isometric Picture Book), placa de circuito (Circuit Board), pictogramas (Pictogram Motion)
  - Gráfico e impressão: motion suíço (Swiss Motion Graphics), abertura de filme de espião (60s Spy Title Sequence), art déco (Art Deco), vitral (Stained Glass), risografia (Risograph Print), dossiê retrô (Halftone Dossier), xilogravura (Woodcut Print), gravura (Copperplate Engraving), cartaz de viagem (Silkscreen Travel Poster), plano-sequência impresso (Printed Long Take)
  - Oriente: teatro de sombras (Shadow Puppetry), ukiyo-e (Ukiyo-e), luminária de papel (Paper-cut Lightbox)
  - Materiais e 3D (demoram mais e gastam mais do plano): blocos de montar (Brick Toy), livro pop-up (Paper Pop-up Book), miniatura tilt-shift (Tilt-Shift Miniature), ilha low-poly (Low-poly Isometric Island), produto de vidro (Glass Product Render), maquete Memphis (Memphis Diorama), voo pela área de trabalho (Desktop Flythrough)
  - Cinema: filme mudo anos 20 (1920s Silent Film), found footage (Liminal Found Footage)
  - Precisam de material real (fotos de satélite, documentos, dados, vídeo do jogo): Satellite Briefing, Engineering Briefing Board, LiDAR Survey, Projection on White Model, Data Physicalization, Exploded Teardown, Microscope Story, Archive Light Table, Caption News, 1920s Newsreel, Live Countdown Split-screen, Time-lapse Symphony, Visual Investigation, Constructivist Montage, Sports Telestrator, Broadcast News Package. Peça o material antes de começar.
- Mais rápidos pra começar: quadro branco, giz, pixel e keynote (já testados, 1 a 2 min de render).

## Passo 3. Roteiro (o aluno aprova)
Regras da SKILL.md (1ª frase direto no assunto, 20 a 45 s, "você", número só se for verdade, fecha com "Comenta PALAVRA que eu te mando..."). Uma frase = um plano.
Mostre o roteiro e só siga com o OK dela. Depois disso **não pare mais pra perguntar**: siga a Lemo até o vídeo pronto.

## Passo 4. Produção (siga a biblioteca, com estas trocas)
Leia `$LIB/AGENTS.md` e faça o que ele manda, com o `$LIB/plugin/skills/lemo-opuscar/SKILL.md` ("What changes in skill mode"). Pasta do projeto: `~/Documents/Mascote/estilos/NN-tema/`.

**Versão curta pra reel** (o DIRECTOR é pra filme longo): TREATMENT.md curto (3 estruturas em 1 linha cada, a escolhida, plano de câmera, uma linha por fala); 1 folha de quadros de teste; sem cue map musical, sem cuecheck; readcheck opcional.

**Código do estilo:** depois do TREATMENT.md, `sh SKILL/estilos/setup.sh demo <pasta-do-estilo>` e copie pro projeto o que o STYLE.md §Engine manda (em geral `demo/engine/` ou `demo/js/`, `demo/fonts/`, as ferramentas de `demo/tools/`). Não renderize o demo.
- **O motor costuma ter 1920x1080 fixo no código** (tamanho do canvas, centro da câmera 960/540, fundo pintado com fillRect). Passar `--size` não basta: na cópia do projeto troque por 1080x1920 e centro 540/960, monte a página pelo `innerWidth` × `innerHeight` e faça o quadro/cenário cobrir a tela inteira em todos os zooms.
- Arquivos copiados do demo (mix.py, tools/*.mjs) apontam pra biblioteca com `../../..`: troque por `$LIB`.

**Dois Pythons:** `PY` = voz e transcrição desta skill. `$LIB/.venv/bin/python` = ferramentas da Lemo (mix.py, sheet.py, srt.py).

| A Lemo diz | Aqui é |
|---|---|
| 1920x1080 | **sempre `--size 1080x1920`** em toda ferramenta de render (still, video, events, readcheck) |
| filme de 1-6 min | reel de **20 a 45 s** |
| `core/tts/tts.py` + `asr_check.py` (Kokoro, inglês/chinês) | **`PY SKILL/estilos/voz_eleven.py <projeto>/lines.json <projeto>/voices`** com a voz do aluno: mesmos arquivos (`<id>.wav`, `dur.json`, `words.json`) e mais `legenda.json` (palavras já com a grafia da tela). Em cada fala: `"text"` = o que a voz diz (grafia fonética: "Clód", "Chat gepetê"; nunca sigla letra por letra), `"legenda"` (opcional) = como aparece na tela ("Claude", "ChatGPT"). Palavra curta em inglês como SKILL pode ir normal. Velocidade padrão 1.05 (`--velocidade` de 0,7 a 1,2) |
| conferir a voz com Whisper | `PY SKILL/scripts/transcrever.py "<caminho ABSOLUTO>/voices/l01.wav" --local` (caminho relativo dá erro) |
| perguntar língua, voz, storyboard | já decidido: português, voz do aluno, sem storyboard (o roteiro foi aprovado) |
| trilha musical | **sem trilha**: o aluno coloca a música em alta no app. No mix, só voz, efeitos e ambiente do próprio estilo (`core/audio`), bem baixos |
| zonas da tela | desenho e textos do estilo entre y 250 e 1200; legenda centrada em y ~1350; abaixo de 1450 só fundo (interface do Reels) |
| legendas | queimadas, grupos de até ~22 caracteres, a palavra falada destacada na cor de destaque do estilo, letra ≥ 56 px. Use `voices/legenda.json` (não o `words.json`, que tem a grafia fonética) |
| final | último plano com "Comenta PALAVRA" grande, parado por 2 s |
| render | `node core/render/video.mjs <projeto> --size 1080x1920 --fps <do STYLE.md> --workers 2` (Mac de 8 GB: 2 workers). `mux.sh ... <fps> <grão do STYLE.md>` |
| créditos | gere `CREDITS` no projeto (DIRECTOR §11): estilo Lemo-Opuscar (LemoLab, MIT) e a voz do aluno |

**Armadilhas já vistas (leia antes de começar):**
- **Vertical por estilo:** pixel e keynote têm `W, H` exportados no motor, é só trocar (pixel 180x320, keynote 1080x1920). O giz já ocupa a tela, mas a escala da câmera `KS = W/1920` tem que virar `W/1080`, e tire do app.js a grade chinesa, a faixa molhada, o brilho da ponta do giz e a legenda chinesa. Import `../../../core/lib.js` vira `/core/lib.js`.
- **Fontes sem acento:** a fonte do giz e a do pixel só têm letras sem acento. No quadro escreva sem acento ou desenhe o acento à mão. A legenda usa outra fonte e pode ter acento.
- **Palavra do CTA:** no `"text"` escreva em minúsculas e com acento ("missão"); MAIÚSCULA sem acento é lida errado ("MISSAO" saiu "missal"). Maiúsculas só no `"legenda"`. Confira a fala do CTA com o transcrever sempre.
- **Duração:** com velocidade 1.05, 5 falas curtas dão só 10 a 13 s. Pra 20 s ou mais, escreva 6 ou 7 falas (~45 a 55 palavras).
- **Legenda do estilo:** a regra de y ~1350 vence a caixa de diálogo/toast do estilo. No pixel (tela de 180 px) a legenda vai dentro do quadro em escala 2, grupos de até 15 caracteres.
- **Disco:** no Mac de 8 GB o swap do Chromium cresce durante o render (1 GB livre virou 200 MB). Com menos de 3 GB livres use `--workers 1` e avise a pessoa pra liberar espaço. Pastas em Documentos podem aparecer com 0 B no `du` por causa do iCloud: confie no `df -h ~`.
- **Grão:** use o que o STYLE.md do estilo manda (giz 1; quadro branco, pixel e keynote 0).

- Tempo: 2D leve renderiza em 1-2 min (o quadro branco de 24 s levou 40 s); pintura e 3D bem mais. Rode no primeiro plano.
- Disco: apague os quadros soltos e o vídeo intermediário no fim (o projeto fica com ~15-30 MB).
- Saída: copie o MP4 final para `~/Documents/Mascote/prontos/NN-tema-estilo.mp4` e abra pro aluno (Mac `open`, Windows `start`). Entregue também a legenda do post começando com "Comente PALAVRA para receber...".

## Créditos
Estilos e motor de render: Lemo-Opuscar, LemoLab (github.com/lemomo-ai/lemo-opuscar), licença MIT em `SKILL/LICENCAS/lemo-opuscar.txt`. Narração adaptada para ElevenLabs.
