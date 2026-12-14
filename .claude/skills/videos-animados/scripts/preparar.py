"""Confere e instala tudo que o pipeline precisa, sem pedir senha de administrador.

Rode com o Python do sistema:   python3 scripts/preparar.py      (Mac)
                                py scripts\\preparar.py           (Windows)

O que faz:
1. Node.js: usa o do sistema se tiver (>= 20); senão baixa uma cópia portátil pra ~/.reel-mascote/ferramentas/node.
2. FFmpeg + FFprobe: usa o do sistema se tiver; senão baixa cópia portátil (pacotes ffmpeg-static/ffprobe-static) pra ~/.reel-mascote/ferramentas/.
3. Python: cria ~/.reel-mascote/venv e instala pillow, numpy, scipy, requests.
4. HyperFrames (versão fixa) + Chrome de render: baixa e confere com "hyperframes doctor".
No fim imprime OK/FALTA de cada item e o comando do Python do projeto pra usar nos próximos passos.
"""
import os, platform, shutil, subprocess, sys, tarfile, urllib.request, zipfile
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
FERR = DADOS / 'ferramentas'
RAIZ = Path(os.environ.get('MASCOTE_PASTA') or os.path.expanduser('~/Documents/Mascote'))
WIN = os.name == 'nt'
NODE_VER = 'v22.12.0'
HYPERFRAMES = 'hyperframes@0.8.217'


def caminho_extra():
    """Pastas portáteis entram na frente do PATH (mesma regra do comum.py)."""
    ps = [FERR / 'bin', FERR / 'node' / ('' if WIN else 'bin')]
    os.environ['PATH'] = os.pathsep.join(str(p) for p in ps) + os.pathsep + os.environ.get('PATH', '')


def versao(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=60).stdout.strip().splitlines()[0]
    except Exception:
        return ''


def baixar(url, dst):
    print('baixando', url, flush=True)
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=600) as r, open(dst, 'wb') as f:
        shutil.copyfileobj(r, f)


def node_ok():
    v = versao([shutil.which('node') or 'node', '-v']) if shutil.which('node') else ''
    try:
        return v and int(v.lstrip('v').split('.')[0]) >= 20
    except ValueError:
        return False


def instalar_node():
    arq = {'Darwin': 'darwin', 'Windows': 'win', 'Linux': 'linux'}[platform.system()]
    cpu = 'arm64' if platform.machine().lower() in ('arm64', 'aarch64') else 'x64'
    nome = f'node-{NODE_VER}-{arq}-{cpu}'
    FERR.mkdir(parents=True, exist_ok=True)
    if WIN:
        z = FERR / 'node.zip'; baixar(f'https://nodejs.org/dist/{NODE_VER}/{nome}.zip', z)
        zipfile.ZipFile(z).extractall(FERR); z.unlink()
    else:
        t = FERR / 'node.tar.gz'; baixar(f'https://nodejs.org/dist/{NODE_VER}/{nome}.tar.gz', t)
        tarfile.open(t).extractall(FERR); t.unlink()
    if (FERR / 'node').exists():
        shutil.rmtree(FERR / 'node')
    (FERR / nome).rename(FERR / 'node')


def instalar_ffmpeg():
    """ffmpeg-static/ffprobe-static trazem binários prontos pra Mac (Intel e M1) e Windows."""
    npm = shutil.which('npm')
    subprocess.run([npm, 'install', '--prefix', str(FERR / 'ff'), 'ffmpeg-static@5.2.0', 'ffprobe-static@3.1.0'], check=True)
    (FERR / 'bin').mkdir(parents=True, exist_ok=True)
    ext = '.exe' if WIN else ''
    mods = FERR / 'ff' / 'node_modules'
    src_ff = mods / 'ffmpeg-static' / f'ffmpeg{ext}'
    plat = {'Darwin': 'darwin', 'Windows': 'win32', 'Linux': 'linux'}[platform.system()]
    cpu = 'arm64' if platform.machine().lower() in ('arm64', 'aarch64') else 'x64'
    src_fp = mods / 'ffprobe-static' / 'bin' / plat / cpu / f'ffprobe{ext}'
    for s, n in ((src_ff, 'ffmpeg'), (src_fp, 'ffprobe')):
        d = FERR / 'bin' / f'{n}{ext}'
        shutil.copy2(s, d)
        if not WIN:
            os.chmod(d, 0o755)
    shutil.rmtree(FERR / 'ff', ignore_errors=True)     # o pacote traz binário de todo sistema (~380 MB); só fica o nosso


def main():
    caminho_extra()
    st = {}
    print(f'Sistema: {platform.system()} {platform.machine()} · Python {platform.python_version()}')
    if sys.version_info < (3, 9):
        sys.exit('Python muito antigo (precisa 3.9 ou mais novo).')

    if not node_ok():
        instalar_node(); caminho_extra()
    st['Node.js'] = versao([shutil.which('node'), '-v']) if shutil.which('node') else ''

    if not (shutil.which('ffmpeg') and shutil.which('ffprobe')):
        instalar_ffmpeg(); caminho_extra()
    st['FFmpeg'] = versao([shutil.which('ffmpeg'), '-version']) if shutil.which('ffmpeg') else ''

    venv = DADOS / 'venv'
    py = venv / ('Scripts/python.exe' if WIN else 'bin/python')
    if not py.exists():
        subprocess.run([sys.executable, '-m', 'venv', str(venv)], check=True)
    subprocess.run([str(py), '-m', 'pip', 'install', '-q', '--upgrade', 'pip'], check=False)
    subprocess.run([str(py), '-m', 'pip', 'install', '-q', '-r', str(SKILL / 'requirements.txt')], check=True)
    st['Python do projeto'] = versao([str(py), '-c', 'import PIL, numpy, scipy, requests; print("pillow+numpy+scipy+requests ok")'])

    npx = shutil.which('npx')
    if npx:
        subprocess.run([npx, '--yes', HYPERFRAMES, 'browser', 'ensure'], check=False)
        st['HyperFrames + Chrome'] = versao([npx, '--yes', HYPERFRAMES, 'browser', 'path'])
    else:
        st['HyperFrames + Chrome'] = ''

    for sub in ('mascote', 'reels', 'prontos', 'referencias'):
        (RAIZ / sub).mkdir(parents=True, exist_ok=True)
    ex = RAIZ / 'reels' / '00-exemplo'
    if not ex.exists():
        shutil.copytree(SKILL / 'reels' / '00-exemplo', ex)
    st['Pasta de trabalho'] = str(RAIZ)

    print('\n==== RESULTADO ====')
    for k, v in st.items():
        print(f'{"OK   " if v else "FALTA"} {k}: {v}')
    print(f'\nPython do projeto (use nos próximos comandos): {py}')
    if not all(st.values()):
        sys.exit(1)


if __name__ == '__main__':
    main()
