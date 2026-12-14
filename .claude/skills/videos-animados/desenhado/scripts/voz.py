"""Narração do modo DESENHADO pela API do ElevenLabs (sem o conector do Claude).

  PY scripts/voz.py <pasta do reel> [--voz VOICE_ID] [--modelo eleven_multilingual_v2] [--velocidade 1.1] [--refazer]

Lê   <reel>/voice/script.json  (formato do animate, com 2 campos a mais opcionais):
       { "lead": 0.6, "tail": 1.2, "lang": "pt", "voice_id": "...",
         "lines": [ { "id": "gancho", "text": "Como aparece na legenda.", "fala": "Como a voz deve ler (opcional).", "after": 0.35 }, ... ] }
       "fala" = grafia fonética só pra voz (ex.: "Clód Code"); a tela continua usando "text".
Gera  <reel>/voice/<id>.mp3            (uma fala por linha, como o animate espera)
      <reel>/voice/<id>.timing.json    (o tempo de cada palavra, vindo do ElevenLabs /with-timestamps)
e roda  node animate/tools/voice.mjs <reel>  ->  voice/voice.wav + voice.json (o VOICE que o build injeta).

Linha que não mudou (mesmo texto, voz, modelo e velocidade) não é gerada de novo: não gasta crédito.
A voz sai, em ordem: --voz, "voice_id" do script.json, voice_id do ~/Documents/Mascote/mascote/mascote.json.
A chave vem de ~/.reel-mascote/.env (ELEVENLABS_API_KEY). Nunca imprime a chave.
Voz da INWORLD (código com dois tracinhos baixos, ex.: upbeat-candle-5740__filipe): a fala sai pela Inworld (clone
grátis), chave INWORLD_API_KEY. Cartesia (com tracinhos) e Fish também. A velocidade vira atempo do ffmpeg. Ver SKILL/scripts/voz_externa.py.
Custo: ~1 crédito por caractere (eleven_multilingual_v2). O script mostra o total antes de gerar.
"""
import functools
import argparse, base64, hashlib, json, os, shutil, subprocess, sys
from pathlib import Path

import requests

print = functools.partial(print, flush=True)
AQUI = Path(__file__).resolve().parent
MODO = AQUI.parent
ANIMATE = MODO / 'animate'
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
RAIZ = Path(os.environ.get('MASCOTE_PASTA') or os.path.expanduser('~/Documents/Mascote'))
API = 'https://api.elevenlabs.io/v1'
sys.path.insert(0, str(MODO.parent / 'scripts'))
import voz_externa as cartesia  # noqa: E402
WIN = os.name == 'nt'

# cópias portáteis do preparar.py (node, ffmpeg) entram na frente do PATH, igual ao modo avatarzinho
_F = DADOS / 'ferramentas'
os.environ['PATH'] = os.pathsep.join([str(_F / 'bin'), str(_F / 'node' / ('' if WIN else 'bin'))]) + os.pathsep + os.environ.get('PATH', '')


def env(nome):
    if os.environ.get(nome):
        return os.environ[nome]
    f = DADOS / '.env'
    if f.exists():
        for ln in f.read_text(encoding='utf-8').splitlines():
            ln = ln.strip()
            if ln and not ln.startswith('#') and '=' in ln:
                k, v = ln.split('=', 1)
                if k.strip() == nome:
                    return v.strip().strip('"').strip("'")
    return ''


def voz_padrao():
    f = RAIZ / 'mascote' / 'mascote.json'
    if f.exists():
        try:
            return json.loads(f.read_text(encoding='utf-8')).get('voice_id', '')
        except Exception:
            return ''
    return ''


