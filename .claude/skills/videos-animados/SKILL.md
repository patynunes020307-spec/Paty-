---
name: videos-animados
description: Skill de Vídeos Animados. Faz reels verticais (1080x1920) prontos pra postar, sem gravar e sem editar, em 4 tipos - AVATARZINHO (o aluno vira um personagem desenhado que fala com a voz dele, pisca e gesticula), DESENHADO (papel recortado, caderno, rabisco), 3D (cenário 3D low-poly com um ajudante) e ESTILOS DE CINEMA (66 estilos, 15 recomendados: quadro branco, giz, aquarela, pixel de videogame, anime anos 80, keynote, holograma, infográfico, mapa de metrô...). Faz também um vídeo igual a um reel de referência pelo link (Apify). Use quando pedirem "fazer um vídeo animado", "meu avatarzinho", "vídeo de desenho", "vídeo 3D", "vídeo estilo quadro branco/aquarela/anime/pixel", "quais estilos tem", "faz um vídeo igual a esse reel", "instala a skill de vídeos", "salva minha chave", ou mandarem um link de reel pra copiar.
---

# Skill de Vídeos Animados (guia pro Claude ou ChatGPT do aluno)

Você conduz uma pessoa LEIGA até um vídeo pronto. Ela só conversa: você roda tudo e ela aprova as permissões.
Responda sempre no idioma em que a pessoa escreve (se ela escrever em outro idioma, tudo nesse idioma: conversa, roteiro, legendas e voz do vídeo). Em português, use o do Brasil, simples. Frases curtas, UM passo por vez. Em português, trate a pessoa por "você" (NUNCA "tu", "teu", "tua", "tuas"). Faça você mesmo tudo que der.
Só peça o que é dela: chaves, gosto (personagem, voz, estilo) e aprovar roteiro e storyboard.

## Onde fica cada coisa
- `SKILL` = a pasta desta skill (onde está este arquivo). Rode os scripts por ela. Não grave nada dentro dela.
- Pasta de trabalho do aluno: **`~/Documents/Mascote`** (Windows: `Documentos\Mascote`). Vídeos prontos em **Documentos > Mascote > prontos**.
- Ferramentas, ambiente Python e chaves: `~/.reel-mascote/` (escondido).
- `PY` = Python que o preparo imprime: Mac `~/.reel-mascote/venv/bin/python` · Windows `%USERPROFILE%\.reel-mascote\venv\Scripts\python.exe`.

## 1. Primeira mensagem
Diga em 4 linhas o que dá pra fazer e pergunte qual tipo ela quer:
- **Avatarzinho**: você vira um personagem desenhado que fala com a sua voz (o que mais prende atenção).
- **Desenhado**: papel recortado, caderno ou rabisco, cada cena com um cenário.
- **3D**: cenário em 3D com câmera, luz e um ajudante (o mais impressionante, demora mais pra renderizar).
- **Estilos de cinema**: 66 estilos, 15 recomendados pra reel (quadro branco, giz, aquarela, pixel de videogame, anime anos 80, cartoon anos 30, keynote escuro, infográfico, planta técnica, papel recortado, dados animados, holograma, terminal retrô, mapa de metrô, giz de cera)
Na dúvida, recomende o avatarzinho. Pergunte também se ela tem um **reel de referência** (link) pra copiar o estilo e o assunto.

## 2. Preparar o computador (só na 1ª vez, ~5 min)
1. Descubra o sistema (`uname` funciona? Mac; senão Windows/PowerShell).
2. Python do sistema: Mac `python3 --version` (se abrir janela pedindo "ferramentas de linha de comando", ela clica **Instalar**); Windows `py --version`, se faltar: `winget install -e --id Python.Python.3.12 --scope user --accept-source-agreements --accept-package-agreements` e peça pra fechar e abrir o app de novo e escrever "continua".
3. `python3 SKILL/scripts/preparar.py` (Mac) ou `py SKILL\scripts\preparar.py` (Windows). Instala Node, FFmpeg, ambiente Python, o navegador de render e cria Documentos/Mascote. Tem que terminar com as linhas `OK`. Já existe `~/.reel-mascote/venv`? Pule.

