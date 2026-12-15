# Modo DESENHADO (guia pro Claude do aluno)

Reel vertical 1080x1920 **desenhado e animado em código** (papel recortado, caderno, rabisco de nanquim e outros), narrado pela voz do aluno no ElevenLabs, com o avatarzinho dele (o personagem de IA do modo avatarzinho) como personagem principal. Sai um MP4 pronto pro Instagram/TikTok.

Você vai conduzir uma pessoa LEIGA. Fale em português simples, um passo por vez, faça você mesmo tudo que der e só peça ao aluno o que é dele: a chave, o gosto (estilo, voz) e as aprovações. Nunca imprima nem repita a chave.

**Duas aprovações obrigatórias antes de gastar render:** (1) o roteiro, (2) o storyboard. Sem as duas, não renderize.

> Baseado na skill open source **animate** (github.com/cth9191/animate), licença MIT, © 2026 cth9191. O código adaptado está em `animate/` com o aviso de licença original em `animate/LICENSE` (cópia em `LICENSE`). O que mudou está no fim deste arquivo.

## Onde fica cada coisa
- `MODO` = esta pasta (onde está este MODO.md). Rode tudo por ela. Não grave nada dentro dela.
- `PY` = o Python do projeto: Mac `~/.reel-mascote/venv/bin/python` · Windows `%USERPROFILE%\.reel-mascote\venv\Scripts\python.exe`.
- Reels em andamento: `~/Documents/Mascote/desenhados/NN-nome/` (cada um é uma "peça" do animate: `piece.json`, `src/`, `voice/`, `renders/`, `review/`).
- Vídeos prontos: **Documentos > Mascote > prontos** (`~/Documents/Mascote/prontos/`).
- `node` não encontrado (Node/FFmpeg portáteis do preparar)? Ponha na frente do PATH antes dos comandos: Mac `export PATH="$HOME/.reel-mascote/ferramentas/bin:$HOME/.reel-mascote/ferramentas/node/bin:$PATH"` · Windows (PowerShell) `$env:Path = "$env:USERPROFILE\.reel-mascote\ferramentas\bin;$env:USERPROFILE\.reel-mascote\ferramentas\node;" + $env:Path`. Os scripts `PY` já fazem isso sozinhos.
- Chave e ferramentas: `~/.reel-mascote/` (`.env` com a chave, `venv`, `desenhado/node_modules` com o Playwright). É a mesma pasta do modo avatarzinho.
- Regras de animação do animate (leia antes de desenhar a 1ª vez): `animate/ANIMATE.md`, `animate/craft.md`, `animate/grammar/FRAME.md` e o `STYLE.md` do estilo escolhido em `animate/styles/<estilo>/`.
- Exemplo completo e testado (15 s, papel recortado): `exemplos/voce-nao-precisa-aparecer/` (abra o `storyboard.png` dele pra entender o resultado).

## Passo 1. Preparar o computador (você faz, só na 1ª vez, ~3 min)
1. Mac: `python3 MODO/scripts/preparar.py` · Windows: `py MODO\scripts\preparar.py`
2. Ele confere/instala sem senha de administrador: Node 18+ e FFmpeg (se faltar, usa o preparar do modo avatarzinho, que baixa cópias portáteis), o Python em `~/.reel-mascote/venv` com `requests`, `pillow` e `numpy`, o Playwright 1.56.1 em `~/.reel-mascote/desenhado` e o Chromium de render (~150 MB), e testa se as fontes de mão têm acento.
3. No fim tem que aparecer 4 linhas `OK`. `FALTA` = leia o erro acima dela (internet, antivírus, disco cheio). Se faltar fonte com acento no Linux, instale a Comic Neue.

