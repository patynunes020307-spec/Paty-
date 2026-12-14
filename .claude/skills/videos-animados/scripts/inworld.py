"""Voz pela Inworld (inworld.ai): clone de voz GRÁTIS, português do Brasil natural, emoção por frase.

Preço (22/11/2026): clonar é grátis (até 100 vozes). Conta nova tem uns 70 minutos de fala grátis (uns 90 reels
de 45 s). Depois: modelo inworld-tts-2 US$ 25 por milhão de caracteres (reel de 45 s ≈ R$ 0,11), recarga mínima
US$ 10. Uso comercial liberado já no plano grátis. Só clone a voz da própria pessoa (ou com autorização).

Chave: INWORLD_API_KEY em ~/.reel-mascote/.env. No site: Portal > API Keys > criar chave com permissão de ESCRITA
(write, senão o clone é recusado) > copiar a versão "Basic" (um texto longo terminado em = ou ==).
Salvar com: scripts/chaves.py salvar INWORLD_API_KEY <chave>

Código da voz: tem DOIS tracinhos baixos no meio, ex.: upbeat-candle-5740__filipe
(a skill reconhece sozinha que é Inworld; também aceita "inworld:<código>").

Emoção: direção EM INGLÊS entre colchetes antes da frase; vale até a próxima direção. NÃO aparece na tela nem na legenda.
  [say confidently, like telling a friend a secret] Você ainda paga editor? [say playfully] Olha isso.
Sem direção no começo do texto, a skill põe a padrão (INWORLD_DIRECAO no .env). Evite [laugh] e MAIÚSCULAS (vira grito).

falar() devolve PCM 16 bits mono + alinhamento POR LETRA no formato ElevenLabs /with-timestamps
({'characters', 'character_start_times_seconds', 'character_end_times_seconds'}): a Inworld já dá o tempo de
cada letra, então a boca do avatarzinho acerta o formato no meio das palavras.

  python scripts/inworld.py clonar <áudio ou vídeo da pessoa> [nome]  -> corta 30 s, clona e mostra o código da voz
  python scripts/inworld.py listar                                     -> vozes clonadas da conta
  python scripts/inworld.py testar <código da voz> ["texto"]           -> grava teste-voz-inworld.wav na pasta atual
"""
import base64, io, json, os, re, shutil, subprocess, sys, tempfile, urllib.error, urllib.request, wave
from pathlib import Path

API = 'https://api.inworld.ai'
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
VELOCIDADE = 1.0   # a Inworld já fala no ritmo de reel (teste 22/11)
DIRECAO_PADRAO = 'say confidently, like telling a friend a secret'  # aprovada pela Reilla em 22/11
LIMITE = 1900      # a API aceita até 2000 caracteres por pedido; acima disso divide por frase
_TAG = re.compile(r'\[[^\]]*\]')


def e_inworld(voice_id):
    v = str(voice_id or '').strip()
    return v.lower().startswith('inworld:') or ('__' in v and ' ' not in v)


def _id(voice_id):
    v = str(voice_id).strip()
    return v.split(':', 1)[1] if v.lower().startswith('inworld:') else v


def _env(nome):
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


def _chave():
    k = _env('INWORLD_API_KEY')
    if not k:
        sys.exit('Falta a chave INWORLD_API_KEY. Peça ao aluno (inworld.ai > Portal > API Keys > chave com permissão '
                 'de escrita > copiar a versão "Basic") e salve com: scripts/chaves.py salvar INWORLD_API_KEY <chave>')
    k = k.strip()
    return k[6:].strip() if k.lower().startswith('basic ') else k


def _erro(code, txt):
    t = (txt or '')[:300]
    if code in (401, 403):
        return (f'A Inworld recusou a chave ({code}). Confira se copiou a versão "Basic" inteira e se a chave tem '
                f'permissão de ESCRITA (write). Resposta: {t}')
    if code == 402 or 'credit' in t.lower() or 'quota' in t.lower() or 'balance' in t.lower():
        return (f'A Inworld recusou ({code}): acabaram os minutos grátis? Coloque crédito em inworld.ai > Portal > '
                f'Billing (mínimo US$ 10, dá uns 500 reels). Resposta: {t}')
    return f'erro Inworld {code}: {t}'