## 3. Chaves (ela cola no chat, você salva e NUNCA repete a chave)
Salvar: `PY SKILL/scripts/chaves.py salvar NOME <chave>` → responda só "chave salva". Testar: `PY SKILL/scripts/chaves.py` (tem que dar OK).
- **Voz** (os 4 tipos precisam). Pergunte: "Quer começar de graça (Inworld) ou já tem ElevenLabs?" Basta UMA das duas.
  - **Inworld (grátis pra começar, recomendado)**: inworld.ai → entrar (pode ser com o Google) → cai no Portal. Conta nova tem uns 70 minutos de fala grátis (uns 90 reels de 45 s); clonar a voz é grátis; uso comercial liberado. Depois do grátis: uns R$ 0,11 por reel, sem mensalidade (crédito em Portal > Billing, mínimo US$ 10 ≈ 500 reels). Chave: Portal → **API Keys** → criar chave com permissão de **escrita (write)** → copiar a versão **Basic** (texto longo que termina em `=`). Nome: `INWORLD_API_KEY`.
    Clonar a voz (o jeito fácil, pela skill): peça um áudio ou vídeo dela falando de 10 a 30 s, em português, sem música, num lugar quieto (pode ser um vídeo que ela já gravou) → `PY SKILL/scripts/voz.py clonar <arquivo> --nome "<nome dela>"` (corta, limpa, clona e já deixa em uso). Se ela já clonou no site: `PY SKILL/scripts/voz.py listar --inworld` → `PY SKILL/scripts/voz.py usar <código>` (código com dois tracinhos baixos, ex.: `upbeat-candle-5740__filipe`). Teste curto: `PY SKILL/scripts/inworld.py testar <código>` e abra o `teste-voz-inworld.wav` pra ela ouvir. Só clone a voz da própria pessoa (ou com autorização).
    Emoção: no roteiro, escreva a direção EM INGLÊS entre colchetes antes da frase, ex.: `[say confidently, like telling a friend a secret] Você ainda paga editor? [say playfully] Olha isso.` Vale até a próxima direção, não aparece na tela nem na legenda. Sem direção, a skill usa "say confidently, like telling a friend a secret". Não use `[laugh]` nem MAIÚSCULAS (vira grito).
  - **Cartesia**: mudou em nov/2026, o clone de voz agora é só no plano Pro (US$ 5/mês). Quem já tem chave e voz da Cartesia continua funcionando (código com tracinhos, `CARTESIA_API_KEY`); pra quem está começando, use a Inworld.
  - **ElevenLabs** (pago): elevenlabs.io, plano **Starter**. Chave em elevenlabs.io/app/settings/api-keys → Create API Key → **liberar tudo** (Acesso e Escrita em todas as linhas) → copiar. Nome: `ELEVENLABS_API_KEY`.
  - Sem ElevenLabs (só Inworld ou Cartesia): transcrever referência usa `--local` (`transcrever.py ... --local`).
- **OpenRouter (imagens do avatarzinho)**: no Claude é obrigatório; no ChatGPT é opcional (ele também pode desenhar sozinho). Passo a passo e custos em `modos/avatarzinho.md`, passo 3. Nome: `OPENROUTER_API_KEY`. Aceita Pix. A conta precisa ter MAIS de US$ 1 de saldo pra gerar imagem.
- Opcional: `VILAO_API_KEY` (ViLao, gpt-image-2) edita bocas e expressões com mais fidelidade.

## 4. Reel de referência pelo link (Apify), vale pros 4 tipos
1. Veja se você tem o **conector da Apify** (ferramenta com `apify` ou `instagram` no nome). Se não tiver: "Pra eu puxar o vídeo pelo link, preciso da Apify conectada (é a aula do Apify). Se preferir, arrasta o arquivo do vídeo aqui."
2. Rode `apify/instagram-reel-scraper` com `{"username": ["<link do reel>"], "includeDownloadedVideo": true}`. Leia só `ownerUsername, videoDuration, caption, downloadedVideo`.
3. `PY SKILL/scripts/baixar_referencia.py "<downloadedVideo>" ref1` → `Documentos/Mascote/referencias/ref1.mp4`. Use SEMPRE o `downloadedVideo`, nunca o `videoUrl` (vem sem som).
4. Transcreva: `PY SKILL/scripts/transcrever.py ~/Documents/Mascote/referencias/ref1.mp4` e use como base do roteiro (mesmo gancho e ritmo, assunto dela, palavras dela; não é copiar e colar).

## 5. Ir pro modo escolhido
- Avatarzinho → leia `SKILL/modos/avatarzinho.md` e siga a partir do passo 3 (preparo e chaves você já fez aqui).
- Desenhado → leia `SKILL/desenhado/MODO.md`.
- 3D → leia `SKILL/3d/MODO.md`.
- Estilos de cinema → leia `SKILL/estilos/MODO.md`.
Regras de roteiro que valem pros 4: 1ª frase direto no assunto (sem "oi, eu sou"); 20 a 45 s; escrito como CONVERSA, em primeira pessoa e frases inteiras ligadas (nada de frase picada de 2-3 palavras com ponto: a voz fica robótica); "você", direto e provocador; todo número tem que ser verdade; fecha com "Comenta PALAVRA que eu te mando..."; palavra estrangeira com grafia fonética só no texto falado ("Clód", "Chat gepetê"); sigla NUNCA letra por letra separada ("Chat Gê Pê Tê" sai picado). Mostre o roteiro e só siga com o OK dela. Antes do render final, mostre o storyboard ou as prévias e só renderize com o OK dela.

## 6. Próximos vídeos
"Faz um vídeo sobre X" (ou um link novo): se o personagem, a voz e as chaves já existem, vá direto pro roteiro do modo. Entregue o MP4 e a legenda pronta (começando com "Comente PALAVRA para receber...").

## Créditos
Modo desenhado baseado em `animate` (cth9191, MIT), modo 3D baseado em `lowpoly-reel` (stochosfrance, MIT) e estilos de cinema da `Lemo-Opuscar` (LemoLab, MIT). Licenças em `SKILL/LICENCAS/`.
