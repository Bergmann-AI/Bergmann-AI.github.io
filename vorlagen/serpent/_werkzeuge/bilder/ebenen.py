import cv2, numpy as np
from scipy.interpolate import PchipInterpolator as PI
from scipy.ndimage import gaussian_filter as gf
im=cv2.imread('schlange_4k.png').astype(np.float32); a=cv2.imread('schlange_a.png',0).astype(np.float32)/255
H,W=a.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# rote Saeume rechts/unten entfernen (roter Grund, der noch in der Maske steckt)
red=cv2.GaussianBlur(im[...,2]-np.maximum(im[...,1],im[...,0]),(0,0),3); lum=cv2.GaussianBlur(im.mean(2),(0,0),3)
sat=red/(im[...,2]+8)
ziel=(xx>2560)|((xx>2400)&(yy>1950)); k=np.clip((red-34)/26,0,1)*ziel; k=cv2.GaussianBlur(k,(0,0),2)
a2=a*(1-np.clip(k*1.5,0,1)); a2=np.where(ziel,np.clip((cv2.GaussianBlur(a2,(0,0),1.6)-.35)/.5,0,1),a2)
# Kopf-/Koerperform wie im Video: Raum unter dem Kinn enger, rechts schmaler
def karte(p): x,y=zip(*p); return PI(x,y)
fy=karte([(0,0),(900,900),(1230,1230),(1400,1318),(1560,1400),(1700,1512),(2160,1920)]); fx=karte([(0,0),(2300,2300),(2800,2800),(3000,2965),(3250,3130),(3500,3270),(3840,3450)])
oy=np.arange(1920); ox=np.arange(3400)
iy=np.interp(oy,fy(np.arange(H)),np.arange(H)); ix=np.interp(ox,fx(np.arange(W)),np.arange(W))
X0,X1,Y0=560,3400,420
mx,my=np.meshgrid(np.arange(X0,X1,dtype=np.float32),np.arange(Y0,1920,dtype=np.float32))
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# 1) Kopf laeuft zur Schnauze spitzer zu (im Zielbild gerechnet)
cx=2304.; 
def spitz(mx,my):
    w=(1-st(2720,3080,mx))*st(1560,1760,mx+0*my)*(1-st(1345,1430,my))
    t=1-.215*st(900,1300,my); return cx+(mx-cx)/(1+(t-1)*w), my
def auge(mx,my,ex,ey,m,r):
    d=np.hypot((mx-ex)/r,(my-ey)/(r*1.25)); k=1-(1-1/m)*(1-st(.45,1,d)); return ex+(mx-ex)*k, ey+(my-ey)*k
