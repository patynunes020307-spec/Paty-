"""Voz pela Fish Audio (fish.audio): clone com 20 a 30 s da voz do aluno, emoção por marcações no texto, barata.

Preço (11/11/2026): modelo s2.1-pro-free GRÁTIS até 30/11/2026 (sem garantia, pode dar tempo esgotado);
drama-3 e s2.1-pro pagos por uso, ~US$ 15 por milhão de caracteres (reel de 45 s ≈ R$ 0,07). Conta nova ganha US$ 1.
Chave: FISH_API_KEY em ~/.reel-mascote/.env (fish.audio > Desenvolvedor > Criar chave de API).

O clone NÃO fica salvo no site (no plano grátis as vozes salvas são públicas): a skill guarda o áudio de referência
no computador do aluno e manda junto em cada pedido.
  mascote/voz/referencia_fish.wav  + referencia_fish.txt (o que foi dito nele)

voice_id na skill:
  "fish"          -> usa a referência guardada (o normal)
  "fish:<id>"     -> usa uma voz salva na Fish Audio (reference_id da biblioteca dela)

Marcações de emoção entram no texto entre colchetes e NÃO aparecem na tela nem na legenda:
  [excited] Esse reel custou menos de cinco reais! [laughs] [teasing] Enquanto você trava... eu já postei.
O drama-3 aceita direção em frase livre: [smiling, telling a friend a secret that works].

A Fish não devolve o tempo das palavras: a fala gerada é transcrita no próprio computador (Whisper do HyperFrames)
e casada com o roteiro. falar() devolve PCM 16 bits mono + alinhamento por letra no formato ElevenLabs,
igual ao cartesia.py, então o resto da skill (boca, legenda, cortes) não muda.

  python scripts/fish.py referencia <áudio ou vídeo da pessoa>   -> prepara a referência (corta 30 s, limpa, transcreve)
  python scripts/fish.py testar ["texto"]                        -> grava teste-voz-fish.wav na pasta atual
"""
import difflib, io, json, os, re, shutil, subprocess, sys, tempfile, time, unicodedata, wave
from pathlib import Path

API = 'https://api.fish.audio/v1/tts'
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
RAIZ = Path(os.environ.get('MASCOTE_PASTA') or os.path.expanduser('~/Documents/Mascote'))
REF_WAV = RAIZ / 'mascote' / 'voz' / 'referencia_fish.wav'
REF_TXT = REF_WAV.with_suffix('.txt')
HYPERFRAMES = 'hyperframes@0.8.217'
WIN = os.name == 'nt'
_F = DADOS / 'ferramentas'
os.environ['PATH'] = os.pathsep.join([str(_F / 'bin'), str(_F / 'node' / ('' if WIN else 'bin'))]) + os.pathsep + os.environ.get('PATH', '')


def e_fish(voice_id):
    return str(voice_id or '').strip().lower().startswith('fish')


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


def _exe(nome):
    p = shutil.which(nome)
    if not p:
        sys.exit(f'Não achei o programa "{nome}". Rode: python scripts/preparar.py')
    return p


def _msgpack():
    try:
        import msgpack
    except ImportError:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'msgpack'], check=True)
        import msgpack
    return msgpack


def sem_marcacoes(texto):
    return ' '.join(re.sub(r'\[[^\]]*\]|<[^>]*>', ' ', texto).split())


def _norm(w):
    return ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if c.isalnum())


def transcrever_palavras(wav_path):
    """[(palavra, início, fim)] pelo Whisper local do HyperFrames (baixa ~490 MB na 1ª vez)."""
    with tempfile.TemporaryDirectory() as d:
        w16 = Path(d) / 'voz16k.wav'
        subprocess.run([_exe('ffmpeg'), '-y', '-loglevel', 'error', '-i', str(wav_path), '-ac', '1', '-ar', '16000', str(w16)], check=True)
        r = subprocess.run([_exe('npx'), '--yes', HYPERFRAMES, 'transcribe', str(w16), '-l', 'pt', '--json'],
                           cwd=d, capture_output=True, text=True, encoding='utf-8', errors='replace')
        tj = Path(d) / 'transcript.json'
        if not tj.exists():
            sys.exit('Transcrição local falhou (precisa pra boca sincronizar):\n' + (r.stdout + r.stderr)[-1200:])
        ws = json.loads(tj.read_text(encoding='utf-8'))
        ws = ws.get('words', ws) if isinstance(ws, dict) else ws
    return [(w.get('text', '').strip(), float(w.get('start', 0)), float(w.get('end', 0))) for w in ws if w.get('text', '').strip()]


