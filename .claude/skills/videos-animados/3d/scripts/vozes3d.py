"""Vozes do modo 3D pela API da ElevenLabs (uma fala = um arquivo) e linha do tempo pelas duracoes reais.

  python vozes3d.py <pasta-do-video>             -> voices/fala_01.mp3 ... + tempo.json  (gasta credito)
  python vozes3d.py <pasta-do-video> --estimar   -> so tempo.json estimado (sem API), pra previa antes de gastar
  python vozes3d.py <pasta-do-video> --so-tempo  -> refaz tempo.json com as vozes ja geradas (mudou plano/holograma/pausa)
  python vozes3d.py <pasta-do-video> --so 2      -> regera so a fala 2

Le roteiro.json (falas), personagem.json ("voz" = voice_id da pessoa) e marca.json (ajudante.voz).
Opcoes em roteiro.json -> "vozes": {"modelo": "eleven_multilingual_v2", "velocidade": 1.1, "estabilidade": 0.5}
Cada fala pode ter "falado": grafia fonetica so pra voz (ex.: "Clód"); na tela vai o "texto".
Voz da INWORLD (codigo com dois tracinhos baixos, ex.: upbeat-candle-5740__filipe): sai pela Inworld, chave INWORLD_API_KEY. Cartesia (tracinhos) e Fish tambem.
"""
import argparse, base64, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comum3d import chave, exe, rodar, pasta_video, ler, gravar
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
import voz_externa as cartesia  # noqa: E402

API = 'https://api.elevenlabs.io/v1'
INICIO = 0.35        # silencio antes da 1a fala
PAUSA = 0.28         # entre falas da mesma pessoa
PAUSA_TROCA = 0.38   # quando muda quem fala
CARTAO_DEPOIS = 0.9  # da ultima fala ate o cartao final
CARTAO_DUR = 2.8     # duracao do cartao final


def tts(texto, voz, cfg, destino):
    import requests
    F = float(cfg.get('velocidade_cartesia', cartesia.VELOCIDADE)) if cartesia.e_externa(voz) else float(cfg.get('velocidade', 1.1))
    if cartesia.e_externa(voz):
        pcm, sr, al = cartesia.falar(texto, voz)
        bruto = cartesia.gravar_wav(pcm, sr, destino.with_suffix('.orig.wav'))
    else:
        bruto, al = None, None
    modelo = cfg.get('modelo', 'eleven_multilingual_v2')
    vs = {'stability': cfg.get('estabilidade', 0.5), 'similarity_boost': cfg.get('similaridade', 0.75)}
    r = None if bruto else requests.post(f'{API}/text-to-speech/{voz}/with-timestamps', timeout=300,
                      headers={'xi-api-key': chave('ELEVENLABS_API_KEY')},
                      json={'text': texto, 'model_id': modelo, 'voice_settings': vs} if modelo != 'eleven_v3'
                      else {'text': texto, 'model_id': modelo, 'voice_settings': {'stability': vs['stability']}})
    if r is not None:
        if r.status_code != 200:
            sys.exit(f'erro ElevenLabs {r.status_code}: {r.text[:300]}')
        j = r.json()
        bruto = destino.with_suffix('.orig.mp3')
        bruto.write_bytes(base64.b64decode(j['audio_base64']))
        al = j['alignment']
    rodar([exe('ffmpeg'), '-y', '-loglevel', 'error', '-i', bruto, '-filter:a', f'atempo={F}', '-ar', '44100', '-b:a', '192k', destino])
    chars, depth = [], 0
    for ch, s, e in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if ch == '[': depth += 1; continue
        if ch == ']': depth -= 1; continue
        if depth: continue
        chars.append([ch, s / F, e / F])
    palavras, cur, t0, t1 = [], '', None, None
    for ch, s, e in chars:
        if ch.isspace():
            if cur: palavras.append({'w': cur, 's': round(t0, 3), 'e': round(t1, 3)}); cur = ''
            continue
        if not cur: t0 = s
        cur += ch; t1 = e
    if cur: palavras.append({'w': cur, 's': round(t0, 3), 'e': round(t1, 3)})
    destino.with_suffix('.json').write_text(json.dumps(palavras, ensure_ascii=False), encoding='utf-8')
    return palavras


def estimar(texto):
    """Tempo de cada palavra sem API (~15 letras por segundo)."""
    t, out = 0.05, []
    for w in re.sub(r'\[[^\]]*\]', '', texto).split():
        d = max(0.14, len(w) / 15)
        out.append({'w': w, 's': round(t, 3), 'e': round(t + d, 3)})
        t += d + (0.18 if w[-1] in '.,!?;:' else 0.04)
    return out


