# Modo 3D: reel low-poly animado em código (guia pro Claude do aluno)

Reel vertical 1080x1920 em 3D low-poly: uma PESSOA (o aluno em bonequinho) conversa com um AJUDANTE
(bloquinho laranja que pula e projeta um holograma com o trabalho sendo feito). Tudo em código (Three.js),
sem IA de vídeo. Vozes pela ElevenLabs, legendas, som, cartão final com marca e CTA.

Fale com o aluno em português simples, um passo por vez. Você roda tudo; ele só aprova roteiro, cenário e prévia.

> Avisos pra dizer ao aluno ANTES de começar:
> - 3D é pesado. Num notebook comum (Windows sem placa de vídeo boa) **1 minuto de vídeo pode levar ~30 min de render**.
>   Num Mac com chip Apple (M1 em diante) é bem mais rápido: medimos 26 s de render pra 10 s de vídeo (~3 min por minuto).
>   Por isso o vídeo fica entre 15 e 40 s.
> - Funciona melhor no **Claude** (app ou Claude Code): ele olha as prévias e corrige o enquadramento sozinho.

## Onde fica cada coisa
- `MODO3D` = esta pasta (onde está este MODO.md). Scripts em `MODO3D/scripts/`. Não grave nada dentro dela.
- `PY` = Python do passo 1 da skill videos-animados: Mac `~/.reel-mascote/venv/bin/python` · Windows `%USERPROFILE%\.reel-mascote\venv\Scripts\python.exe`.
- Motor 3D instalado em `~/.reel-mascote/3d/` (escondido).
- Cada vídeo: `~/Documents/Mascote/3d/<nome>/` com `roteiro.json`, `personagem.json`, `marca.json`, `voices/`, `tempo.json`, `previa/`.
- Vídeo pronto: **`~/Documents/Mascote/prontos/<nome>.mp4`** (Documentos > Mascote > prontos).
- Chave da voz: Inworld (grátis pra começar) ou ElevenLabs, a mesma do passo 3 da skill videos-animados (`~/.reel-mascote/.env`). Voz com dois tracinhos baixos (`x__nome`) = Inworld, sai sozinho (voz antiga da Cartesia, com tracinhos, também). Nunca mostre a chave.

Regra de ouro: depois de cada prévia, ABRA a imagem (Read) e olhe antes de seguir.

## Passo 1: preparar (só na 1ª vez, ~3 min)
Precisa do passo 1 da skill videos-animados já feito (Node, FFmpeg e Python). Depois:
`PY MODO3D/scripts/modo3d.py preparar` → copia o motor, instala three/puppeteer e baixa o Chrome de render (~250 MB).
Tem que terminar com `OK motor 3D`.

## Passo 2: personagem (o aluno parece com ele mesmo)
Peça uma foto do aluno ou uma descrição (cabelo, barba, óculos, cor da roupa, logo/ícone). Crie o vídeo:
`PY MODO3D/scripts/modo3d.py novo 01-<tema> --cenario <cenario>` e preencha `personagem.json`:

```json
{
  "pele": "#b98157",
  "cabelo": { "estilo": "comprido", "cor": "#141112" },
  "barba": { "tem": true, "cor": "#121011", "estilo": "cheia" },
  "roupa": { "cor": "#1b1b1f", "icone": { "forma": "letra", "texto": "Y", "cor": "#e8743b" } },
  "calca": "#22252e", "sapato": "#15110f",
  "oculos": { "tem": false, "cor": "#151515" },
  "batom": null, "ombros": 1.0,
  "voz": "<voice_id da pessoa: Inworld grátis (código com dois tracinhos baixos, ex.: upbeat-candle-5740__filipe) ou ElevenLabs>"
}
```
- `cabelo.estilo`: `curto`, `espetado`, `comprido` (até o ombro, pra trás), `longo` (solto, passa do ombro, franja), `coque`, `careca`.
- `barba.estilo`: `cheia`, `cavanhaque`, `bigode`. `ombros`: 0.9 deixa o tronco mais estreito.
- `roupa.icone.forma`: `letra` (+ `texto`, até 3 letras), `circulo`, `estrela`, `coracao`, `raio`, `pixels` (+ `grade`, ex. `[".X.X.", ".XXX."]`). Sem ícone: `"icone": null`.
- Pele: use a cor média do rosto da foto (tom um pouco mais escuro que o rosto iluminado). Cores sempre em `#rrggbb`.
- `voz`: voz clonada do aluno, ou uma voz PT-BR da biblioteca (liste com a API `GET /v1/voices`).

Confira: `PY MODO3D/scripts/modo3d.py retrato 01-<tema>` → abra `previa/retrato.jpg` e mostre ao aluno. Ajuste até ele gostar.
Gostou? Copie `personagem.json` e `marca.json` para `~/Documents/Mascote/3d/_padrao/` (o `novo` reaproveita nos próximos vídeos;
`logo.png` também pode ficar lá).

