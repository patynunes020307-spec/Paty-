"""Confere as chaves sem mostrar o valor.
  python scripts/chaves.py                         -> testa as chaves
  python scripts/chaves.py salvar NOME <chave>     -> guarda em ~/.reel-mascote/.env (NOME: INWORLD_API_KEY, ELEVENLABS_API_KEY, FISH_API_KEY, CARTESIA_API_KEY, OPENROUTER_API_KEY, GEMINI_API_KEY, IMAGEM_PROVEDOR)
Voz: basta UMA (Inworld, ElevenLabs, Fish Audio ou Cartesia). A Inworld clona a voz de graça (recomendada)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comum import DADOS, env, salvar_env

import json, shutil, subprocess, urllib.request, urllib.error


class _R:  # resposta mínima (sem depender do requests: funciona até antes do preparar.py)
    def __init__(self, code, text): self.status_code, self.text = code, text
    def json(self): return json.loads(self.text or '{}')


def _get(url, headers):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as r:
            return _R(r.status, r.read().decode('utf-8', 'replace'))
    except urllib.error.HTTPError as e:
        return _R(e.code, e.read().decode('utf-8', 'replace'))
    except Exception:  # Python sem certificados (Mac): usa o curl do sistema
        if not shutil.which('curl'):
            raise
        cmd = ['curl', '-s', '-w', '\n%{http_code}', url]
        for k, v in headers.items(): cmd += ['-H', f'{k}: {v}']
        out = subprocess.run(cmd, capture_output=True, text=True).stdout.rsplit('\n', 1)
        return _R(int(out[-1] or 0), out[0] if len(out) > 1 else '')


class requests:  # noqa: N801
    get = staticmethod(lambda url, headers=None, timeout=30: _get(url, headers or {}))

if len(sys.argv) == 4 and sys.argv[1] == 'salvar':
    salvar_env(sys.argv[2], sys.argv[3].strip())
    print('chave salva:', sys.argv[2]); sys.exit(0)
e = env()
if not (DADOS / '.env').exists():
    sys.exit('Ainda não tem chave salva. Peça ao aluno e salve com: scripts/chaves.py salvar NOME <chave>')
ok = True

k = e.get('ELEVENLABS_API_KEY', '')
iw = e.get('INWORLD_API_KEY', '').strip()
if iw:
    iw = iw[6:].strip() if iw.lower().startswith('basic ') else iw
    r = requests.get('https://api.inworld.ai/voices/v1/voices:customVoiceCapacity', headers={'Authorization': 'Basic ' + iw}, timeout=30)
    if r.status_code == 200:
        d = r.json(); print(f"OK     Inworld (voz; {d.get('usedCustomVoices', 0)} de {d.get('maxCustomVoices', '?')} vozes clonadas)")
    else:
        print(f'ERRO   Inworld ({r.status_code}): confira se copiou a versão "Basic" inteira e se a chave tem permissão de escrita. {r.text[:120]}')
    ok &= r.status_code == 200
c = e.get('CARTESIA_API_KEY', '')
if c:
    r = requests.get('https://api.cartesia.ai/voices?limit=1', headers={'X-API-Key': c, 'Cartesia-Version': '2025-04-16'}, timeout=30)
    print('OK     Cartesia (voz; clone só no plano Pro)' if r.status_code == 200 else f'ERRO   Cartesia ({r.status_code}): {r.text[:160]}')
    ok &= r.status_code == 200
fk = e.get('FISH_API_KEY', '')
if fk:
    r = requests.get('https://api.fish.audio/wallet/self/api-credit', headers={'Authorization': f'Bearer {fk}'}, timeout=30)
    print(f"OK     Fish Audio (crédito US$ {float(r.json().get('credit', 0)):.2f}; modelo grátis até 30/11/2026)" if r.status_code == 200 else f'ERRO   Fish Audio ({r.status_code}): {r.text[:160]}')
    ok &= r.status_code == 200
if not k and not c and not fk and not iw:
    print('FALTA  chave de voz: INWORLD_API_KEY (grátis, recomendada) ou ELEVENLABS_API_KEY'); ok = False
elif k:
    r = requests.get('https://api.elevenlabs.io/v1/voices', headers={'xi-api-key': k}, timeout=30)
    print('OK     ElevenLabs' if r.status_code == 200 else f'ERRO   ElevenLabs ({r.status_code}): {r.text[:160]}')
    ok &= r.status_code == 200

g, o = e.get('GEMINI_API_KEY', ''), e.get('OPENROUTER_API_KEY', '')
if o:
    r = requests.get('https://openrouter.ai/api/v1/credits', headers={'Authorization': f'Bearer {o}'}, timeout=30)
    if r.status_code == 200:
        d = r.json().get('data', {}); saldo = (d.get('total_credits') or 0) - (d.get('total_usage') or 0)
        print(f'OK     OpenRouter (saldo US$ {saldo:.2f}; cada avatar ~US$ 1,30)' if saldo > 1.5 else
              f'AVISO  OpenRouter com saldo US$ {saldo:.2f}: precisa ter MAIS de US$ 1 pra gerar imagem. Recarregue por Pix em openrouter.ai/settings/credits')
    else:
        print(f'ERRO   OpenRouter ({r.status_code}): {r.text[:160]}'); ok = False
elif g:
    r = requests.get('https://generativelanguage.googleapis.com/v1beta/models', headers={'x-goog-api-key': g}, timeout=30)
    print('OK     Google AI Studio (lembre: imagem exige faturamento ativo no projeto da chave)' if r.status_code == 200
          else f'ERRO   Google AI Studio ({r.status_code}): {r.text[:160]}')
    ok &= r.status_code == 200
elif e.get('IMAGEM_PROVEDOR', '').lower() == 'chatgpt':
    print('OK     imagens pelo motor do próprio ChatGPT (sem chave)')
else:
    print('AVISO  sem chave de imagem: no Claude, salve OPENROUTER_API_KEY; no ChatGPT, dá pra usar o motor dele (IMAGEM_PROVEDOR chatgpt)')
v = e.get('VILAO_API_KEY', '')
if v:
    r = requests.get('https://api.vilao.ai/v1/models', headers={'Authorization': f'Bearer {v}'}, timeout=30)
    tem = r.status_code == 200 and any(m.get('id') == 'gpt-image-2' for m in r.json().get('data', []))
    print('OK     ViLao (gpt-image-2 pras bocas e expressões)' if tem else f'ERRO   ViLao ({r.status_code}): chave sem o modelo gpt-image-2 assinado')
sys.exit(0 if ok else 1)
