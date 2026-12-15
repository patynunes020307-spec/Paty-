"""Prepara o computador para o modo DESENHADO (sem senha de administrador, sem instalar nada global).

Rode com o Python do sistema:   python3 scripts/preparar.py      (Mac)
                                py scripts\\preparar.py           (Windows)

O que faz:
1. Node.js (>= 18) e FFmpeg: usa os do sistema; se faltar, roda o preparar.py do modo avatarzinho
   (../videos-animados/scripts/preparar.py), que baixa cópias portáteis para ~/.reel-mascote/ferramentas/.
2. Python: usa ~/.reel-mascote/venv (cria se não existir) e instala requests, pillow e numpy (para levar o avatarzinho ao reel).
3. Playwright 1.56.1 (fixo) em ~/.reel-mascote/desenhado/node_modules + o Chromium de render (~150 MB na 1ª vez).
4. Teste rápido: abre o Chromium e mede se as fontes de mão têm á ã ç é ô.
No fim imprime OK/FALTA de cada item e o comando do Python para os próximos passos.
"""
import json, os, shutil, subprocess, sys
from pathlib import Path

MODO = Path(__file__).resolve().parent.parent
DADOS = Path(os.path.expanduser('~/.reel-mascote'))
FERR = DADOS / 'ferramentas'
NM = DADOS / 'desenhado'
WIN = os.name == 'nt'
PLAYWRIGHT = '1.56.1'
os.environ['PATH'] = os.pathsep.join([str(FERR / 'bin'), str(FERR / 'node' / ('' if WIN else 'bin'))]) + os.pathsep + os.environ.get('PATH', '')


def versao(cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=60).stdout.strip().splitlines()[0]
    except Exception:
        return ''


def node_ok():
    n = shutil.which('node')
    if not n:
        return False
    try:
        return int(versao([n, '-v']).lstrip('v').split('.')[0]) >= 18
    except ValueError:
        return False


def main():
    res = {}
    # 1. node + ffmpeg
    if not (node_ok() and shutil.which('ffmpeg')):
        irmao = MODO.parent / 'videos-animados' / 'scripts' / 'preparar.py'
        if irmao.exists():
            print('Node ou FFmpeg faltando: rodando o preparar do modo avatarzinho...', flush=True)
            subprocess.run([sys.executable, str(irmao)])
        else:
            print('Node ou FFmpeg faltando e não achei ../videos-animados/scripts/preparar.py.')
    res['Node >= 18'] = node_ok()
    res['FFmpeg'] = bool(shutil.which('ffmpeg'))

    # 2. python
    py = DADOS / 'venv' / ('Scripts/python.exe' if WIN else 'bin/python')
    if not py.exists():
        subprocess.run([sys.executable, '-m', 'venv', str(DADOS / 'venv')])
    if py.exists():
        subprocess.run([str(py), '-m', 'pip', 'install', '-q', 'requests>=2.31', 'pillow', 'numpy'])
    res['Python + requests'] = py.exists() and subprocess.run([str(py), '-c', 'import requests, PIL, numpy']).returncode == 0

    # 3. playwright + chromium
    if res['Node >= 18']:
        NM.mkdir(parents=True, exist_ok=True)
        pj = NM / 'package.json'
        if not pj.exists():
            pj.write_text(json.dumps({'name': 'modo-desenhado-ferramentas', 'private': True}, indent=2))
        npm = shutil.which('npm') or shutil.which('npm.cmd')
        have = NM / 'node_modules' / 'playwright' / 'package.json'
        if not have.exists() or json.loads(have.read_text()).get('version') != PLAYWRIGHT:
            subprocess.run([npm, 'install', '--no-audit', '--no-fund', f'playwright@{PLAYWRIGHT}'], cwd=NM, shell=WIN)
        cli = NM / 'node_modules' / 'playwright' / 'cli.js'
        if cli.exists():
            subprocess.run([shutil.which('node'), str(cli), 'install', 'chromium'], cwd=NM)
    # 4. teste: chromium abre e as fontes têm acento
    teste = MODO / 'scripts' / 'teste_fontes.cjs'
    ok_cr = False
    if res['Node >= 18'] and teste.exists():
        r = subprocess.run([shutil.which('node'), str(teste)], capture_output=True, text=True, env=dict(os.environ, NODE_PATH=str(NM / 'node_modules')))
        print(r.stdout.strip() or r.stderr.strip()[-400:])
        ok_cr = r.returncode == 0
    res['Chromium + fontes com acento'] = ok_cr

    print()
    for k, v in res.items():
        print(('OK    ' if v else 'FALTA ') + k)
    print(f'\nPython do projeto (PY): {py}')
    print(f'Pasta do modo (MODO): {MODO}')


if __name__ == '__main__':
    main()