## Passo 3: marca, ajudante e CTA (`marca.json`)
```json
{
  "nome": "SUA MARCA", "fundo": "#0B0B0C", "texto": "#F2F0EC", "destaque": "#E8743B", "cinza": "#8A8B8E",
  "palavra": "AGENDA",
  "cta_reels": "Comenta {PALAVRA} que eu te mando o passo a passo.",
  "nota_reels": "Precisa me seguir pra receber.",
  "cta_tiktok": "Me segue pra ver a parte 2.",
  "ajudante": { "nome": "Faísca", "cor": "#D97757", "voz": "<voice_id do ajudante>" }
}
```
- `{PALAVRA}` sai na cor de destaque. Logo opcional: `logo.png` (claro em fundo escuro) na pasta do vídeo; sem ele, escreve o `nome`.
- Ajudante: nome curto, cor do bloquinho e uma voz diferente da pessoa (ex.: voz jovem e animada).
- `ajudante-logo.svg` opcional (símbolo que aparece no holograma e na legenda); sem ele, um pontinho.

## Passo 4: roteiro (o aluno aprova)
Diálogo curto entre a pessoa e o ajudante, **15 a 40 s falados** (40 a 100 palavras), 3 a 7 falas.
Regras: 1ª fala direto na dor ("Eu passo duas horas por dia..."), frases curtas, "você", sem "muda o jogo"/"incrível",
sem travessão, todo número verdadeiro. O ajudante RESOLVE algo que aparece no holograma. A última fala da pessoa é a virada (feliz).
O CTA fica no cartão final (`marca.json`), não precisa falar.

`roteiro.json`:
```json
{
  "cenario": "consultorio",
  "vozes": { "modelo": "eleven_multilingual_v2", "velocidade": 1.1, "estabilidade": 0.5 },
  "falas": [
    { "quem": "pessoa", "texto": "Eu passo duas horas por dia confirmando horário no WhatsApp.", "emocao": "cansado" },
    { "quem": "ajudante", "texto": "Deixa comigo. Já confirmei os três de amanhã.",
      "holograma": { "tipo": "lista", "titulo": "Agenda de amanhã",
                     "itens": [["Marta", "9h"], ["João", "10h30"], ["Ana", "14h"]], "status": ["Pendente", "Confirmado"], "fim": "Pronto." } },
    { "quem": "pessoa", "texto": "Sério? Em dez segundos?", "emocao": "surpreso" },
    { "quem": "pessoa", "texto": "Então eu ganhei duas horas de volta.", "emocao": "feliz" }
  ]
}
```
- `quem`: `pessoa` ou `ajudante`. `emocao` (pessoa): `neutro`, `feliz`, `surpreso`, `duvida` (luz baixa), `cansado` (mão no rosto, luz baixa), `bravo`.
  Na fala do ajudante, `reacao` = como a pessoa reage enquanto ouve.
- `holograma` (fala do ajudante), 4 tipos:
  - `lista`: até 4 itens (texto ou `[nome, detalhe]`) que ficam verdes um por um; `status` = [antes, depois]; `fim` = palavra final.
  - `numero`: `{"tipo":"numero","titulo":"Vendas hoje","valor":1250,"prefixo":"R$ ","subtitulo":"+38% que ontem"}` (conta subindo).
  - `mensagem`: `{"tipo":"mensagem","titulo":"WhatsApp","de":"Cliente","texto":"Tem horário amanhã?","resposta":"Tem sim! 14h ou 16h?"}` (resposta se digitando).
  - `logo`: brilho do símbolo do ajudante, com `texto` opcional.
- `plano` (opcional): `aberto`, `medio`, `frente`, `ombro`, `holograma`, `ajudante` (close no bichinho, sem holograma), `rosto`, `olhos`,
  ou uma lista `["medio","rosto"]` (divide a fala). Sem `plano`, o motor escolhe sozinho (já testado nos 6 cenários).
- `falado` (opcional): grafia fonética só pra voz (ex.: `"Clód"`); na tela vai o `texto`. `pausa_antes`: segundos extras antes da fala.
- `plano_final` (no topo): plano depois da última fala (padrão `rosto` quando sobra tempo).
Mostre o roteiro ao aluno em texto corrido e só siga com o ok dele.

## Passo 5: cenário (o aluno escolhe)
Mostre a folha `MODO3D/cenarios.jpg` (ou gere de novo: `PY MODO3D/scripts/modo3d.py cenarios`) e pergunte qual combina com o nicho.

