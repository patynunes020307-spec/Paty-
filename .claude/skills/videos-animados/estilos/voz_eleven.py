"""Narração dos "Estilos de cinema" com a voz do aluno no ElevenLabs (substitui core/tts/tts.py + asr_check.py da Lemo-Opuscar).

  PY SKILL/estilos/voz_eleven.py <projeto>/lines.json <projeto>/voices [--voz <voice_id>] [--velocidade 1.05]

lines.json = [{"id": "l01", "text": "texto falado (grafia fonética: Clód, Chat gepetê)", "legenda": "como aparece na tela (Claude, ChatGPT)"}, ...]
Grava, no mesmo formato da Lemo:
  voices/<id>.wav   (24 kHz mono, silêncio do começo e do fim cortado)
  voices/dur.json   {id: segundos}
  voices/words.json {id: [[palavra, início, fim], ...]}  (tempos dentro do próprio .wav, grafia falada)
  voices/legenda.json igual ao words.json, mas com as palavras do campo "legenda" (grafia da tela) quando a contagem bate
Voz: --voz, senão o voice_id de Documentos/Mascote/mascote/mascote.json (o mesmo do avatarzinho).
Modelo eleven_multilingual_v2 (português sem sotaque).
Voz da INWORLD (código com dois tracinhos baixos, ex.: upbeat-candle-5740__filipe): sai pela Inworld, chave INWORLD_API_KEY
(Cartesia com tracinhos e Fish também); a velocidade vira atempo do ffmpeg. Ver SKILL/scripts/voz_externa.py. Linha que já existe e não mudou não é refeita (gasta crédito só no que mudou).
"""
import argparse, base64, hashlib, json, os, sys, wave
from pathlib import Path
AQUI = os.getcwd()  # comum.py muda a pasta atual ao ser importado
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'scripts'))
from comum import chave, cfg, exe  # noqa: E402
import voz_externa as cartesia  # noqa: E402

import requests

API = 'https://api.elevenlabs.io/v1'
SR = 24000


