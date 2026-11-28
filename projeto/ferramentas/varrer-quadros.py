# Uso: python3 ferramentas/varrer-quadros.py exports/<video>.mp4 ...  — rodar antes de toda entrega.
# O render às vezes sai com 1 quadro "picotado" (falha intermitente); corrigir com ffmpeg freezeframes (replace = quadro anterior).
# Varredura de quadros "picotados" (tiras repetidas): periodicidade vertical forte.
import subprocess, sys, numpy as np
def c(r,p): return np.corrcoef(r[:-p],r[p:])[0,1]
for f in sys.argv[1:]:
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf","scale=64:114,format=gray","-f","rawvideo","-"],capture_output=True).stdout
    s=np.frombuffer(raw,np.uint8).reshape(-1,114,64).astype(float); bad=[]
    for i,fr in enumerate(s):
        r=fr.mean(axis=1); r=r-r.mean()
        if r.std()<2: continue
        for p in range(14,40):
            cp=c(r,p)
            if cp>0.8 and cp-c(r,p//2)>0.4: bad.append(i); break
    print(f, "picotados:", bad)