mx2,my2=spitz(mx,my)
mx2,my2=auge(mx2,my2,1958,808,1.24,235); mx2,my2=auge(mx2,my2,2652,808,1.24,235)
# 2) Koerper vorn faellt nach links ab wie im Video
links=np.interp(mx2,[560,1000,1300,1560,1900,2300],[760,470,260,120,28,0]); links=np.where(my2>1260,links*st(1260,1420,my2),0)
my2=my2-links
mx2=np.interp(mx2,ox,ix).astype(np.float32); my2=np.interp(my2,oy,iy).astype(np.float32); mx,my=mx2,my2
# 3) Hals hinter dem Kopf unscharf, Tiefe wie bei einer Kamera
nk=st(2790,2900,xx)*(1-st(1180,1420,yy-(xx-3300)*.25)); nk=cv2.GaussianBlur(nk.astype(np.float32),(0,0),30)
bl=[im]+[cv2.GaussianBlur(im,(0,0),q) for q in (4,9)]
im=im*(1-np.clip(nk*2,0,1))[...,None]+bl[1]*np.clip(nk*2,0,1)[...,None]; im=im*(1-np.clip(nk*2-1,0,1))[...,None]+bl[2]*np.clip(nk*2-1,0,1)[...,None]
a2=np.where(xx>2560,np.clip((cv2.GaussianBlur(a2.astype(np.float32),(0,0),9)-.40)/.35,0,1),a2)
# 4) dunkler, haerter, rotes Streiflicht links am Koerper
L=im.mean(2,keepdims=True)/255; im=im*(.52+.62*st(.10,.62,L)); im=im*np.float32([.97,.97,1.02])
kante=cv2.GaussianBlur(a2.astype(np.float32),(0,0),26); im=im*(.45+.55*st(.5,.97,kante))[...,None]
ro=(1-st(1050,1900,xx-(yy-1650)*.75))*st(1500,1640,yy); lm=im.mean(2)/255
im=im*(1-ro[...,None]*.55)+np.dstack([lm*38,lm*14,np.clip(lm*620,0,235)])*ro[...,None]
kr=(1-st(1780,2020,xx))*(1-st(1300,1500,yy)); im[...,2]+=np.clip(im[...,2]-im[...,1],0,255)*kr*.35
im=np.clip(im,0,255).astype(np.float32)
rgba=np.dstack([im*1.0,a2*255]); rgba[...,:3]*=1; 
# Rand mit Nachbarfarbe fuellen, damit beim Skalieren kein roter Saum entsteht
in_=(a2>.9).astype(np.float32); w=cv2.GaussianBlur(in_,(0,0),7)+1e-4; fill=cv2.GaussianBlur(im*in_[...,None],(0,0),7)/w[...,None]
rgba[...,:3]=im*in_[...,None]+fill*(1-in_[...,None])
o=cv2.remap(rgba,mx,my,cv2.INTER_AREA if False else cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE).clip(0,255)
em=np.zeros((H,W),np.uint8)
L=[(1960,705),(1978,722),(1992,748),(2000,775),(2010,800),(2015,840),(2012,875),(2000,900),(1980,908),(1960,905),(1940,885),(1922,860),(1908,830),(1904,800),(1910,765),(1925,735),(1943,712)]
R=[(2640,708),(2625,735),(2612,760),(2602,785),(2597,810),(2596,850),(2600,880),(2612,903),(2640,908),(2665,900),(2685,870),(2700,840),(2708,800),(2704,765),(2690,735),(2668,713)]
for p in (L,R): cv2.fillPoly(em,[np.array(p,np.int32)],255)
em=cv2.GaussianBlur(em,(0,0),4); e2=cv2.remap(em,mx,my,cv2.INTER_LINEAR)
print('Schlange',o.shape)
cv2.imwrite('snake_layer.png',o.astype(np.uint8)); cv2.imwrite('eye_layer.png',e2)
np.save('map.npy',np.array([X0,Y0]))
# Hintergrund, Farben aus dem Video abgelesen
v=cv2.imread('../v/e_hero.png').astype(np.float32); BW,BH=2560,1549
pts=[(8,70),(8,200),(8,330),(8,440),(200,60),(210,390),(330,420),(380,60),(345,100),(560,60),(560,120),(740,60),(740,130),(300,460),(440,500),(790,580),(830,590),(700,605),(930,60),(1130,140),(1120,300),(1180,400),(1250,400),(1330,250),(1330,400),(1330,540),(1170,480),(1100,60),(1040,330),(900,60),(1200,60)]
P=np.array(pts,float); C=np.array([np.median(v[max(0,y-5):y+6,max(0,x-5):x+6].reshape(-1,3),0) for x,y in pts])
from scipy.interpolate import RBFInterpolator
gx,gy=np.meshgrid(np.linspace(0,1339,160),np.linspace(0,810,97)); rb=RBFInterpolator(P,C,kernel='thin_plate_spline',smoothing=60)
G=rb(np.c_[gx.ravel(),gy.ravel()]).reshape(97,160,3); lo=np.array([10,0,26]); G=np.clip(G,lo,[24,2,175]); G=gf(G,(5,5,0)); G=cv2.resize(G.astype(np.float32),(BW,BH),interpolation=cv2.INTER_CUBIC)
# Leuchten unter dem Kinn
yy,xx=np.mgrid[0:BH,0:BW].astype(np.float32); X=xx/BW*1339; Y=yy/BH*810
gl=np.exp(-(((X-560)/330)**2+((Y-470)/170)**2)); G=G*(1-.35*gl[...,None])+np.float32([20,2,168])*.35*gl[...,None]
def coil(edge,rim,soft,dunkel=(9,7,15),belly=(17,13,25),bx=(0,700),rimw=16,bh=120,strength=1.0):
    global G
    ex,ey=zip(*edge); f=PI(ex,ey,extrapolate=True); d=Y-f(np.clip(X,ex[0],ex[-1]))-np.clip(X-ex[-1],0,None)*(1.2 if ey[-1]>800 else 0)-np.clip(ex[0]-X,0,None)*(1.2 if ey[0]>800 else 0)
    m=np.clip(d/soft+.5,0,1); m=m*m*(3-2*m); m*=np.clip((X-bx[0])/40+.5,0,1)*np.clip((bx[1]-X)/90+.5,0,1)
    r=np.exp(-((d-rimw*.35)/rimw)**2)*rim(X)
    b=np.exp(-((d-bh*.55)/(bh*.38))**2)
    c=np.float32(dunkel)*(1-b[...,None])+np.float32(belly)*b[...,None]+np.float32([24,10,190])*r[...,None]
    G=G*(1-m[...,None]*strength)+c*m[...,None]*strength
