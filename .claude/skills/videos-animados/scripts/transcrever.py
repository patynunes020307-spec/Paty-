"""Transcreve um áudio/vídeo (reel de referência ou a narração gerada, pra conferir palavra por palavra).

  python scripts/transcrever.py referencias/ref.mp4            -> usa o Speech-to-Text da ElevenLabs (mesma chave, sem conta nova)
  python scripts/transcrever.py reels/01-teste/assets/voz.mp3
  python scripts/transcrever.py referencias/ref.mp4 --local    -> sem chave: modelo Whisper local do HyperFrames (baixa ~490 MB na 1ª vez, ~1 min)

Saída: texto com o tempo de cada trecho, e o .txt ao lado do arquivo.
"""
import argparse, json, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comum import RAIZ, HYPERFRAMES, chave, exe, rodar

import requests


def eleven(arq):
    k = chave('ELEVENLABS_API_KEY')
    for modelo in ('scribe_v2', 'scribe_v1'):
        with open(arq, 'rb') as f:
            r = requests.post('https://api.elevenlabs.io/v1/speech-to-text', headers={'xi-api-key': k},
                              files={'file': (arq.name, f)}, data={'model_id': modelo, 'language_code': 'por'}, timeout=600)
        if r.status_code == 200:
            return r.json()
        print(modelo, r.status_code, r.text[:200], flush=True)
        if 'missing_permissions' in r.text:
            sys.exit('A chave da ElevenLabs foi criada sem a permissão "Speech to Text". Crie outra chave com essa permissão '
                     '(ou com acesso total) e troque no .env, ou use --local.')
    sys.exit('Transcrição falhou. Tente com --local.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('arquivo'); ap.add_argument('--local', action='store_true')
    a = ap.parse_args()
    arq = Path(a.arquivo)
    if not arq.is_absolute(): arq = (RAIZ / arq).resolve()
    if a.local:
        wav = arq.with_suffix('.16k.wav')
        rodar([exe('ffmpeg'), '-y', '-loglevel', 'error', '-i', arq, '-ac', '1', '-ar', '16000', wav])
        r = subprocess.run([exe('npx'), '--yes', HYPERFRAMES, 'transcribe', str(wav), '-l', 'pt', '--json'],
                           cwd=arq.parent, capture_output=True, text=True, encoding='utf-8', errors='replace')
        wav.unlink(missing_ok=True)
        tj = arq.parent / 'transcript.json'
        if not tj.exists():
            sys.exit('Transcrição local falhou:\n' + (r.stdout + r.stderr)[-1500:])
        ws = json.loads(tj.read_text(encoding='utf-8'))
        ws = ws.get('words', ws) if isinstance(ws, dict) else ws
        tj.rename(arq.with_suffix('.words.json'))
        j = {'text': ' '.join(w.get('text', '') for w in ws),
             'words': [{'type': 'word', 'text': ' ' + w.get('text', ''), 'start': w.get('start', 0), 'end': w.get('end', 0)} for w in ws]}
    else:
        j = eleven(arq)
    texto = j.get('text', '').strip()
    print(texto)
    # trechos de ~5 s com tempo, pra montar cenas
    linhas, ini, buf = [], None, []
    for w in j.get('words', []):
        if w.get('type') != 'word':
            if buf: buf.append(w.get('text', ''))
            continue
        if ini is None: ini = w['start']
        buf.append(w['text'])
        if w['end'] - ini > 5 or w['text'].endswith(('.', '?', '!')):
            linhas.append(f'{ini:6.1f}-{w["end"]:6.1f}  {"".join(buf).strip()}'); ini, buf = None, []
    if buf: linhas.append(f'{ini or 0:6.1f}-      ...  {"".join(buf).strip()}')
    out = arq.with_suffix('.transcricao.txt')
    out.write_text(texto + '\n\n' + '\n'.join(linhas), encoding='utf-8')
    print('\n'.join(linhas)); print('salvo:', out)


if __name__ == '__main__':
    main()
