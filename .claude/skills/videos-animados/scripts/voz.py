"""Voz própria do mascote (ElevenLabs) e narração com o tempo de cada letra (pro lip sync).

  python scripts/voz.py criar --descricao "Young Brazilian man..." [--amostra "texto em PT"]
      -> mascote/voz/amostra_1..3.mp3 (3 opções). Ouça e escolha.
  python scripts/voz.py salvar 2 --nome "Filipe"
      -> salva a opção 2 na conta ElevenLabs e grava o voice_id em mascote/mascote.json
  python scripts/voz.py listar             (vozes suas na conta ElevenLabs)
  python scripts/voz.py clonar <áudio ou vídeo da pessoa> [--nome "Filipe"]
      -> INWORLD (padrão, grátis): clona a voz com 10 a 30 s de fala e já deixa o mascote usando ela.
  python scripts/voz.py listar --inworld   (vozes clonadas na Inworld)
  python scripts/voz.py usar <voice_id>
      -> usa uma voz que já existe. Reconhece sozinho: INWORLD (código com dois tracinhos baixos, ex.:
         upbeat-candle-5740__filipe), CARTESIA (com tracinhos, ex.: 3a395dce-a282-..., clone só no plano Pro),
         "fish" (Fish Audio) ou ElevenLabs (o resto).
  python scripts/voz.py listar --cartesia  (vozes da conta Cartesia + vozes prontas em português)
  python scripts/voz.py usar fish     -> Fish Audio com a referência de scripts/fish.py referencia <áudio> (emoção com [tags] no roteiro)
  python scripts/voz.py falar reels/01-teste
      -> lê reels/01-teste/roteiro.txt, gera a narração (eleven_multilingual_v2 + timestamps; --modelo eleven_v3 opcional), acelera (velocidade do mascote.json)
         e grava: reels/01-teste/assets/voz.mp3, work/voz.raw (PCM 24 kHz), work/align.json, work/words.json

Regras (vieram de erro real):
- Mascote nunca fala com a voz do dono: voz própria por Voice Design.
- Padrão eleven_multilingual_v2 (v3 com voz clonada saiu com sotaque estrangeiro, 09/11). stability 0.5, /with-timestamps.
- Sotaque: prefixo em PT no texto (ex.: "[sotaque gaúcho, s sem chiado]"), configurado em mascote.json -> "sotaque".
  Prefixo em inglês funcionou pior.
- Velocidade 1.4x por padrão (ffmpeg atempo); os tempos do alinhamento são divididos pelo mesmo fator.
- Grafia fonética só no roteiro falado (ex.: "Ráipit"); na tela, grafia real.
"""
import argparse, base64, json, re, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comum import MASCOTE, chave, cfg, salvar_cfg, exe, pasta_reel, rodar
import voz_externa as cartesia
import cartesia as cartesia_api
import inworld as inworld_api

import requests

API = 'https://api.elevenlabs.io/v1'
AMOSTRA = ('Ó... olha só isso aqui. [laughs] Eu achei que ia dar trabalho, mas levou dois minutos. '
           'Se você acha que não tem tempo pra fazer conteúdo... [sighs] tem sim, cara. '
           'Abre, cola o texto e deixa que eu falo por ti. Simples assim, né?')
VOZ = MASCOTE / 'voz'


def H():
    return {'xi-api-key': chave('ELEVENLABS_API_KEY')}


def criar(a):
    VOZ.mkdir(parents=True, exist_ok=True)
    r = requests.post(f'{API}/text-to-voice/design', headers=H(), timeout=300,
                      json={'voice_description': a.descricao, 'model_id': 'eleven_ttv_v3',
                            'text': a.amostra or AMOSTRA, 'guidance_scale': 5, 'loudness': 0.5})
    if r.status_code != 200:
        sys.exit(f'erro {r.status_code}: {r.text[:400]}')
    ids = []
    for i, p in enumerate(r.json().get('previews', []), 1):
        (VOZ / f'amostra_{i}.mp3').write_bytes(base64.b64decode(p['audio_base_64']))
        ids.append(p['generated_voice_id'])
        print(f'opção {i}: mascote/voz/amostra_{i}.mp3')
    (VOZ / 'opcoes.json').write_text(json.dumps({'descricao': a.descricao, 'ids': ids}, ensure_ascii=False, indent=2))
    print('Ouça as amostras e rode: python scripts/voz.py salvar N --nome "NomeDoMascote"')


