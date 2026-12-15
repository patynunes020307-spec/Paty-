"""Vozes fora da ElevenLabs, num lugar só, para os 4 modos.
  voice_id com dois tracinhos baixos (x__nome) ou "inworld:<id>" -> Inworld (scripts/inworld.py): PADRÃO, clone grátis, emoção [direção]
  voice_id "fish" ou "fish:<id>"           -> Fish Audio (scripts/fish.py): clone com referência, emoção [tags], barata
  voice_id com tracinhos (3a395dce-...)   -> Cartesia (scripts/cartesia.py): clone agora só no plano Pro (US$ 5/mês)
  qualquer outro                           -> ElevenLabs (o código de cada modo)
falar() devolve (pcm s16le mono, sr, alinhamento por letra no formato ElevenLabs).
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import cartesia, fish, inworld  # noqa: E402

VELOCIDADE = 1.0   # aceleração DEPOIS de gerar (atempo). A Fish já sai em 1.3 pela própria API; Inworld e Cartesia já falam no ritmo de reel.


def e_externa(voice_id):
    return inworld.e_inworld(voice_id) or fish.e_fish(voice_id) or cartesia.e_cartesia(voice_id)


def nome(voice_id):
    return 'Inworld' if inworld.e_inworld(voice_id) else 'Fish Audio' if fish.e_fish(voice_id) else 'Cartesia' if cartesia.e_cartesia(voice_id) else 'ElevenLabs'


def falar(texto, voice_id, sr=44100):
    if inworld.e_inworld(voice_id):
        return inworld.falar(texto, voice_id, sr=sr)
    if fish.e_fish(voice_id):
        return fish.falar(texto, voice_id, sr=sr)
    return cartesia.falar(texto, voice_id, sr=sr)


gravar_wav = cartesia.gravar_wav