## Passo 2. Chave e voz (Inworld grátis ou ElevenLabs)
- Voz da **Inworld** (grátis pra começar): siga o passo 3 do `SKILL/SKILL.md` (conta, `INWORLD_API_KEY`, clone com `PY SKILL/scripts/voz.py clonar <áudio>`). Teste com `PY SKILL/scripts/chaves.py`. O `voice_id` com dois tracinhos baixos (ex.: `upbeat-candle-5740__filipe`) vai no `voice/script.json` (ou vem do mascote.json) e o `voz.py` usa a Inworld sozinho. Pule o resto deste passo. (Voz antiga da Cartesia, com tracinhos, também funciona.)
- Já tem `ELEVENLABS_API_KEY` no `~/.reel-mascote/.env` (do modo avatarzinho)? Teste: `PY MODO/scripts/chave.py` (mostra OK e os créditos). Pule o resto.
- Não tem: elevenlabs.io → conta → plano **Starter** (US$ 6/mês; o grátis não permite uso comercial) → elevenlabs.io/app/settings/api-keys → **Create API Key** com todas as permissões → o aluno cola aqui → `PY MODO/scripts/chave.py salvar <chave>` → diga só "chave salva" → teste.
- A voz: o `voice_id` do `~/Documents/Mascote/mascote/mascote.json` (modo avatarzinho) é usado sozinho. Se não existir, pergunte qual voz ele usa (a clonada dele ou uma da biblioteca) e ponha o id em `"voice_id"` no `voice/script.json`. Nunca clone voz de outra pessoa sem consentimento dela.

## Passo 3. Roteiro (o aluno aprova)
De onde vem o assunto:
- **Tema**: o aluno fala o assunto, você escreve.
- **Reel de referência**: ele manda o mp4 ou a transcrição/descrição. Com o mp4 e o modo avatarzinho instalado: `PY ../videos-animados/scripts/transcrever.py <arquivo.mp4>`. Não baixe vídeo do Instagram com cookie do navegador. Adapte a ideia (gancho, espinha, virada, CTA), não copie o texto.

Regras do texto (de reels reprovados):
- **1ª frase é o gancho, direto no objeto.** Nada de "oi", "eu sou o X", "hoje vou te mostrar".
- 20 a 45 s no total. Conta: ~2,8 palavras por segundo com as pausas, então **55 a 120 palavras**. Conte.
- "Você", frases curtas, direto e provocador, da dor do público. Sem tom de professor.
- Proibido: "muda o jogo", "revolucionário", "incrível", "não é X, é Y", travessão.
- Todo número e fato tem que ser verdade (cheque na web e anote a fonte).
- **Fecha com CTA de 1 frase: "Comenta PALAVRA que eu te mando ..."**.
- **Uma frase = uma cena** (4 a 10 frases). Cada frase vira uma linha do `voice/script.json`.
- Palavra estrangeira ou que a voz erra: escreva a grafia falada no campo `"fala"` da linha (ex.: `"text": "Claude Code"`, `"fala": "Clód Code"`). A PALAVRA do CTA em maiúsculas vai no `"text"`; no `"fala"` em minúsculas (senão a voz soletra).

Mostre o roteiro numerado (uma frase por linha) e pergunte: **aprovar / mudar frase N / outro ângulo.** Só siga com o ok.

## Passo 4. Estilo e o avatarzinho
1. Galeria: `node MODO/animate/tools/gallery.mjs ~/Documents/Mascote/desenhados/estilos.png` → abra a imagem (Read) e mostre. Nomes em português:
   | estilo | nome pro aluno | bom para |
   |---|---|---|
   | `cut-paper` | **papel recortado** (padrão, mais testado) | histórias, dicas, quase tudo |
   | `sketchbook` | **caderno** (grafite + 1 cor) | explicação calma, passo a passo |
   | `crosshatch` | **rabisco de nanquim** | tecnologia, bastidores |
   | `riso` | **impressão riso** (pontilhado, cores sobrepostas) | estético, editorial |
   | `pixel` | **pixel art / videogame** | jogos, tecnologia, nostalgia |
   | `isometric` | **linhas isométricas** | produto, app, processo |
   | `math` | **quadro de matemática** | números, gráficos, contas |