def alinhar(roteiro_palavras, ouvidas, dur):
    """Tempo de cada palavra do ROTEIRO a partir das palavras OUVIDAS (iguais ficam com o próprio tempo;
    trechos diferentes, como "Clód" x "Claude", dividem o tempo do trecho)."""
    sm = difflib.SequenceMatcher(a=[_norm(w) for w in roteiro_palavras], b=[_norm(w[0]) for w in ouvidas], autojunk=False)
    t = [None] * len(roteiro_palavras)
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == 'equal':
            for i in range(a1 - a0):
                t[a0 + i] = (ouvidas[b0 + i][1], ouvidas[b0 + i][2])
        elif a1 > a0 and b1 > b0:
            ini, fim = ouvidas[b0][1], ouvidas[b1 - 1][2]
            passo = (fim - ini) / (a1 - a0)
            for i in range(a1 - a0):
                t[a0 + i] = (ini + i * passo, ini + (i + 1) * passo)
    # palavras sem par: espalha entre os vizinhos que têm tempo
    i = 0
    while i < len(t):
        if t[i] is None:
            j = i
            while j < len(t) and t[j] is None:
                j += 1
            ini = t[i - 1][1] if i > 0 else 0.0
            fim = t[j][0] if j < len(t) else dur
            passo = max(0.05, (fim - ini) / (j - i))
            for k in range(i, j):
                t[k] = (ini + (k - i) * passo, ini + (k - i + 1) * passo)
            i = j
        else:
            i += 1
    return t


def _ref():
    if not REF_WAV.exists() or not REF_TXT.exists():
        sys.exit('Falta a voz de referência da Fish. Rode: python scripts/fish.py referencia <áudio de 20 a 60 s da pessoa falando>')
    return REF_WAV.read_bytes(), REF_TXT.read_text(encoding='utf-8').strip()


def _pedir(corpo, modelo, chave):
    import requests
    mp = _msgpack()
    for tentativa in range(4):
        r = requests.post(API, headers={'Authorization': f'Bearer {chave}', 'Content-Type': 'application/msgpack', 'model': modelo},
                          data=mp.packb(corpo), timeout=300)
        if r.status_code == 200:
            return r
        if r.status_code in (429, 500, 502, 503, 504) and tentativa < 3:
            print(f'  Fish {modelo}: {r.status_code}, tentando de novo...', flush=True); time.sleep(3 + 4 * tentativa); continue
        return r
    return r