| cenário | o que é | combina com |
|---|---|---|
| `escritorio` | escritório à noite, janelão com cidade, chuva no vidro, abajur | infoproduto, tecnologia, trabalho remoto |
| `rua` | café na calçada no fim de tarde, rua com carro passando, lojinhas, varal de lâmpadas | vida leve, tempo livre, autônomo |
| `loja` | loja de bairro de dia, pessoa EM PÉ atrás do balcão, prateleiras, vitrine | comércio, varejo, delivery |
| `sala` | sala de casa no fim de tarde, sofá, estante, quadro, sol pela janela | mães, home office, finanças pessoais |
| `consultorio` | consultório claro de manhã, diplomas, maca, persiana | saúde, estética, advogado, contador |
| `estudio` | home studio azul e laranja, estante escura com livros e LED, câmera, cadeira gamer | criador de conteúdo, YouTube, cursos, mentoria |

Grave em `roteiro.json` → `"cenario"`. Nenhum combina? O aluno pode mandar uma foto do lugar dele: veja "Criar um cenário novo a partir de uma foto ou print".

## Passo 6: prévia SEM gastar crédito
`PY MODO3D/scripts/modo3d.py vozes 01-<tema> --estimar` (tempo estimado) e
`PY MODO3D/scripts/modo3d.py previa 01-<tema>` → 1 imagem por plano + cartão final em `previa/folha.jpg`.
Olhe: personagem inteiro e sem corte, holograma dentro do quadro e sem tampar a legenda, legenda legível, nada preto
(o cartão final é escuro de propósito). Corrija com `plano` nas falas e rode a prévia de novo.

## Passo 7: vozes de verdade (gasta crédito ElevenLabs, ~R$ 1 por vídeo)
`PY MODO3D/scripts/modo3d.py vozes 01-<tema>` → `voices/fala_01.mp3...` e `tempo.json` com as durações reais.
Ouça (Mac `open voices/fala_01.mp3`) ou mande o aluno ouvir. Fala ruim: `vozes 01-<tema> --so 2` regera só a 2.
Mudou só plano/holograma/emoção? `vozes 01-<tema> --so-tempo` (não gasta).
Depois: `previa` de novo (agora com o tempo real) → mostre a folha ao aluno e espere o ok.

## Passo 8: render final
`PY MODO3D/scripts/modo3d.py video 01-<tema>` (rode em segundo plano; avise o tempo estimado que ele imprime).
Faz: imagens 3D (30 fps) → som ambiente do cenário (`sound.py`) → mixagem com as vozes a −14 LUFS (`finalize.py`)
→ `~/Documents/Mascote/prontos/01-<tema>.mp4`. `--tiktok` gera também a versão com o CTA do TikTok.
Confira com uma folha de quadros: `ffmpeg -i prontos/01-<tema>.mp4 -vf "fps=2,scale=180:320,tile=10x3" -frames:v 1 conferir.jpg` e abra.
Abra o vídeo pro aluno. Você não escuta áudio: diga isso e peça pra ele ouvir.

## Criar um cenário novo a partir de uma foto ou print
Quando o aluno quer o vídeo "no lugar dele": ele manda uma foto do escritório, da loja, do consultório ou um frame de um reel.

1. **Abra a foto (Read) e descreva a composição** em poucas linhas, e mostre ao aluno:
   - paredes (cor, lisa ou com textura, janela?) e piso;
   - móveis principais e onde ficam em relação à pessoa (atrás, à esquerda, à direita);
   - 3 a 6 objetos marcantes, os que fazem alguém reconhecer o lugar (ex.: estante com LED, câmera em cima, planta, cadeira gamer);
   - paleta (3 a 5 cores em `#rrggbb`) e de onde vem a luz (janela, LED, abajur; fria ou quente; de que lado).
2. **Escolha a base**: o cenário pronto mais parecido (`sala` pra casa, `consultorio` pra sala clara, `loja` pra balcão em pé,
   `estudio` pra home studio/estante, `escritorio` pra noite). Copie `MODO3D/motor/cenarios/<base>.js` para
   **`~/Documents/Mascote/3d/cenarios/<nome>.js`** (nome curto, minúsculo, sem acento nem espaço, ex.: `meu-escritorio`;
   não use o nome de um cenário da skill). Troque o `nome:` no `return`.
3. **Troque as peças** mantendo o esqueleto da base: paredes e piso nas cores da foto, móveis grandes no lugar certo,
   os objetos marcantes, e as luzes (cor, lado e intensidade). Peças prontas em `./base.js`: `box`, `cyl`, `cone`, `ico`,
   `planta`, `arvore`, `quadro` (moldura com desenho em canvas), `mesa`, `cadeira`, `luzMat` (peça que brilha, ex. LED).
