# Лист проверки: кадры с наложенным скелетом (красный — правая сторона, синий — левая). python3 skelet_show.py <выход.png> <состояние>/<движение>
import sys,os,glob,json
from PIL import Image,ImageDraw
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T);K=json.load(open(R+'/src/skelet.json'))
B=[('NECK','RIGHT SHOULDER','r'),('RIGHT SHOULDER','RIGHT ELBOW','r'),('RIGHT ELBOW','RIGHT ARM','r'),('NECK','LEFT SHOULDER','b'),('LEFT SHOULDER','LEFT ELBOW','b'),('LEFT ELBOW','LEFT ARM','b'),
   ('RIGHT HIP','RIGHT KNEE','r'),('RIGHT KNEE','RIGHT LEG','r'),('LEFT HIP','LEFT KNEE','b'),('LEFT KNEE','LEFT LEG','b'),('NECK','NOSE','g')]
C={'r':(255,70,60),'b':(80,150,255),'g':(120,255,120)}
def main(out,spec,Z=5):
    st,name=spec.split('/');fs=sorted(glob.glob(f'{R}/src/{st}/anim/{name}/east/*.png'));cr=(10,2,90,92);cw=(cr[2]-cr[0])*Z;ch=(cr[3]-cr[1])*Z;per=6
    S=Image.new('RGB',(per*cw,((len(fs)+per-1)//per)*ch),(52,48,46));d=ImageDraw.Draw(S)
    for i,f in enumerate(fs):
        im=Image.open(f).convert('RGBA').crop(cr).resize((cw,ch),Image.NEAREST);X=(i%per)*cw;Y=(i//per)*ch;S.paste(im,(X,Y),im);k=K.get(f'{spec}/{os.path.basename(f)[:-4]}')
        d.text((X+4,Y+4),str(i),fill=(255,255,255))
        if not k:continue
        P=lambda n:(X+(k[n][0]-cr[0])*Z,Y+(k[n][1]-cr[1])*Z)
        for a,b,c in B:
            if a in k and b in k:d.line([P(a),P(b)],fill=C[c],width=2)
        for n in ('RIGHT ARM','LEFT ARM'):
            x,y=P(n);d.ellipse((x-5,y-5,x+5,y+5),outline=C['r' if n[0]=='R' else 'b'],width=2)
    S.save(out);print(out,S.size)
if __name__=='__main__':main(sys.argv[1],sys.argv[2])
