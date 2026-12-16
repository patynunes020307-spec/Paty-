# Rotoscopia local (recorte da pessoa) para o efeito "palavra atrás da pessoa".
#
#   python3 scripts/recortar-pessoa.py <video em public/> <quadro_inicial> <quadro_final> <pasta de saída em public/>
#
# Usa o Robust Video Matting (modelo ONNX em .tmp/rvm/rvm.onnx, roda na CPU, nada vai para a nuvem).
# Para cada quadro n do intervalo grava, na pasta de saída:
#   n.jpg  — o quadro inteiro (fundo)
#   n.webp — só a pessoa, com transparência (frente)
# Os dois saem do mesmo quadro decodificado, então ficam sempre alinhados.
# O vídeo de origem precisa ser 30 fps constantes (as cópias de trabalho em public/brutos são).
# Nunca toca em originais/.

import os
import subprocess
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image

AQUECIMENTO = 30  # quadros processados antes do intervalo, para o modelo estabilizar o recorte

def main():
    video, inicio, fim, saida = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    raiz = os.path.join(os.path.dirname(__file__), "..")
    entrada = os.path.join(raiz, "public", video)
    pasta = os.path.join(raiz, "public", saida)
    os.makedirs(pasta, exist_ok=True)

    sonda = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
         "-of", "csv=p=0", entrada], capture_output=True, text=True, check=True).stdout.strip()
    w, h = map(int, sonda.split(","))

    primeiro = max(0, inicio - AQUECIMENTO)
    proc = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-i", entrada, "-vf",
         f"select=between(n\\,{primeiro}\\,{fim})", "-vsync", "0",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)

    sess = ort.InferenceSession(os.path.join(raiz, ".tmp", "rvm", "rvm.onnx"),
                                providers=["CPUExecutionProvider"])
    rec = [np.zeros([1, 1, 1, 1], dtype=np.float32)] * 4
    reducao = np.array([0.25], dtype=np.float32)

    n = primeiro
    tam = w * h * 3
    while n <= fim:
        bruto = proc.stdout.read(tam)
        if len(bruto) < tam:
            break
        rgb = np.frombuffer(bruto, dtype=np.uint8).reshape(h, w, 3)
        src = (rgb.astype(np.float32) / 255.0).transpose(2, 0, 1)[None]
        fgr, pha, *rec = sess.run(None, {"src": src, "r1i": rec[0], "r2i": rec[1], "r3i": rec[2],
                                          "r4i": rec[3], "downsample_ratio": reducao})
        if n >= inicio:
            alfa = (pha[0, 0] * 255).clip(0, 255).astype(np.uint8)
            Image.fromarray(rgb).save(os.path.join(pasta, f"{n}.jpg"), quality=92)
            rgba = np.dstack([rgb, alfa])
            Image.fromarray(rgba, "RGBA").save(os.path.join(pasta, f"{n}.webp"), quality=90)
        n += 1
    proc.stdout.close()
    proc.wait()
    print(f"{pasta}: quadros {inicio}–{min(n - 1, fim)}")

if __name__ == "__main__":
    main()
