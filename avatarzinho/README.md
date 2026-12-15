# Avatarzinho da Paty (skill videos-animados)

Personagem pixel art da Paty criada em 15/12/2026 com a skill `.claude/skills/videos-animados` (modo avatarzinho, caminho Gemini grátis).

## O que está aqui
- `paty/entrada/` — as 10 imagens geradas no Gemini (fonte de tudo). Ordem: 01 cabeça, 02–05 poses, 06 folha de bocas, 07–10 expressões (piscar, feliz, sério, surpresa).
- `paty/mascote.json` — configuração (nome, fundo, poses). O `voice_id` fica vazio de propósito: a voz está na Inworld.
- `paty/PROMPTS-GEMINI.txt` — os prompts usados (roupa: blazer preto + blusa marrom + brincos dourados).
- `paty/foto.jpg` — foto de referência. `paty/*.png` — grades para conferir.
- `reels/01-ia-no-dia-a-dia/` — roteiro e cenas do 1º reel ("como eu uso IA no dia a dia").

As poses, bocas e expressões prontas (~80 MB) NÃO estão no git: são regeneradas em ~1 min a partir de `entrada/`.

## Restaurar numa sessão nova
```bash
python3 .claude/skills/videos-animados/scripts/preparar.py
mkdir -p ~/Documents/Mascote/mascote/entrada
cp avatarzinho/paty/entrada/* ~/Documents/Mascote/mascote/entrada/
cp avatarzinho/paty/mascote.json ~/Documents/Mascote/mascote/
cd ~/Documents/Mascote
# as expressões são identificadas pela data do arquivo: manter a ordem 01..10
i=0; for f in $(ls mascote/entrada/* | sort); do i=$((i+1)); touch -d "2026-12-15 01:00:$(printf %02d $i)" $f; done
~/.reel-mascote/venv/bin/python <repo>/.claude/skills/videos-animados/scripts/folha.py montar $(ls -d mascote/entrada/* | sort)
~/.reel-mascote/venv/bin/python <repo>/.claude/skills/videos-animados/scripts/voz.py usar jolly-rose-3932__paty_nunes
```

## Voz
Voz clonada na Inworld: `jolly-rose-3932__paty_nunes` (workspace jolly-rose-3932). A gravação usada no clone não está no git.
A chave da Inworld fica como credencial de rede do ambiente (api.inworld.ai, tipo basic: usuário = Key, senha = Secret);
os scripts precisam de um valor qualquer em `INWORLD_API_KEY` no `~/.reel-mascote/.env`, que o proxy substitui.
Voz clonada da Vivi na Inworld (15/12/2026, com autorização dela, confirmada pela Paty): `jolly-rose-3932__vivi_-_impactar`.
Fonte: áudio de WhatsApp de 29/09/2026 (fala com casal sobre fornecedores, primeiros 30 s); o áudio não está no git.
Uso aprovado pela Paty em 15/12/2026 e registrado no Guia de Publicações (mesmas condições da voz da Paty, peça a peça).
Pronúncia: nos roteiros, escrever o nome como "Viví" (com acento); escrito "Vivi" a voz fala "Vive". Testado e aprovado pela Paty em 15/12/2026.
Ao chamar a CTA, escrever "Comenta a palavra IA" (sem "a palavra", a voz junta e sai "comenta aí a").
