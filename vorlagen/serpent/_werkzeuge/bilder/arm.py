import cv2, numpy as np
h=cv2.imread('web/hand_rgba.png',-1).astype(np.float32); H,W=h.shape[:2]; f=W/1200
v=cv2.imread('v/e_arm.png').astype(np.float32)
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# Achse im Foto (1200er Mass) und auf der Seite (1339er Mass)
O=np.array([612.,303.]); wf=np.radians(34.5); D=np.array([np.cos(wf),np.sin(wf)]); N=np.array([-D[1],D[0]])
Os=np.array([690.,452.]); ws=np.radians(42.5); d=np.array([np.cos(ws),np.sin(ws)]); n=np.array([-d[1],d[0]]); S=2.28
t=np.arange(-900,900,1.)
sig=1-.36*st(40,260,t)-.20*st(-40,-330,t)      # Massstab quer
tau=1-.52*st(10,90,t)*(1-st(300,360,t))-.36*st(300,360,t)-.16*st(-40,-330,t)
u=np.cumsum(tau); u-=np.interp(0,t,u)
A=1.15; X0,X1,Y0,Y1=-700,1560,-330,960
gx,gy=np.meshgrid(np.arange(X0,X1,1/A),np.arange(Y0,Y1,1/A)); p=np.stack([gx-Os[0],gy-Os[1]],-1)/S
a=p@d; q=p@n; tt=np.interp(a,u,t)
ap=a*S; kL=np.interp(ap,[-900,-450,-250,0,140,260,2000],[.50,.50,.56,.80,.93,1,1]); kU=np.interp(ap,[-900,-450,-250,-60,120,2000],[1.55,1.55,1.28,1.06,1,1])
kL=cv2.GaussianBlur(kL,(0,0),40); kU=cv2.GaussianBlur(kU,(0,0),40); m=st(-70,70,q*S); kk=kU*(1-m)+kL*m; qp=q; q=q/kk
qq=q/np.interp(tt,t,sig)
mx=((O[0]+tt*D[0]+qq*N[0])*f).astype(np.float32); my=((O[1]+tt*D[1]+qq*N[1])*f).astype(np.float32)
# am Rand nichts Abgeschnittenes: rechts laeuft der Aermel bis zum Bildrand, darum spiegeln
al=h[...,3]/255; inn=(al>.95).astype(np.float32); w=cv2.GaussianBlur(inn,(0,0),5)+1e-4; fill=cv2.GaussianBlur(h[...,:3]*inn[...,None],(0,0),5)/w[...,None]
h[...,:3]=h[...,:3]*inn[...,None]+fill*(1-inn[...,None])
o=cv2.remap(h,mx,my,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT_101)
o[...,3]=np.where((mx<0)|(my<0),0,o[...,3])
c=np.clip(o[...,:3]/255,0,1)
# Haut glaetten: Haerchen und Poren raus, Form bleibt; feine Koernung zurueck
y=(c*255).astype(np.uint8); b1=y
for _ in range(3): b1=cv2.bilateralFilter(b1,0,16,9)
b1=cv2.medianBlur(b1,9); b1=cv2.GaussianBlur(b1,(0,0),2.4)
rg=np.random.default_rng(4).normal(0,1,c.shape[:2]).astype(np.float32); rg=cv2.GaussianBlur(rg,(0,0),1.1); rg2=cv2.GaussianBlur(np.random.default_rng(5).normal(0,1,c.shape[:2]).astype(np.float32),(0,0),2.6)
det=(c-cv2.GaussianBlur(c,(0,0),3)); c0=c; c=np.clip(b1/255.+det*.16+(rg*.010+rg2*.022)[...,None],0,1); L=c0@np.float32([.114,.587,.299])
sl=np.clip((c[...,2]-c[...,1]*1.9-.02)/.10,0,1); sl=cv2.GaussianBlur(sl,(0,0),3)*st(120,200,tt)
# Haut: dunkler, waermer, unten im Schatten wie im Video
Ls=c@np.float32([.114,.587,.299]); kv=lambda ys: np.interp(Ls,[0,.12,.25,.38,.50,.62,.8,1],ys).astype(np.float32)
sk=np.dstack([kv([0,.035,.09,.165,.30,.42,.60,.8]),kv([0,.055,.15,.265,.44,.58,.76,.9]),kv([.01,.13,.31,.50,.70,.83,.95,1])]); sk=sk*.86+c*np.float32([.9,.9,1])*.14
qn=q*S; qn=qp*S; sh=1-.60*st(25,185,qn+np.clip(-a*S*.06,0,40))-.16*st(-60,-170,qn)*st(100,-50,a*S); sh*=1-.25*st(-120,-620,a*S)
sk*=sh[...,None]
g=cv2.GaussianBlur(L,(0,0),2.2); g=np.clip((g-.05)/.42,0,1); sat=np.dstack([.02+.30*g**2.2,.0+.17*g**2.6,.10+.72*g**1.45])
r=sk*(1-sl[...,None])+sat*sl[...,None]
o[...,:3]=np.clip(r,0,1)*255
print(o.shape); cv2.imwrite('web/arm.png',o.astype(np.uint8))
# Probe
P=v.copy(); bg=np.zeros((810,1339,3),np.float32); 
yy,xx=np.mgrid[0:810,0:1339]; gl=np.exp(-(((xx-900)/330)**2+((yy-220)/230)**2)); bg[:]=np.float32([10,0,30]); bg+=gl[...,None]*np.float32([8,0,52])
q0=cv2.resize(o,(int(o.shape[1]/A),int(o.shape[0]/A)),interpolation=cv2.INTER_AREA)[-Y0:-Y0+810,-X0:-X0+1339]; b=q0[...,3:]/255; bg=bg*(1-b)+q0[...,:3]*b
cv2.imwrite('web/arm_probe.jpg',np.vstack([v[:,:1339],bg]))
for (x,y) in [(300,250),(450,250),(560,260),(400,360),(500,430),(700,470),(850,550),(700,600),(780,700),(1150,480),(1100,650),(1000,780),(900,220),(1200,300),(300,600),(600,650)]: print((x,y),v[y-4:y+5,x-4:x+5].mean((0,1)).round()[::-1],bg[y-4:y+5,x-4:x+5].mean((0,1)).round()[::-1])