2. O avatarzinho é o personagem principal ("hero") em todas as cenas, falando (a boca mexe com a voz).
   - **Tem avatarzinho** (`~/Documents/Mascote/mascote/poses/`, criado no modo avatarzinho): é ele, o personagem de IA do aluno, recortado como figurinha (borda branca e sombra), em qualquer estilo. O `novo.py` já instala (`herois/avatarzinho.js` em `src/avatar.js`, PNGs em `assets/avz_*.png`, `src/avatarzinho-dados.js`). Mascote mudou ou o reel é antigo: `PY MODO/scripts/avatarzinho.py <reel>`. Outra pasta: `--mascote <pasta>` (ou `MASCOTE_DIR`).
     Na cena: `avatar(x, y, escala, { humor, pose, acena, expressao })` (x, y = queixo; escala 1 = cabeça ~170 px) ou `avatarEm('canto' | 'centro' | 'cta' | 'esquerda', {...})`. Sozinho ele: abre a boca pela voz (letra + volume), pisca, respira, entra pulando como papel e troca de pose a cada 1,8 s. `humor`: `smile`, `happy` (feliz), `wow` (surpresa), `sad`/`focus` (sério); a expressão fica nos 2 primeiros segundos da cena (`expTempo` muda). `pose`: número ou nome do `mascote.json` (`explica`, `joinha`, `cruza`, `aponta`, `ombros`, `dedo`, `susto`, `ok`); `poses: [...]` alterna; `acena: true` = poses de CTA. **Apontar:** a pose `aponta` sempre vira para o alvo (a figurinha inteira é espelhada quando precisa); o alvo é `aponta: [x, y]` (ex.: `aponta: logo(...)`), senão o meio da tela; avatar no meio sem alvo não aponta. O lado de cada pose vem medido no `avatarzinho.py` (ou `"aponta_lado": {"4": "direita"}` no `mascote.json`). Mão de apontar fica na altura do ombro: avatar com y até ~1250 para a legenda não tampar a mão. Rosto acima de y 1350 (a legenda fica em ~1430) e corpo dentro de x 60-940.
   - **Não tem avatarzinho:** sugira criar no modo avatarzinho (fica muito mais bonito). Se ele não quiser, use o boneco desenhado em código. Pergunte cabelo, barba, óculos, pele, roupa e cor (evite laranja no papel recortado).
     - **Papel recortado:** `herois/avatar-cut-paper.js` (`avatar(x, y, escala, { cabelo, corCabelo, barba, oculos, pele, roupa, corRoupa, humor, acena })`). A descrição vira a constante `EU` no topo do `src/scenes.js`.
     - **Outro estilo:** desenhe uma função `avatar()` no `src/scenes.js` com as primitivas daquele kit (leia o `STYLE.md` e o demo: `doodleHero` no caderno, `dotHero`/`inkCard` no rabisco, `risoHero` no riso, `sprite` no pixel...), com a boca usando `avFalaAbertura(true)` (copie de `herois/avatar-cut-paper.js`). Mostre um quadro do avatar sozinho (`still.mjs`, passo 6) antes de desenhar as cenas.

3. **Logos de ferramentas e marcas.** Liste as marcas que o roteiro cita (Instagram, TikTok, YouTube, WhatsApp, ChatGPT, Claude, Canva, Google...) e pergunte numa mensagem curta, ANTES do storyboard: "Vou mostrar estes logos: Instagram, Canva, ChatGPT. Quer tirar ou trocar algum? Quer colocar o logo da SUA marca/empresa?" Pergunte da marca dele só se `~/Documents/Mascote/marca/` estiver vazia; se já tiver, use e só avise.
   - Na cena: `logo('instagram', x, y, 220, { em: VW('linha', 'instagram') })` (entra na palavra, figurinha de papel com borda e sombra). O build baixa o logo oficial da Simple Icons (CC0, cor da marca, cache em `~/.reel-mascote/logos`) e embute no reel; não precisa fazer nada. Nomes = slug da Simple Icons (`instagram`, `tiktok`, `youtube`, `whatsapp`, `claude`, `google`, `googlegemini`, `facebook`, `telegram`, `x`, `threads`, `pinterest`, `spotify`, `nubank`, `shopee`, `ifood`, `pix`...).
   - Marcas que não estão na Simple Icons (ChatGPT/OpenAI, Canva, LinkedIn...): o build busca o logo original no svgl.app sozinho; use `logo('chatgpt', ...)`, `logo('canva', ...)` normalmente e diga ao aluno que vai mostrar o logo. **Plano B** (marca que não existe em nenhuma das duas ou sem internet): sai o nome escrito numa etiqueta de papel (o build avisa). **Nunca desenhe logo à mão nem invente um parecido.**
   - **Logo do aluno:** ele manda PNG/JPG/SVG/print → `PY MODO/scripts/marca.py <arquivo>` (tira o fundo liso, corta e guarda em `~/Documents/Mascote/marca/logo.png` para os próximos vídeos) → na cena `logo('arquivo:~/Documents/Mascote/marca/logo.png', x, y, 200)`. Abra o PNG gerado (Read) e confira se o recorte ficou bom.
   - Ponha o avatar apontando para o logo: `const L = logo(...); avatar(740, 1250, 0.95, { aponta: L })`. O storyboard já mostra os logos: o aluno aprova lá.

