"""Voz pela Cartesia. ATENÇÃO (nov/2026): o clone de voz passou pro plano Pro (US$ 5/mês). Pra quem está começando, use a Inworld (scripts/inworld.py).

Usada pelos 4 modos (avatarzinho, desenhado, 3D, estilos). A voz é reconhecida pelo formato do código:
  Cartesia   = 3a395dce-a282-4edc-b476-88655fe0569d  (com tracinhos)
  ElevenLabs = 1gxJ3bRNvnNkF8DAb6Fp                  (20 letras e números, sem tracinho)
Então basta o aluno colar o código da voz: se for da Cartesia, a fala sai daqui.

Chave: CARTESIA_API_KEY em ~/.reel-mascote/.env (salvar com scripts/chaves.py salvar CARTESIA_API_KEY <chave>).
Modelo: sonic-2 (o que soou melhor com voz clonada em português, teste 11/11). Troca com CARTESIA_MODELO no .env.

falar() devolve o áudio PCM 16 bits mono e o alinhamento no MESMO formato do ElevenLabs /with-timestamps
({'characters', 'character_start_times_seconds', 'character_end_times_seconds'}), para o resto da skill
(boca, legenda, cortes) funcionar igual. A Cartesia dá o tempo de cada palavra; as letras dividem o tempo da palavra.

  python scripts/cartesia.py listar      -> vozes clonadas da conta + vozes prontas em português
  python scripts/cartesia.py testar <voice_id> ["texto"]   -> grava teste-voz-cartesia.wav na pasta atual
"""
import base64, json, os, re, sys, wave
from pathlib import Path

API = 'https://api.cartesia.ai'
VERSAO = '2025-04-16'
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
VELOCIDADE = 1.0  # a Cartesia já fala no ritmo de reel; acelerar 1.1 como na ElevenLabs ficou corrido (teste 11/11)
_UUID = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', re.I)


def e_cartesia(voice_id):
    return bool(voice_id) and bool(_UUID.match(str(voice_id).strip()))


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
    k = _env('CARTESIA_API_KEY')
    if not k:
        sys.exit('Falta a chave CARTESIA_API_KEY. Peça ao aluno (play.cartesia.ai > API Keys) e salve com: '
                 'scripts/chaves.py salvar CARTESIA_API_KEY <chave>')
    return k


def _h():
    return {'X-API-Key': _chave(), 'Cartesia-Version': VERSAO}


def _erro(r):
    t = r.text[:300]
    if r.status_code == 402 or 'credit' in t.lower() or 'quota' in t.lower():
        return (f'A Cartesia recusou ({r.status_code}): acabaram os créditos do mês? O plano grátis tem 20 mil '
                f'caracteres e renova todo mês (veja em play.cartesia.ai > Subscription). Resposta: {t}')
    if r.status_code in (401, 403):
        return f'A Cartesia recusou a chave ({r.status_code}). Confira a CARTESIA_API_KEY. Resposta: {t}'
    return f'erro Cartesia {r.status_code}: {t}'


def falar(texto, voice_id, sr=44100, idioma='pt', modelo=None):
    """-> (pcm_bytes s16le mono, sr, alinhamento por letra no formato ElevenLabs)."""
    import requests
    texto = ' '.join(re.sub(r'\[[^\]]*\]', ' ', texto).split())  # tags [risos] não servem na Cartesia
    corpo = {'model_id': modelo or _env('CARTESIA_MODELO') or 'sonic-2', 'transcript': texto,
             'voice': {'mode': 'id', 'id': voice_id.strip()}, 'language': idioma, 'add_timestamps': True,
             'output_format': {'container': 'raw', 'encoding': 'pcm_s16le', 'sample_rate': sr}}
    r = requests.post(f'{API}/tts/sse', headers=_h(), json=corpo, stream=True, timeout=300)
    if r.status_code != 200:
        sys.exit(_erro(r))
    pcm, ws = bytearray(), []
    for ln in r.iter_lines():
        if not ln or not ln.startswith(b'data:'):
            continue
        d = json.loads(ln[5:])
        tipo = d.get('type')
        if tipo == 'chunk' and d.get('data'):
            pcm += base64.b64decode(d['data'])
        elif tipo == 'timestamps':
            w = d.get('word_timestamps') or {}
            ws += list(zip(w.get('words', []), w.get('start', []), w.get('end', [])))
        elif tipo == 'error':
            sys.exit(f"erro Cartesia: {d.get('error') or d}")
    if not pcm:
        sys.exit('A Cartesia não devolveu áudio. Confira o código da voz e a chave.')
    chars, t0s, t1s = [], [], []
    for i, (w, s, e) in enumerate(ws):
        if i:  # espaço entre as palavras ocupa o silêncio entre elas
            fim_ant = ws[i - 1][2]
            chars.append(' '); t0s.append(fim_ant); t1s.append(max(fim_ant, s))
        passo = (e - s) / max(1, len(w))
        for j, ch in enumerate(w):
            chars.append(ch); t0s.append(s + j * passo); t1s.append(s + (j + 1) * passo)
    al = {'characters': chars, 'character_start_times_seconds': t0s, 'character_end_times_seconds': t1s}
    return bytes(pcm), sr, al


def gravar_wav(pcm, sr, destino):
    with wave.open(str(destino), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes(pcm)
    return destino


def vozes():
    """Vozes clonadas da conta + vozes prontas em português."""
    import requests
    r = requests.get(f'{API}/voices', headers=_h(), params={'limit': 100, 'is_owner': 'true'}, timeout=60)
    if r.status_code != 200:
        sys.exit(_erro(r))
    d = r.json(); minhas = d.get('data', d) if isinstance(d, dict) else d
    r = requests.get(f'{API}/voices', headers=_h(), params={'limit': 100, 'language': 'pt'}, timeout=60)
    d = r.json() if r.status_code == 200 else []
    prontas = [v for v in (d.get('data', d) if isinstance(d, dict) else d) if v.get('language') == 'pt' and not v.get('is_owner')]
    return minhas, prontas


if __name__ == '__main__':
    if len(sys.argv) >= 2 and sys.argv[1] == 'listar':
        minhas, prontas = vozes()
        print('SUAS VOZES (clonadas no site):' if minhas else 'Nenhuma voz clonada ainda. Clone em play.cartesia.ai > Instant Clone.')
        for v in minhas:
            print(f"  {v['name']}  voice_id={v['id']}")
        print('\nVOZES PRONTAS EM PORTUGUÊS:')
        for v in prontas:
            print(f"  {v['name']}  voice_id={v['id']}  ({(v.get('description') or '')[:60]})")
    elif len(sys.argv) >= 3 and sys.argv[1] == 'testar':
        txt = sys.argv[3] if len(sys.argv) > 3 else 'Oi! Essa é a minha voz na Cartesia. Ficou parecida comigo?'
        pcm, sr, al = falar(txt, sys.argv[2])
        print('ok:', gravar_wav(pcm, sr, Path('teste-voz-cartesia.wav')).resolve(), f'({len(pcm) / 2 / sr:.1f} s)')
    else:
        print(__doc__)