def salvar(a):
    op = json.loads((VOZ / 'opcoes.json').read_text())
    r = requests.post(f'{API}/text-to-voice', headers=H(), timeout=120,
                      json={'voice_name': a.nome, 'voice_description': op['descricao'],
                            'generated_voice_id': op['ids'][a.n - 1]})
    if r.status_code != 200:
        sys.exit(f'erro {r.status_code}: {r.text[:400]}')
    vid = r.json()['voice_id']
    c = cfg(); c['voice_id'] = vid; c['voz_descricao'] = op['descricao']; salvar_cfg(c)
    print('voz salva:', vid)


def clonar(a):
    vid = inworld_api.clonar(a.arquivo, a.nome or 'minha voz')
    c = cfg(); c['voice_id'] = vid; salvar_cfg(c)
    print('voz clonada na Inworld e já em uso:', vid)


def listar(a):
    if a.inworld:
        for v in inworld_api.vozes(): print(f"{v.get('displayName')}  (clonada na Inworld)  voice_id={v.get('voiceId')}")
        print('Mostre a lista para a pessoa escolher e rode: voz.py usar <voice_id>'); return
    if a.cartesia:
        minhas, prontas = cartesia_api.vozes()
        for v in minhas: print(f"{v['name']}  (clonada na Cartesia)  voice_id={v['id']}")
        for v in prontas: print(f"{v['name']}  (pronta, Cartesia, português)  voice_id={v['id']}")
        print('Mostre a lista para a pessoa escolher e rode: voz.py usar <voice_id>'); return
    r = requests.get(f'{API}/voices', headers=H(), timeout=60)
    if r.status_code != 200:
        sys.exit(f'erro {r.status_code}: {r.text[:400]}')
    tipos = {'cloned': 'clonada', 'professional': 'clone profissional', 'generated': 'criada por descrição'}
    vs = [v for v in r.json().get('voices', []) if v.get('category') in tipos]
    if not vs:
        print('Nenhuma voz sua na conta (clonada ou criada). Crie uma: voz.py criar --descricao "..."')
    for v in vs:
        print(f"{v['name']}  ({tipos[v['category']]})  voice_id={v['voice_id']}")
    print('Mostre a lista para a pessoa escolher e rode: voz.py usar <voice_id>')


def usar(a):
    c = cfg(); c['voice_id'] = a.voice_id.strip(); salvar_cfg(c)
    print('ok, voz', c['voice_id'], f"({cartesia.nome(c['voice_id'])})")