def palavras(texto, chars, t0s, t1s):
    """Junta o alinhamento por caractere em palavras (separadas por espaço)."""
    out, cur, a, b = [], '', None, None
    for ch, s, e in zip(chars, t0s, t1s):
        if ch.isspace():
            if cur:
                out.append({'w': cur, 't0': round(a, 3), 't1': round(b, 3)})
            cur = ''
            continue
        if not cur:
            a = s
        cur += ch
        b = e
    if cur:
        out.append({'w': cur, 't0': round(a, 3), 't1': round(b, 3)})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('reel')
    ap.add_argument('--voz')
    ap.add_argument('--modelo', default='eleven_multilingual_v2')
    ap.add_argument('--velocidade', type=float, default=None, help='0.7 a 1.2 (padrão 1.1, ritmo de reel)')
    ap.add_argument('--refazer', action='store_true', help='gera todas as linhas de novo')
    ap.add_argument('--so-audio', action='store_true', help='não roda o voice.mjs no fim')
    a = ap.parse_args()

    R = Path(a.reel).expanduser().resolve()
    V = R / 'voice'
    sj = V / 'script.json'
    if not sj.exists():
        sys.exit(f'Não achei {sj}. Escreva o roteiro aprovado nele primeiro (ver MODO.md, passo 4).')
    S = json.loads(sj.read_text(encoding='utf-8'))
    vid = a.voz or S.get('voice_id') or voz_padrao()
    if not vid:
        sys.exit('Sem voz: passe --voz <voice_id> ou ponha "voice_id" no script.json.')
    car = cartesia.e_externa(vid)
    if car:
        a.modelo = 'cartesia'
    key = env('ELEVENLABS_API_KEY')
    if not key and not car:
        sys.exit('Falta a chave ELEVENLABS_API_KEY em ~/.reel-mascote/.env (ver MODO.md, passo 1).')
    vel = a.velocidade if a.velocidade is not None else float(S.get('velocidade_cartesia' if car else 'velocidade', cartesia.VELOCIDADE if car else 1.1))
    vel = max(0.7, min(1.2, vel))
    S['voice_id'] = vid
    S['velocidade_cartesia' if car else 'velocidade'] = vel

    linhas = S['lines']
    fazer, total = [], 0
    for i, L in enumerate(linhas):
        L.setdefault('id', f'l{i + 1}')
        fala = (L.get('fala') or L['text']).strip()
        h = hashlib.sha1(json.dumps([fala, vid, a.modelo, vel], ensure_ascii=False).encode()).hexdigest()[:12]
        mp3, tj = V / f"{L['id']}.mp3", V / f"{L['id']}.timing.json"
        velho = json.loads(tj.read_text(encoding='utf-8')).get('hash') if tj.exists() else None
        if a.refazer or not mp3.exists() or velho != h:
            fazer.append((i, L, fala, h))
            total += len(fala)
    print(f'{len(linhas)} linhas, {len(fazer)} pra gerar, ~{total} créditos (voz {vid[:6]}..., {a.modelo}, velocidade {vel})')

    for i, L, fala, h in fazer:
        if car:
            V.mkdir(parents=True, exist_ok=True)
            pcm, sr, al = cartesia.falar(fala, vid)
            bruto = V / f"{L['id']}.orig.wav"
            cartesia.gravar_wav(pcm, sr, bruto)
            r = subprocess.run([shutil.which('ffmpeg') or 'ffmpeg', '-y', '-loglevel', 'error', '-i', str(bruto),
                                '-filter:a', f'atempo={vel}', '-ar', '44100', '-b:a', '128k', str(V / f"{L['id']}.mp3")])
            if r.returncode != 0:
                sys.exit('ffmpeg falhou ao acelerar a voz da Cartesia. Rode: PY scripts/preparar.py')
            bruto.unlink(missing_ok=True)
            ws = palavras(fala, al['characters'], [t / vel for t in al['character_start_times_seconds']],
                          [t / vel for t in al['character_end_times_seconds']])
            (V / f"{L['id']}.timing.json").write_text(json.dumps({'hash': h, 'fala': fala, 'words': ws}, ensure_ascii=False, indent=1), encoding='utf-8')
            print(f"  {L['id']:<10} {ws[-1]['t1'] if ws else 0:5.2f}s  {fala}  ({cartesia.nome(vid)})")
            continue
        ant = ' '.join((x.get('fala') or x['text']) for x in linhas[max(0, i - 2):i])
        dep = ' '.join((x.get('fala') or x['text']) for x in linhas[i + 1:i + 2])
        body = {'text': fala, 'model_id': a.modelo,
                'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.0, 'use_speaker_boost': True, 'speed': vel}}
        if ant:
            body['previous_text'] = ant
        if dep:
            body['next_text'] = dep
        r = requests.post(f'{API}/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128',
                          headers={'xi-api-key': key, 'Content-Type': 'application/json'}, json=body, timeout=300)
        if r.status_code != 200:
            sys.exit(f"ElevenLabs respondeu {r.status_code} na linha {L['id']}: {r.text[:300]}")
        j = r.json()
        al = j.get('alignment') or j.get('normalized_alignment')
        V.mkdir(parents=True, exist_ok=True)
        (V / f"{L['id']}.mp3").write_bytes(base64.b64decode(j['audio_base64']))
        ws = palavras(fala, al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds'])
        (V / f"{L['id']}.timing.json").write_text(json.dumps({'hash': h, 'fala': fala, 'words': ws}, ensure_ascii=False, indent=1), encoding='utf-8')
        print(f"  {L['id']:<10} {ws[-1]['t1'] if ws else 0:5.2f}s  {fala}")

    for L in linhas:
        L['file'] = f"{L['id']}.mp3"
    sj.write_text(json.dumps(S, ensure_ascii=False, indent=1), encoding='utf-8')

    if a.so_audio:
        return
    node = shutil.which('node')
    if not node:
        sys.exit('Não achei o Node. Rode: PY scripts/preparar.py')
    env2 = dict(os.environ, PYTHON=sys.executable)
    r = subprocess.run([node, str(ANIMATE / 'tools' / 'voice.mjs'), str(R)], env=env2)
    if r.returncode != 0:
        sys.exit('voice.mjs falhou (veja a mensagem acima).')
    vj = json.loads((R / 'voice.json').read_text(encoding='utf-8'))
    d = vj['duration']
    print(f'ok: {d:.1f} s no total. Agora rode o build (MODO.md, passo 6).')
    if d > 47:
        print('AVISO: passou de 45 s. Reel bom fica entre 20 e 45 s: corte o roteiro.')


if __name__ == '__main__':
    main()