4. **Cores da marca** (só na 1ª vez, na mesma mensagem dos logos, se não existir `~/Documents/Mascote/marca/cores.json`): "Quer o vídeo nas cores da sua marca? Me manda o código das cores, o seu logo ou um print do seu Instagram."
   - Códigos: `PY MODO/scripts/cores.py --principal "#FF6B1A" --secundaria "#14161C"` (`--clara`, `--texto` opcionais). Imagem: `PY MODO/scripts/cores.py --imagem <logo ou print>` (ignora fundo, branco, preto e cinza; a viva que mais aparece vira a principal). Abra `~/Documents/Mascote/marca/cores-amostra.png` (Read), mostre e pergunte se aprova; corrija com `--principal`/`--secundaria`. Não quer: siga com a paleta normal (`--apagar` desfaz).
   - Com o `cores.json`, o build troca sozinho as paredes, etiquetas, confete e bandeirinhas do papel recortado por tons da marca (papel levemente tingido, texto sempre legível). Só um reel com outras cores: ponha um `cores.json` na pasta dele; sem cores num reel: `"cores": false` no `piece.json`. Logos continuam nas cores oficiais deles.
   - Nas cenas, use `PAL.destaque` para a PALAVRA do CTA e o que for "vermelho de chamar atenção" (nunca hex fixo), `PAL.festa` para confete e `corA(PAL.mustard, 0.25)` para raios/transparências. As paredes já seguem a marca: `PAL.pinkL`/`mint`/`sky`/`yellow` (claras), `PAL.orange`/`blue`/`mustard` (médias), `PAL.teal`/`navy`/`night` (secundária, escura).

## Passo 5. Pasta, voz e storyboard (o aluno aprova o storyboard)
1. `PY MODO/scripts/novo.py <tema-curto> --estilo cut-paper` → cria `~/Documents/Mascote/desenhados/NN-tema/` a partir de `molde/`.
2. Escreva o roteiro aprovado em `voice/script.json` (uma linha por frase, `id` curto sem acento, `after` = pausa depois: 0,45 s; 0,5 s antes do CTA).
3. Voz: `PY MODO/scripts/voz.py ~/Documents/Mascote/desenhados/NN-tema` → gera uma fala por linha pela API (eleven_multilingual_v2, com o tempo de cada letra), depois `voice/voice.wav` e `voice.json` (tempo de cada palavra; o build injeta como `VOICE`). Ele mostra os créditos antes (~1 por caractere; reel de 15 s ≈ 220). Linha que não mudou não é refeita. Opções: `--velocidade 1.0` (0,7 a 1,2; padrão 1,1; o teste ficou melhor com 1,0), `--voz <id>`, `--refazer`.
   Confira o resumo: total entre 20 e 45 s. Ouça você não consegue: abra `voice/voice.wav` pro aluno (Mac `open`, Windows `start`) se ele quiser ouvir.
4. Cenas: em `src/head.html` edite só o bloco `CENAS` (uma por linha da voz, mesma ordem: `linha`, `cena`, `papel`, `titulo`). Papéis: `build` na 1ª, `journey` no meio, `gift` no CTA (não use `peak` se a cena não tiver mais cortes que as outras). Escreva as funções em `src/scenes.js` (o molde tem 4 cenas simples; o exemplo tem 5 caprichadas). Regras de cada quadro (FRAME.md + STYLE.md): parede cheia com uma cor por cena, o avatar com cara agindo, 3+ detalhes de vida (relógio, gato, caneca com vapor, bandeirinhas), algo novo a cada 2-4 s, conteúdo em x 60-940 e y 250-1500, textos ≥ 50 px.
   - Tempo vem da voz: `VW('linha', 'palavra')` = quando a palavra começa (sem acento ou com, tanto faz); `VL('linha').t0/.t1`; `popS(t)` pop; `ev(t, d)` progresso 0-1; `E0` = início da cena.
   - Coisa aparece **na palavra que a nomeia** (ex.: o balão "DESENHO" no `VW('cta', 'desenho')`).
   - **Setas entre etiquetas:** guarde a caixa que `tag()` devolve e use `seta(de, para, { curva, w })` (kit/core.js). Ela começa e termina na BORDA real de cada etiqueta (folga de 14 px, nunca em cima do texto), traço de caneta suave com curva leve e ponta proporcional apontando pro centro da borda de destino. Ex.: `const a = tag('ENTRA', 230, 590, 59), b = tag('SAI', 720, 590, 59); seta(a, b, { w: 9, curva: 0.12 });` (`curva` 0 = reta, sinal troca o lado; aceita ponto `[x, y]` no lugar da caixa; `frac` desenha aos poucos). **Nunca** desenhe seta com `ink()` e coordenadas fixas: sai tremida, solta no meio do nada ou com a ponta em cima da palavra.
   - Texto na tela: `yearTag('...')` (etiqueta no alto) e `legenda('...')` (embaixo, encolhe sozinha pra caber). Curto (2 a 5 palavras), português correto com acento.
