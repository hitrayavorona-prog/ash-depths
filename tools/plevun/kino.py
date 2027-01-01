# Кадры kino.js -> фильм: python kino.py папка фильм.mp4 (нужны pillow и ffmpeg)
import sys,json,os,subprocess,glob
from PIL import Image
D=sys.argv[1]; out=sys.argv[2]; Z=4; L=json.load(open(D+'/log.json')); n=max(map(len,L)); S=112
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{4*S*3}x{2*S*3}','-r','30','-i','-',*(['-f','s16le','-ar','44100','-ac','1','-i',D+'/snd.raw','-c:a','aac','-b:a','128k','-shortest'] if os.path.exists(D+'/snd.raw') else []),'-c:v','libx264','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
for i in range(n):
    W=Image.new('RGB',(4*S,2*S))
    for o in range(8):
        W.paste(Image.open(f'{D}/{o}_{min(i,len(L[o])-1):04}.png').convert('RGB'),(o%4*S,o//4*S))
    ff.stdin.write(W.resize((4*S*3,2*S*3),0).tobytes())
ff.stdin.close(); ff.wait()