def _post(caminho, corpo, timeout=300):
    req = urllib.request.Request(API + caminho, json.dumps(corpo).encode(),
                                 {'Authorization': 'Basic ' + _chave(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')
    except urllib.error.URLError:
        if not shutil.which('curl'):  # Python sem certificados (Mac): usa o curl do sistema
            raise
        with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f:
            json.dump(corpo, f); nome = f.name
        out = subprocess.run(['curl', '-s', '-w', '\n%{http_code}', '-X', 'POST', API + caminho,
                              '-H', 'Authorization: Basic ' + _chave(), '-H', 'Content-Type: application/json',
                              '--data-binary', '@' + nome], capture_output=True, text=True).stdout.rsplit('\n', 1)
        os.unlink(nome)
        return int(out[-1] or 0), out[0] if len(out) > 1 else ''


def _get(caminho):
    req = urllib.request.Request(API + caminho, headers={'Authorization': 'Basic ' + _chave()})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, r.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode('utf-8', 'replace')


def _partes(texto):
    """Divide em pedaços de até LIMITE caracteres, cortando em fim de frase e repetindo a direção em vigor."""
    if len(texto) <= LIMITE:
        return [texto]
    frases, partes, atual, direcao = re.split(r'(?<=[.!?…])\s+', texto), [], '', ''
    for fr in frases:
        tags = _TAG.findall(fr)
        if atual and len(atual) + len(fr) + 1 > LIMITE:
            partes.append(atual); atual = (direcao + ' ') if direcao and not fr.lstrip().startswith('[') else ''
        atual = (atual + ' ' + fr).strip() if atual else fr
        if tags:
            direcao = tags[-1]
    if atual:
        partes.append(atual)
    return partes


def _um_pedido(texto, vid, sr):
    corpo = {'text': texto, 'voiceId': vid, 'modelId': _env('INWORLD_MODELO') or 'inworld-tts-2',
             'language': 'pt-BR', 'timestampType': 'CHARACTER', 'applyTextNormalization': 'ON',
             'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': sr,
                             'speakingRate': float(_env('INWORLD_VELOCIDADE') or 1.0)}}
    if corpo['modelId'] == 'inworld-tts-2':
        corpo['deliveryMode'] = _env('INWORLD_ENTREGA') or 'BALANCED'
    code, txt = _post('/tts/v1/voice', corpo)
    if code != 200:
        sys.exit(_erro(code, txt))
    d = json.loads(txt)
    raw = base64.b64decode(d.get('audioContent') or '')
    if not raw:
        sys.exit('A Inworld não devolveu áudio. Confira o código da voz e a chave.')
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w:
            sr = w.getframerate(); pcm = w.readframes(w.getnframes())
    else:
        pcm = raw
    al = (d.get('timestampInfo') or {}).get('characterAlignment') or {}
    return pcm, sr, al.get('characters', []), al.get('characterStartTimeSeconds', []), al.get('characterEndTimeSeconds', [])


def falar(texto, voice_id, sr=44100):
    """-> (pcm_bytes s16le mono, sr, alinhamento por letra no formato ElevenLabs). Direções [..] saem do alinhamento."""
    texto = ' '.join(texto.split())
    if not texto.startswith('['):
        dp = _env('INWORLD_DIRECAO')
        dp = DIRECAO_PADRAO if dp == '' else dp
        if dp and dp.lower() != 'nenhuma':
            texto = f'[{dp}] {texto}'
    vid = _id(voice_id)
    pcm_total, chars, t0s, t1s, desloc = bytearray(), [], [], [], 0.0
    for parte in _partes(texto):
        pcm, sr, cs, a0, a1 = _um_pedido(parte, vid, sr)
        bloco = []
        for c, s, e in zip(cs, a0, a1):
            if not c or (len(c) > 1 and c.startswith('[')):  # direção de emoção e o marcador vazio do fim
                continue
            bloco.append((c, s + desloc, e + desloc))
        while bloco and bloco[0][0].isspace(): bloco.pop(0)
        while bloco and bloco[-1][0].isspace(): bloco.pop()
        if chars and bloco:
            chars.append(' '); t0s.append(t1s[-1]); t1s.append(max(t1s[-1], bloco[0][1]))
        for c, s, e in bloco:
            chars.append(c); t0s.append(s); t1s.append(e)
        pcm_total += pcm; desloc += len(pcm) / 2 / sr
    al = {'characters': chars, 'character_start_times_seconds': t0s, 'character_end_times_seconds': t1s}
    return bytes(pcm_total), sr, al


def gravar_wav(pcm, sr, destino):
    with wave.open(str(destino), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(pcm)
    return destino


def clonar(arquivo, nome='minha voz'):
    """Corta os primeiros 30 s falados, limpa e clona. -> código da voz."""
    ff = shutil.which('ffmpeg')
    if not ff:
        sys.exit('Falta o ffmpeg. Rode: PY scripts/preparar.py')
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / 'ref.wav'
        r = subprocess.run([ff, '-v', 'error', '-y', '-i', str(arquivo), '-vn', '-ac', '1', '-ar', '24000',
                            '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70',
                            '-t', '30', str(wav)], capture_output=True, text=True)
        if r.returncode or not wav.exists():
            sys.exit(f'Não consegui ler o áudio: {r.stderr[:200]}')
        audio = base64.b64encode(wav.read_bytes()).decode()
    corpo = {'displayName': nome, 'languageCode': 'pt-BR', 'voiceSamples': [{'audioData': audio}],
             'audioProcessingConfig': {'removeBackgroundNoise': True}}
    code, txt = _post('/voices/v1/voices:clone', corpo)
    if code != 200:
        sys.exit(_erro(code, txt))
    d = json.loads(txt)
    for s in d.get('audioSamplesValidated') or []:
        for w in (s.get('warnings') or []) + (s.get('errors') or []):
            print('  aviso da Inworld:', w.get('text') or w)
    return d['voice']['voiceId']


def vozes():
    code, txt = _get('/voices/v1/voices')
    if code != 200:
        sys.exit(_erro(code, txt))
    d = json.loads(txt)
    return [v for v in d.get('voices', []) if v.get('source') != 'SYSTEM']


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'clonar':
        vid = clonar(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'minha voz')
        print('voz clonada! código:', vid)
        print('agora rode: PY scripts/voz.py usar', vid)
    elif len(sys.argv) >= 2 and sys.argv[1] == 'listar':
        vs = vozes()
        print('SUAS VOZES NA INWORLD:' if vs else 'Nenhuma voz clonada ainda. Rode: PY scripts/inworld.py clonar <áudio>')
        for v in vs:
            print(f"  {v.get('displayName')}  voice_id={v.get('voiceId')}  ({v.get('languageCode') or v.get('langCode')})")
    elif len(sys.argv) >= 3 and sys.argv[1] == 'testar':
        txt = sys.argv[3] if len(sys.argv) > 3 else 'Oi! Essa é a minha voz na Inworld. Ficou parecida comigo?'
        pcm, sr, al = falar(txt, sys.argv[2])
        print('ok:', gravar_wav(pcm, sr, Path('teste-voz-inworld.wav')).resolve(), f'({len(pcm) / 2 / sr:.1f} s)')
    else:
        print(__doc__)