g=lambda x,c,w:np.exp(-((x-c)/w)**2)
coil([(-60,560),(0,505),(60,486),(130,479),(250,487),(400,512),(520,545),(640,590),(760,650),(900,745),(1010,850)],lambda x:.50*g(x,40,130)+.20*g(x,330,220),26,bx=(-200,2600),rimw=15,bh=135)
coil([(930,850),(1010,735),(1090,640),(1150,596),(1200,578),(1250,582),(1339,606)],lambda x:.22*g(x,1240,70),24,bx=(700,2600),rimw=12,bh=110)
coil([(-60,730),(40,668),(120,640),(250,622),(420,618),(600,650),(780,745),(900,860)],lambda x:.26*g(x,170,120)+.12*g(x,380,150),24,bx=(-200,2600),rimw=13,bh=120)
coil([(1020,860),(1110,775),(1200,735),(1339,712)],lambda x:.15*g(x,1300,80),22,bx=(800,2600),rimw=12,bh=100)
G[...,0]=np.minimum(G[...,0],G[...,2]*.24+3); vg=1-.28*np.clip((np.hypot((X-670)/760,(Y-400)/520)-.62),0,1); G*=vg[...,None]
rng=np.random.default_rng(3); G=np.clip(G+rng.normal(0,1.1,G.shape[:2])[...,None],0,255)
cv2.imwrite('grund_rot.png',G.astype(np.uint8))
# Probe: Zusammenbau 1339x810
s=.512; S=cv2.imread('snake_layer.png',-1).astype(np.float32); ph,pw=S.shape[:2]; S=cv2.resize(S,(int(pw*s),int(ph*s)),interpolation=cv2.INTER_AREA)
bg=cv2.resize(G.astype(np.float32),(1339,810),interpolation=cv2.INTER_AREA); x0=int(645+(X0-2304)*s); y0=int(375+(Y0-880)*s); print(x0,y0,S.shape)
for y in range(810):
    sy=y-y0
    if 0<=sy<S.shape[0]:
        xs=np.arange(max(0,x0),min(1339,x0+S.shape[1])); q=S[sy,xs-x0]; al=q[:,3:]/255; bg[y,xs]=bg[y,xs]*(1-al)+q[:,:3]*al
cv2.imwrite('probe.jpg',bg)
cv2.imwrite('vergleich.jpg',np.vstack([v[:,:1339],bg]))