def falar(texto, voice_id='fish', sr=44100, modelo=None, velocidade=None):
    """-> (pcm_bytes s16le mono, sr, alinhamento por letra no formato ElevenLabs). Marcações [..] vão pra Fish e saem do alinhamento."""
    chave = _env('FISH_API_KEY')
    if not chave:
        sys.exit('Falta a chave FISH_API_KEY. Peça ao aluno (fish.audio > Desenvolvedor > Criar chave de API) e salve com: '
                 'scripts/chaves.py salvar FISH_API_KEY <chave>')
    modelo = modelo or _env('FISH_MODELO') or 'drama-3'
    vel = float(velocidade or _env('FISH_VELOCIDADE') or 1.3)
    corpo = {'text': ' '.join(texto.split()), 'format': 'wav', 'sample_rate': sr, 'latency': 'normal',
             'prosody': {'speed': vel, 'volume': 0}}
    vid = str(voice_id).strip()
    if ':' in vid and vid.split(':', 1)[1]:
        corpo['reference_id'] = vid.split(':', 1)[1]
    else:
        audio, txt = _ref()
        corpo['references'] = [{'audio': audio, 'text': txt}]
    r = _pedir(corpo, modelo, chave)
    if r.status_code != 200 and modelo != 's2.1-pro-free' and (r.status_code == 402 or 'credit' in r.text.lower() or 'balance' in r.text.lower()):
        print('  Sem crédito pago na Fish: usando o modelo grátis s2.1-pro-free.', flush=True)
        r = _pedir(corpo, 's2.1-pro-free', chave)
    if r.status_code != 200:
        sys.exit(f'erro Fish Audio {r.status_code}: {r.text[:300]}')
    with wave.open(io.BytesIO(r.content)) as w:
        sr_out, ch = w.getframerate(), w.getnchannels()
        pcm = w.readframes(w.getnframes())
    if ch != 1 or sr_out != sr:   # garante mono no sr pedido
        pcm = subprocess.run([_exe('ffmpeg'), '-loglevel', 'error', '-f', 's16le', '-ar', str(sr_out), '-ac', str(ch), '-i', 'pipe:0',
                              '-f', 's16le', '-ar', str(sr), '-ac', '1', 'pipe:1'], input=pcm, capture_output=True, check=True).stdout
    dur = len(pcm) / 2 / sr
    with tempfile.TemporaryDirectory() as d:
        tmp = gravar_wav(pcm, sr, Path(d) / 'fala.wav')
        ouvidas = transcrever_palavras(tmp)
    palavras = sem_marcacoes(texto).split()
    tempos = alinhar(palavras, ouvidas, dur)
    chars, t0s, t1s = [], [], []
    for i, (w, (s, e)) in enumerate(zip(palavras, tempos)):
        if i:
            fa = tempos[i - 1][1]
            chars.append(' '); t0s.append(fa); t1s.append(max(fa, s))
        passo = (e - s) / max(1, len(w))
        for j, c in enumerate(w):
            chars.append(c); t0s.append(s + j * passo); t1s.append(s + (j + 1) * passo)
    return pcm, sr, {'characters': chars, 'character_start_times_seconds': t0s, 'character_end_times_seconds': t1s}


def gravar_wav(pcm, sr, destino):
    with wave.open(str(destino), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(pcm)
    return destino


def preparar_referencia(arquivo):
    """Corta até 30 s de fala (sem silêncios longos), limpa o volume, transcreve e guarda em mascote/voz/."""
    REF_WAV.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([_exe('ffmpeg'), '-y', '-loglevel', 'error', '-i', str(arquivo), '-vn',
                    '-af', 'silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-45dB,highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11',
                    '-ar', '44100', '-ac', '1', '-t', '30', str(REF_WAV)], check=True)
    with wave.open(str(REF_WAV)) as w:
        dur = w.getnframes() / w.getframerate()
    if dur < 10:
        sys.exit(f'O áudio tem só {dur:.0f} s de fala. Precisa de pelo menos 10 s (o ideal é 20 a 30 s, falando animado, sem música).')
    txt = ' '.join(w for w, _, _ in transcrever_palavras(REF_WAV))
    REF_TXT.write_text(txt, encoding='utf-8')
    print(f'ok: referência de {dur:.0f} s em {REF_WAV}\nTranscrição: {txt}')
    print('Dica: o clone copia o jeito de falar da referência. Animado na gravação = animado no reel.')


if __name__ == '__main__':
    if len(sys.argv) >= 3 and sys.argv[1] == 'referencia':
        preparar_referencia(sys.argv[2])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'testar':
        txt = sys.argv[2] if len(sys.argv) > 2 else '[excited] Oi! Essa é a minha voz na Fish Audio. [curious] Ficou parecida comigo?'
        pcm, sr, al = falar(txt)
        print('ok:', gravar_wav(pcm, sr, Path('teste-voz-fish.wav')).resolve(), f'({len(pcm) / 2 / sr:.1f} s)')
    else:
        print(__doc__)