4. **Prévia**: `PY MODO3D/scripts/modo3d.py cenarios --so <nome> --saida ~/Documents/Mascote/3d/_cenarios/<nome>.jpg`
   (4 planos: médio, holograma, frente, rosto). Abra a imagem e compare lado a lado com a foto. Ajuste e rode de novo
   até quem conhece o lugar reconhecer (2 a 4 rodadas costuma bastar). Depois `previa <video>` pra conferir legenda e holograma.
5. Mostre a comparação ao aluno e só use no vídeo com o ok dele (`"cenario": "<nome>"` no `roteiro.json`).

O que funciona:
- Low-poly simples: caixas e cilindros com `flatShading`, cores chapadas. Poucos objetos GRANDES valem mais que muitos pequenos.
- Mantenha da base: mesa centrada em x=0 com tampo em `mesaY`, cadeira atrás (z≈−0.72), a pessoa olhando pra +z,
  o lado direito da mesa (x≈0.42, z≈−0.1) livre pro ajudante e o espaço acima dele livre pro holograma. Não mexa nos planos de câmera.
- A parede do fundo fica em z≈−1.85. O que aparece atrás da pessoa nos planos fica entre x≈−1.4 e x≈1.4 e entre y≈0.8 e y≈2.3;
  ponha ali os objetos marcantes. Objetos na mesa só do lado esquerdo (x<0).
- Luz: uma luz principal do lado certo da foto + uma de preenchimento pela frente, senão a pessoa fica no escuro.
  Rosto, mesa e piso não podem ficar pretos (o script avisa brilho < 20; mire em 60 a 120).
- Sem texto pequeno (vira borrão), sem logos nem marcas registradas (nada de nome de marca em livro, câmera, notebook, loja).
- Erro no cenário (quadro preto ou "ok" não aparece): leia a saída; quase sempre é variável com nome errado ou import faltando de `./base.js`.

Onde fica: a skill é substituída quando é atualizada, então **nunca grave o cenário do aluno dentro de `MODO3D`**.
Os cenários do aluno ficam em `~/Documents/Mascote/3d/cenarios/` (Windows: `Documentos\Mascote\3d\cenarios\`).
O `modo3d.py` copia essa pasta pro motor instalado a cada comando, então o cenário vale pra todos os próximos vídeos,
aparece em `modo3d.py cenarios` e é aceito em `novo --cenario <nome>`. Som ambiente: o de `sala` (troque com `"som"` no `roteiro.json`:
`chuva`, `rua`, `loja`, `sala`, `consultorio`).

## Pegadinhas
- **Quadro preto / "Context Lost"**: o WebGL perde a placa de vídeo (comum em Mac de 8 GB). O render já reabre e refaz o quadro sozinho
  (até 5 vezes); se ainda falhar, feche navegador/apps pesados e rode de novo. No Mac o motor usa Metal; no Windows, D3D11.
- Nunca rode dois renders ao mesmo tempo.
- Legenda e holograma: a legenda fica no topo (y=400, fora da zona do Reels/TikTok). Se tampar o painel, use `plano: "frente"` naquela fala.
- Fala longa do ajudante com lista: os itens ficam verdes ao longo da fala; 3 itens é o ideal.
- Música: não coloque. O aluno escolhe no app na hora de postar.

## Para quem for mexer no código
- `motor/scene.js`: motor (lê os JSON, monta planos, poses, holograma, legendas e cartão). `motor/personagem.js`: o boneco.
- `motor/cenarios/<nome>.js`: cada cenário exporta `montar({scene})` e devolve `{pose, mesaY, exposicao, vinheta, atualizar(t,{dim,warmK}), planos?}`.
  Cenários do aluno: `~/Documents/Mascote/3d/cenarios/*.js` (fora da skill), copiados pro motor pelo `modo3d.py`.
  Convenção: mesa centrada em x=0 (tampo em `mesaY`), pessoa atrás em z≈−0.66 olhando pra +z, ajudante em (0.42, mesaY, −0.1).
  Os planos de câmera se ajustam sozinhos à altura da mesa e da cabeça. Cenário novo = copiar um e trocar o ambiente.
- `scripts/vozes3d.py` gera `tempo.json`, a fonte única de tempo (falas, palavras, legendas, itens, pulos, cartão) usada pela cena e pelo som.

## Créditos e licença
Baseado em **lowpoly-reel** de Stochos (github.com/stochosfrance/lowpoly-reel), licença MIT (arquivo `LICENSE`).
Adaptações: vozes pela API da ElevenLabs com linha do tempo automática, personagem configurável, 5 cenários novos
(rua, loja, sala, consultório, home studio), textos em português, render com Metal no Mac e recuperação automática de "Context Lost".
Bibliotecas: three.js (MIT), puppeteer-core (Apache-2.0), fonte Inter (SIL OFL 1.1). Cenários modelados em código, sem modelos 3D de terceiros.
