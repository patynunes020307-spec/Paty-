"""Coisas que os scripts do modo 3D usam: pastas, chaves, node/ffmpeg."""
import json, os, shutil, subprocess, sys, warnings
warnings.filterwarnings('ignore', message='.*OpenSSL.*')
from pathlib import Path

SKILL3D = Path(__file__).resolve().parent.parent          # pasta modo-3d (codigo). So leitura.
MOTOR_SRC = SKILL3D / 'motor'
EXEMPLO = SKILL3D / 'exemplo'
DADOS = Path(os.path.expanduser('~/.reel-mascote'))        # ferramentas e chaves (escondido)
MOTOR = DADOS / '3d'                                       # motor instalado (node_modules + chrome)
RAIZ = Path(os.environ.get('MASCOTE_PASTA') or os.path.expanduser('~/Documents/Mascote'))
PASTA3D = RAIZ / '3d'                                      # um subpasta por video
PADRAO = PASTA3D / '_padrao'                               # personagem.json e marca.json do aluno (reaproveitados)
PRONTOS = RAIZ / 'prontos'
WIN = os.name == 'nt'

_FERR = DADOS / 'ferramentas'
os.environ['PATH'] = os.pathsep.join([str(_FERR / 'bin'), str(_FERR / 'node' / ('' if WIN else 'bin'))]) + os.pathsep + os.environ.get('PATH', '')

# cenario -> tipo de ambiente sonoro (sound.py)
SOM_CENARIO = {'escritorio': 'chuva', 'rua': 'rua', 'loja': 'loja', 'sala': 'sala', 'consultorio': 'consultorio', 'estudio': 'sala'}
CENARIOS = ['escritorio', 'rua', 'loja', 'sala', 'consultorio', 'estudio']   # os que vem na skill
CENARIOS_ALUNO = PASTA3D / 'cenarios'   # cenarios criados pelo aluno (fora da skill: sobrevivem a atualizacao)


def cenarios_aluno():
    """Nomes dos cenarios extras do aluno (~/Documents/Mascote/3d/cenarios/<nome>.js), sem os que repetem nome da skill."""
    if not CENARIOS_ALUNO.is_dir():
        return []
    return sorted(p.stem for p in CENARIOS_ALUNO.glob('*.js') if p.stem not in CENARIOS and p.stem != 'base')


def todos_cenarios():
    return CENARIOS + cenarios_aluno()


def env():
    d = {}
    f = DADOS / '.env'
    if f.exists():
        for ln in f.read_text(encoding='utf-8').splitlines():
            ln = ln.strip()
            if ln and not ln.startswith('#') and '=' in ln:
                k, v = ln.split('=', 1)
                d[k.strip()] = v.strip().strip('"').strip("'")
    for k in ('ELEVENLABS_API_KEY',):
        if os.environ.get(k):
            d[k] = os.environ[k]
    return d


def chave(nome):
    v = env().get(nome, '')
    if not v:
        sys.exit(f'Falta a chave {nome}. Salve com o script chaves.py da skill (passo 2 do videos-animados).')
    return v


def exe(nome):
    p = shutil.which(nome)
    if not p:
        sys.exit(f'Nao achei o programa "{nome}". Rode o passo 1 (preparar) da skill videos-animados.')
    return p


def rodar(cmd, **kw):
    return subprocess.run([str(c) for c in cmd], check=True, **kw)


def pasta_video(nome):
    p = Path(nome)
    if not p.is_absolute():
        p = PASTA3D / nome if not (Path.cwd() / nome).exists() else (Path.cwd() / nome)
    if not p.exists():
        sys.exit(f'Pasta do video nao existe: {p}. Crie com: modo3d.py novo <nome>')
    return p.resolve()


def ler(p, padrao=None):
    p = Path(p)
    if not p.exists():
        return padrao
    return json.loads(p.read_text(encoding='utf-8'))


def gravar(p, obj):
    Path(p).write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding='utf-8')


def duracao_audio(arq):
    r = subprocess.run([exe('ffprobe'), '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(arq)],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)