5. `node MODO/animate/tools/build.mjs <reel>` e `node MODO/animate/tools/storyboard.mjs <reel>` → abra `<reel>/storyboard.png` (Read), confira você mesmo (texto sem erro e sem corte, avatar em todo quadro) e mostre ao aluno: **aprovar / refazer quadro N (o que mudar)**. Repita até aprovar.

## Passo 6. Conferir quadros soltos (barato, use à vontade)
- Um quadro: `node MODO/animate/tools/still.mjs <reel> 2.5 <reel>/q.png` (vários: `2.5,6,9.75 ... --scale 0.5`).
- Vários lado a lado + teste de determinismo: `node MODO/animate/tools/tile.mjs <reel> <reel>/tile.png 10 60 120`.

## Passo 7. Render, revisão e entrega
Rode o render e a revisão **esperando terminar, no primeiro plano** (nada de segundo plano: o app às vezes não avisa quando acaba e a conversa fica parada). Dê tempo de sobra no comando (até 15 min).
1. `node MODO/animate/tools/export.mjs <reel>` → `renders/final.mp4` (1080x1920, 24 fps, H.264 + AAC, voz por cima da trilha, −14 LUFS). ~2 min para 15 s num Mac de 8 GB. **Um render por vez.** Só mudou a trilha? `--only-audio` (bem mais rápido).
2. `node MODO/animate/tools/review.mjs <reel>` → tem que dar PASS em: cortes no grid, `narration` (densidade e sem sobreposição), `text` (nada cortado, nada sob a interface do app), `story arc`, `dead beats`. Abra `review/phone.jpg` e os `review/shotNN-sheet.jpg` (Read) e leia cada legenda no tamanho de celular. Corrija e rode de novo o que falhar. **Revisão passou de 8 min ou travou** (Mac lento, vídeo longo): pare e confira à mão: 1 quadro por segundo (`ffmpeg -i renders/final.mp4 -vf fps=1,scale=360:-1,tile=6x5 conferir.jpg` e abra), duração e volume (`ffmpeg -i renders/final.mp4 -af ebur128 -f null -`). Diga ao aluno que conferiu à mão.
3. `PY MODO/scripts/entregar.py <reel>` → copia para `~/Documents/Mascote/prontos/NN-tema.mp4` e abre a pasta. Diga em 3 linhas o que saiu, os números do review e o quadro mais fraco. Música em alta: o aluno põe no próprio app na hora de postar (a trilha do vídeo é baixinha, −16 dB sob a voz).
4. Pergunte o que mudar: roteiro, visual, ritmo, som.

## Pegadinhas conhecidas
- **8 GB de RAM:** o export usa 2 páginas do Chromium (`--workers 2`, padrão aqui). Não rode dois renders ao mesmo tempo. Prefira `still`/`tile` para conferir.
- **FFmpeg sem libass/drawtext** (o do Homebrew 8.x): a prévia `final-captions.mp4` é pulada (aviso, não erro) e os contact sheets saem sem o carimbo de tempo (cada célula = 0,25 s). O `final.mp4` não muda.
- **Acentos:** as fontes de mão usadas (Bradley Hand, Chalkboard SE no Mac; Ink Free, Segoe Print no Windows; Comic Neue no Linux) têm á ã ç é ô; o `preparar.py` confere. No estilo pixel a fonte é bitmap: acentos e ç foram adicionados à mão, mantenha as legendas pixel curtas (até ~16 letras).
- **Fala rápida:** português fica em 3 a 4,7 palavras/s. O limite do review foi para 4,8 (`piece.json` → `review.maxWps`). Passou disso: corte palavras ou use `--velocidade 1.0`.
- **Mudou uma frase?** Edite o `script.json`, rode `voz.py` de novo (só a linha mudada é refeita), `build`, `storyboard`. Cena presa a uma palavra que sumiu volta pro início da linha: confira.
- A voz soletrou ou errou: ajuste o `"fala"` da linha e rode `voz.py` de novo.
- O build recusa imagem, URL e fonte da internet no código: tudo é desenhado. Foto/logo do aluno e o avatarzinho só em `<reel>/assets/` (o build embute no `index.html`; ver `animate/ANIMATE.md` → Assets). Não apague os `avz_*.png`.
- Avatarzinho sem boca mexendo: rode `voz.py` antes do `build` (o build tira o volume do `voice/voice.wav`). Avatar sumiu do quadro: faltam `assets/avz_*.png` ou `src/avatarzinho-dados.js`, rode `avatarzinho.py`.
- Determinismo: nunca `Math.random()` nem relógio; use `RNG('chave')`.