def falar(a):
    c = cfg()
    if not c.get('voice_id'):
        sys.exit('Mascote sem voz. Rode antes: python scripts/voz.py criar ... e salvar.')
    R = pasta_reel(a.reel)
    W = R / 'work'; W.mkdir(parents=True, exist_ok=True); (R / 'assets').mkdir(exist_ok=True)
    texto = (R / 'roteiro.txt').read_text(encoding='utf-8').strip()
    modelo = a.modelo or c.get('modelo', 'eleven_multilingual_v2')
    if cartesia.e_externa(c['voice_id']):
        # Inworld, Fish Audio ou Cartesia (voz_externa.py): o tempo de cada letra já vem pronto
        F = float(a.velocidade or c.get('velocidade_cartesia', cartesia.VELOCIDADE))
        pcm, sr, al = cartesia.falar(texto, c['voice_id'])
        cartesia.gravar_wav(pcm, sr, W / 'voz_original.wav')
        original = W / 'voz_original.wav'
    elif modelo == 'eleven_v3':
        # v3 aceita tags ([laughs]) e prefixo de sotaque; sem language_code puxa sotaque estrangeiro
        sot = (a.sotaque if a.sotaque is not None else c.get('sotaque', '')).strip()
        txt = (sot + ' ' + texto).strip() if sot else texto
        F = float(a.velocidade or c.get('velocidade', 1.4))
        corpo = {'text': txt, 'model_id': 'eleven_v3', 'language_code': 'pt', 'voice_settings': {'stability': 0.5}}
    else:
        # padrão: multilingual_v2 = português sem sotaque com voz clonada (testado 09/11). Tags [ ] saem do texto.
        txt = ' '.join(re.sub(r'\[[^\]]*\]', ' ', texto).split())
        F = float(a.velocidade or c.get('velocidade_v2', 1.1))
        corpo = {'text': txt, 'model_id': modelo, 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8}}
    if not cartesia.e_externa(c['voice_id']):
        r = requests.post(f'{API}/text-to-speech/{c["voice_id"]}/with-timestamps', headers=H(), timeout=300, json=corpo)
        if r.status_code != 200:
            sys.exit(f'erro {r.status_code}: {r.text[:400]}')
        j = r.json()
        (W / 'voz_original.mp3').write_bytes(base64.b64decode(j['audio_base64']))
        al = j['alignment']; original = W / 'voz_original.mp3'
    ff = exe('ffmpeg')
    rodar([ff, '-y', '-loglevel', 'error', '-i', original, '-filter:a', f'atempo={F}',
           '-ac', '1', '-ar', '24000', '-f', 's16le', W / 'voz.raw'])
    rodar([ff, '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', W / 'voz.raw',
           '-c:a', 'libmp3lame', '-b:a', '192k', R / 'assets' / 'voz.mp3'])
    # alinhamento já no tempo acelerado, sem as tags [ ... ]
    chars = []; depth = 0
    for ch, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if ch == '[': depth += 1; continue
        if ch == ']': depth -= 1; continue
        if depth: continue
        chars.append([ch, round(s / F, 4), round(e / F, 4)])
    (W / 'align.json').write_text(json.dumps(chars, ensure_ascii=False))
    words = []; cur = ''; t0 = t1 = None
    for ch, s, e in chars:
        if ch.isspace():
            if cur: words.append({'w': cur, 's': round(t0, 3), 'e': round(t1, 3)}); cur = ''
            continue
        if not cur: t0 = s
        cur += ch; t1 = e
    if cur: words.append({'w': cur, 's': round(t0, 3), 'e': round(t1, 3)})
    (W / 'words.json').write_text(json.dumps(words, ensure_ascii=False, indent=0))
    dur = words[-1]['e'] if words else 0
    print(f'ok: {len(words)} palavras, {dur:.1f} s falados (velocidade {F}x) -> {R / "assets" / "voz.mp3"}')
    if dur > 50:
        print('AVISO: passou de 50 s. Reel bom fica entre 20 e 45 s: corte o roteiro.')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='cmd', required=True)
    x = sp.add_parser('criar'); x.add_argument('--descricao', required=True); x.add_argument('--amostra')
    x = sp.add_parser('salvar'); x.add_argument('n', type=int); x.add_argument('--nome', required=True)
    x = sp.add_parser('listar'); x.add_argument('--cartesia', action='store_true'); x.add_argument('--inworld', action='store_true')
    x = sp.add_parser('clonar'); x.add_argument('arquivo'); x.add_argument('--nome')
    x = sp.add_parser('usar'); x.add_argument('voice_id')
    x = sp.add_parser('falar'); x.add_argument('reel'); x.add_argument('--velocidade'); x.add_argument('--sotaque'); x.add_argument('--modelo')
    a = ap.parse_args()
    {'criar': criar, 'salvar': salvar, 'clonar': clonar, 'listar': listar, 'usar': usar, 'falar': falar}[a.cmd](a)