def alinhar(ws, tela):
    """Palavras da tela com os tempos da fala: iguais ficam com o próprio tempo; trechos trocados
    (Clód -> Claude, Chat gepetê -> ChatGPT) dividem o tempo do trecho falado."""
    import difflib, unicodedata
    n = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if c.isalnum())
    sm = difflib.SequenceMatcher(a=[n(w[0]) for w in ws], b=[n(w) for w in tela], autojunk=False)
    out = []
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if b1 == b0: continue
        if op == 'equal':
            out += [[tela[b0 + i], ws[a0 + i][1], ws[a0 + i][2]] for i in range(b1 - b0)]; continue
        if a1 > a0: ini, fim = ws[a0][1], ws[a1 - 1][2]
        else:
            ini = out[-1][2] if out else (ws[0][1] if ws else 0.0); fim = ini
        passo = (fim - ini) / (b1 - b0)
        for i, w in enumerate(tela[b0:b1]):
            out.append([w, round(ini + i * passo, 3), round(ini + (i + 1) * passo, 3)])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('lines'); ap.add_argument('saida')
    ap.add_argument('--voz'); ap.add_argument('--velocidade', type=float, default=None)
    ap.add_argument('--refazer', action='store_true')
    a = ap.parse_args()
    linhas = json.loads(Path(AQUI, a.lines).read_text(encoding='utf-8'))
    voz = a.voz
    if not voz:
        try: voz = cfg().get('voice_id')
        except Exception: voz = None
    if not voz:
        sys.exit('Sem voz: passe --voz <voice_id> (liste com: PY SKILL/scripts/voz.py listar).')
    car = cartesia.e_externa(voz)
    k = None if car else chave('ELEVENLABS_API_KEY')
    if a.velocidade is None:
        a.velocidade = cartesia.VELOCIDADE if car else 1.05
    out = Path(AQUI, a.saida); out.mkdir(parents=True, exist_ok=True)
    cache_f = out / '.cache.json'
    cache = json.loads(cache_f.read_text()) if cache_f.exists() else {}
    dur, words = {}, {}
    total = sum(len(L['text']) for L in linhas)
    print(f'{len(linhas)} falas, {total} caracteres (≈ {total} créditos ElevenLabs se tudo for novo)')
    for L in linhas:
        lid, txt = L['id'], L['text'].strip()
        assinatura = hashlib.md5(f'{voz}|{a.velocidade}|{txt}'.encode()).hexdigest()
        wav = out / f'{lid}.wav'
        if not a.refazer and cache.get(lid, {}).get('sig') == assinatura and wav.exists():
            dur[lid] = cache[lid]['dur']; words[lid] = cache[lid]['words']; print('igual', lid); continue
        if car:
            pcm, _, al = cartesia.falar(txt, voz, sr=SR)
            F = a.velocidade
            if abs(F - 1) > 0.001:
                import subprocess
                pcm = subprocess.run([exe('ffmpeg'), '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', 'pipe:0',
                                      '-filter:a', f'atempo={F}', '-f', 's16le', '-ar', str(SR), '-ac', '1', 'pipe:1'],
                                     input=pcm, capture_output=True, check=True).stdout
                al = {kk: (vv if kk == 'characters' else [t / F for t in vv]) for kk, vv in al.items()}
        else:
            r = requests.post(f'{API}/text-to-speech/{voz}/with-timestamps?output_format=pcm_24000',
                              headers={'xi-api-key': k}, timeout=300,
                              json={'text': txt, 'model_id': 'eleven_multilingual_v2',
                                    'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8, 'speed': a.velocidade}})
            if r.status_code != 200:
                sys.exit(f'erro {r.status_code} na fala {lid}: {r.text[:300]}')
            j = r.json()
            pcm = base64.b64decode(j['audio_base64'])
            al = j['alignment']
        n = len(pcm) // 2
        amost = [int.from_bytes(pcm[i * 2:i * 2 + 2], 'little', signed=True) for i in range(n)]
        pico = max((abs(x) for x in amost), default=0)
        lim = pico * 0.02
        ini = next((i for i, x in enumerate(amost) if abs(x) > lim), 0)
        fim = n - next((i for i, x in enumerate(reversed(amost)) if abs(x) > lim), 0)
        ini = max(0, ini - int(0.03 * SR)); fim = min(n, fim + int(0.08 * SR))
        with wave.open(str(wav), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm[ini * 2:fim * 2])
        corte = ini / SR
        ws = []; cur = ''; t0 = t1 = None
        for ch, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
            if ch.isspace():
                if cur: ws.append([cur, max(0.0, round(t0 - corte, 3)), round(t1 - corte, 3)]); cur = ''
                continue
            if not cur: t0 = s
            cur += ch; t1 = e
        if cur: ws.append([cur, max(0.0, round(t0 - corte, 3)), round(t1 - corte, 3)])
        dur[lid] = round((fim - ini) / SR, 3); words[lid] = ws
        cache[lid] = {'sig': assinatura, 'dur': dur[lid], 'words': ws}
        print(lid, dur[lid], txt)
    (out / 'dur.json').write_text(json.dumps(dur, indent=1))
    (out / 'words.json').write_text(json.dumps(words, ensure_ascii=False, indent=0))
    leg = {}
    for L in linhas:
        ws = words.get(L['id'], []); tela = (L.get('legenda') or '').split()
        leg[L['id']] = alinhar(ws, tela) if tela else ws
    (out / 'legenda.json').write_text(json.dumps(leg, ensure_ascii=False, indent=0))
    cache_f.write_text(json.dumps(cache, ensure_ascii=False))
    print(f'ok: {sum(dur.values()):.1f} s de fala em {out}')


if __name__ == '__main__':
    main()
