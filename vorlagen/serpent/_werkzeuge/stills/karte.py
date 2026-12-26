import sys; sys.path.insert(0,'gen'); from satin import *
from PIL import Image
W,H=960,1094; k=4; X,Y=np.meshgrid(np.arange(0,W,k,dtype=np.float32),np.arange(0,H,k,dtype=np.float32)); Z=np.zeros(X.shape,np.float32)
for f in [dict(p=[(-200,560),(260,470),(640,250),(1160,60)],w=185,h=96,asy=.45), dict(p=[(-200,180),(260,120),(620,-60)],w=150,h=70,asy=.3),
 dict(p=[(-200,900),(300,860),(700,640),(1160,470)],w=170,h=84,asy=-.35), dict(p=[(260,1220),(560,1040),(1160,860)],w=150,h=70,asy=.4), dict(p=[(-160,1180),(120,1050),(360,900)],w=110,h=46)]: Z+=falte(X,Y,**f)
r=np.random.default_rng(5); n=cv2.GaussianBlur(r.normal(0,1,X.shape).astype(np.float32),(0,0),16); Z+=n/n.std()*6; Z=cv2.GaussianBlur(cv2.resize(cv2.GaussianBlur(Z,(0,0),4),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),8)
c=licht(Z,.95,p=13,amb=.08,L=((-.35,-.75,.62,1.0),(.6,-.3,.6,.35),(.1,.9,.35,.10))); l=c.max(2); q=np.interp(l,[0,.2,.42,.66,.9,1],[.05,.12,.26,.44,.66,.8])
x,y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H)); q=q*(1.10-.75*np.clip(y-.15,0,1)); rgb=np.dstack([.10+.78*q,.0+.09*q**1.7,.018+.12*q**1.5])
rgb=cv2.GaussianBlur(rgb,(0,0),12)+r.normal(0,.006,(H,W))[...,None]
v=np.array(Image.open('stills/viper.png').convert('RGBA')).astype(np.float32)/255; a=v[...,3]
s=cv2.GaussianBlur(np.roll(np.roll(a,34,0),24,1),(0,0),26)*.62; rgb=rgb*(1-s)[...,None]; o=v[...,:3]*np.float32([1.04,1.0,.96])*a[...,None]+rgb*(1-a[...,None])
Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save('stills/karte_viper.png')