## Custos (nov/2026)
| Item | Custo |
|---|---|
| Voz ElevenLabs (eleven_multilingual_v2) | ~1 crédito por caractere; reel de 15 s ≈ 220 créditos; de 45 s ≈ 650 (Starter tem 30 mil/mês) |
| Render | grátis (local) |

## O que mudou em relação ao animate original (MIT)
- `animate/SKILL.md` virou `animate/ANIMATE.md` (para não ser carregado como outra skill); conteúdo intacto.
- `animate/tools/voice.mjs`: usa os tempos por palavra do ElevenLabs (`<linha>.timing.json`, deslocados pelo silêncio cortado do início) em vez do conector; compara palavras sem acento (o original apagava "ã", "ç"...); Whisper (quando usado, para gravação própria) em português por padrão (`"lang"` no script.json).
- `animate/tools/voice_words.py`: `--lang` (padrão `pt`) e modelo `small` multilíngue.
- Todas as tools: procuram o Playwright também em `~/.reel-mascote/desenhado/node_modules` (ou `ANIMATE_NODE_MODULES`), sem instalação global.
- `animate/tools/export.mjs`: 2 workers por padrão (era 4); prévia de legenda queimada não derruba o export quando o FFmpeg não tem libass.
- `animate/tools/review.mjs`: contact sheets sem `drawtext` quando o FFmpeg não tem; limite de palavras/s configurável (`review.maxWps`).
- `animate/kit/board.js`: storyboard com rótulos em português.
- `animate/kit/core.js`: `seta(de, para, o)` e `bordaCaixa()` (seta de borda a borda calculada da caixa real, traço liso). `animate/styles/cut-paper/kit.js`: `tag()` devolve a caixa `{x, y, w, h, rot}`.
- `animate/styles/pixel/kit.js`: acentos (Á À Â Ã É Ê Í Ó Ô Õ Ú Ü Ñ) e Ç na fonte bitmap, com espaço nas caixas.
- `animate/tools/build.mjs`: baixa os logos chamados com `logo('...')` (Simple Icons 16.35.0, CC0) e o logo do aluno (`arquivo:`) para `assets/`, injeta `LOGOS` e o `herois/logos.js`; injeta `VOICE_ENV` (volume da voz por quadro, lido do `voice.wav`) para a boca do avatarzinho.
- `animate/tools/build.mjs`: lê `cores.json` (do reel ou de `~/Documents/Mascote/marca/`) e põe `herois/marca.js` logo depois do kit.
- Novos: `herois/marca.js` (paleta da marca), `scripts/cores.py` (cores por hex ou tiradas de imagem, com amostra), `herois/logos.js` (logos como figurinhas de papel, plano B em etiqueta), `scripts/marca.py` (logo do aluno sem fundo), `scripts/avatarzinho.py` e `herois/avatarzinho.js` (o personagem de IA do modo avatarzinho como herói, com boca pela voz, piscar, expressões e borda de figurinha), `scripts/voz.py` (TTS com timestamps pela API), `scripts/preparar.py`, `scripts/chave.py`, `scripts/novo.py`, `scripts/entregar.py`, `scripts/teste_fontes.cjs`, `molde/` (cabeça guiada pela voz: uma cena por frase, corte seco), `herois/avatar-cut-paper.js` (avatar com boca sincronizada + `legenda()`), `exemplos/voce-nao-precisa-aparecer/`.