def legendas(texto_tela, palavras, ini_abs):
    """Quebra o texto da tela em blocos curtos com o tempo das palavras faladas."""
    tela = re.sub(r'\[[^\]]*\]', '', texto_tela).split()
    if not tela or not palavras:
        return []
    M, N = len(palavras), len(tela)
    tempo = [palavras[min(M - 1, round(j * M / N))]['s'] for j in range(N)]
    fim_ult = palavras[-1]['e']
    blocos, cur = [], []
    for j, w in enumerate(tela):
        cur.append(j)
        txt = ' '.join(tela[k] for k in cur)
        quebra = (w[-1] in '.!?' and len(cur) >= 2) or (w[-1] in ',;:' and len(cur) >= 4) or len(cur) >= 6 or len(txt) >= 30
        if quebra:
            blocos.append(cur); cur = []
    if cur:
        if blocos and len(cur) <= 1: blocos[-1] += cur
        else: blocos.append(cur)
    out = []
    for bi, b in enumerate(blocos):
        a = tempo[b[0]]
        e = tempo[blocos[bi + 1][0]] - 0.02 if bi + 1 < len(blocos) else fim_ult + 0.25
        out.append({'ini': round(ini_abs + a, 3), 'fim': round(ini_abs + e, 3), 'texto': ' '.join(tela[k] for k in b)})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pasta'); ap.add_argument('--estimar', action='store_true'); ap.add_argument('--so-tempo', action='store_true')
    ap.add_argument('--so', help='numeros das falas a regerar, ex.: 2,3')
    a = ap.parse_args()
    P = pasta_video(a.pasta)
    rot = ler(P / 'roteiro.json')
    if not rot or not rot.get('falas'):
        sys.exit('roteiro.json sem falas.')
    pers = ler(P / 'personagem.json', {}); marca = ler(P / 'marca.json', {})
    cfg = rot.get('vozes', {})
    vozes = {'pessoa': pers.get('voz'), 'ajudante': (marca.get('ajudante') or {}).get('voz')}
    V = P / 'voices'; V.mkdir(exist_ok=True)
    so = {int(x) for x in a.so.split(',')} if a.so else None

    falas, cursor, quem_ant = [], INICIO, None
    for i, f in enumerate(rot['falas'], 1):
        quem = f.get('quem', 'pessoa')
        arq = V / f'fala_{i:02d}.mp3'
        if a.estimar:
            pal, audio = estimar(f.get('falado') or f['texto']), None
        elif a.so_tempo or (so and i not in so):
            if not arq.with_suffix('.json').exists():
                sys.exit(f'Falta a voz da fala {i}. Rode sem --so-tempo.')
            pal, audio = json.loads(arq.with_suffix('.json').read_text(encoding='utf-8')), arq
        else:
            if not vozes.get(quem):
                sys.exit(f'Sem voz para "{quem}": preencha "voz" em personagem.json (pessoa) ou ajudante.voz em marca.json.')
            print(f'fala {i} ({quem}): gerando voz...')
            pal, audio = tts(f.get('falado') or f['texto'], vozes[quem], cfg, arq), arq
        if not pal:
            sys.exit(f'A fala {i} voltou sem palavras. Confira o texto.')
        if quem_ant is not None:
            cursor += f.get('pausa_antes', PAUSA_TROCA if quem != quem_ant else PAUSA)
        inicio_audio = cursor - pal[0]['s']
        ini, fim = cursor, inicio_audio + pal[-1]['e']
        item = {'quem': quem, 'ini': round(ini, 3), 'fim': round(fim, 3),
                'arquivo': f'voices/{arq.name}' if audio else None, 'inicio_audio': round(inicio_audio, 3),
                'palavras': [{'w': w['w'], 's': round(inicio_audio + w['s'], 3), 'e': round(inicio_audio + w['e'], 3)} for w in pal],
                'legendas': legendas(f['texto'], pal, inicio_audio)}
        h = f.get('holograma')
        if h and h.get('tipo') == 'lista' and h.get('itens'):
            n = min(4, len(h['itens'])); d = fim - ini
            item['itens'] = [round(ini + d * (0.25 + 0.6 * (k / max(1, n - 1) if n > 1 else 0.5)), 3) for k in range(n)]
            item['fim_lista'] = round(item['itens'][-1] + 0.4, 3)
        falas.append(item)
        cursor, quem_ant = fim, quem

    cartao = cursor + CARTAO_DEPOIS
    pulos = [round(f['ini'] - 0.06, 3) for f in falas if f['quem'] == 'ajudante']
    tempo = {'estimado': bool(a.estimar), 'cenario': rot.get('cenario', 'escritorio'), 'duracao': round(cartao + CARTAO_DUR, 2),
             'cartao': round(cartao, 3), 'pulos': pulos, 'falas': falas}
    gravar(P / 'tempo.json', tempo)
    falado = falas[-1]['fim']
    print(f'ok tempo.json: {len(falas)} falas, {falado:.1f} s falados, video de {tempo["duracao"]:.1f} s'
          + (' (ESTIMADO, sem voz)' if a.estimar else ''))
    if falado > 42:
        print('AVISO: passou de 40 s de fala. No 3D cada minuto leva ~30 min de render: corte o roteiro.')


if __name__ == '__main__':
    main()
