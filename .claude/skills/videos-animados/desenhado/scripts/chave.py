"""Guarda e testa a chave do ElevenLabs sem mostrar o valor (mesmo ~/.reel-mascote/.env do modo avatarzinho).

  PY scripts/chave.py salvar <chave>   -> grava ELEVENLABS_API_KEY
  PY scripts/chave.py                  -> testa (OK + créditos restantes)
"""
import os, sys
from pathlib import Path
import requests

F = Path(os.path.expanduser('~/.reel-mascote')) / '.env'
NOME = 'ELEVENLABS_API_KEY'
if len(sys.argv) == 3 and sys.argv[1] == 'salvar':
    F.parent.mkdir(parents=True, exist_ok=True)
    ls = F.read_text(encoding='utf-8').splitlines() if F.exists() else []
    ls = [l for l in ls if l.split('=', 1)[0].strip() != NOME] + [f'{NOME}={sys.argv[2].strip()}']
    F.write_text('\n'.join(ls) + '\n', encoding='utf-8')
    print('chave salva'); sys.exit(0)
k = os.environ.get(NOME) or next((l.split('=', 1)[1].strip().strip('"\'') for l in (F.read_text(encoding='utf-8').splitlines() if F.exists() else []) if l.split('=', 1)[0].strip() == NOME), '')
if not k:
    sys.exit('FALTA a chave. Rode: PY scripts/chave.py salvar <chave>')
r = requests.get('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': k}, timeout=30)
if r.status_code != 200:
    sys.exit(f'ERRO {r.status_code}: chave recusada ({r.text[:160]})')
j = r.json()
print(f"OK ElevenLabs: plano {j.get('tier')}, {j.get('character_limit', 0) - j.get('character_count', 0)} créditos restantes")
