import sys; sys.path.insert(0,'gen'); from satin import *
A=1.15; X0,X1,Y0,Y1=-700,1560,-330,960
X,Y=np.meshgrid(np.arange(X0,X1,1/A,dtype=np.float32),np.arange(Y0,Y1,1/A,dtype=np.float32))
a=cv2.imread('web/arm.png',-1).astype(np.float32); X=X[:a.shape[0],:a.shape[1]]; Y=Y[:a.shape[0],:a.shape[1]]
XX,YY=X,Y; X=X[::3,::3]; Y=Y[::3,::3]; H=np.zeros(X.shape,np.float32)
for f in [dict(p=[(985,560),(1080,585),(1150,640),(1155,705),(1110,760),(1130,830),(1210,900)],w=44,h=60,asy=.35),
 dict(p=[(1020,520),(1090,470),(1155,436),(1225,500),(1290,590),(1360,700),(1440,820)],w=60,h=62,asy=-.3),
 dict(p=[(860,690),(950,640),(1040,650),(1080,700),(1020,770),(1000,850)],w=36,h=38),
 dict(p=[(1200,560),(1240,650),(1235,740),(1290,830),(1380,900)],w=40,h=46,asy=.3),
 dict(p=[(800,800),(880,760),(940,800),(960,880)],w=40,h=34),
 dict(p=[(1400,560),(1450,680),(1530,790)],w=50,h=40)]: H+=falte(X,Y,**f)
r=np.random.default_rng(2); n=cv2.GaussianBlur(r.normal(0,1,X.shape).astype(np.float32),(0,0),22); H+=n/n.std()*9; H=cv2.GaussianBlur(H,(0,0),4.2); X,Y=XX,YY; H=cv2.GaussianBlur(cv2.resize(H,(X.shape[1],X.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),4)
c=licht(H,1.15,p=22,amb=.05); lu=c.max(2); k=np.interp(lu,[0,.18,.40,.62,.85,1],[.0,.05,.17,.42,.78,.95]); c=np.dstack([.055+.66*k,.0+.17*k**1.5,.012+.26*k**1.25])
# Umriss: Oeffnung und Oberkante
o=bogen([(1006,534),(930,588),(860,655),(805,735),(772,830),(760,990)],80); k=bogen([(1006,534),(1060,492),(1110,455),(1156,431),(1200,442),(1250,492),(1310,560),(1400,660),(1600,820)],120)
poly=np.vstack([o[::-1],k,[(1700,1100),(760,1100)]]); m=np.zeros(X.shape,np.uint8); cv2.fillPoly(m,[np.round((poly-[X0,Y0])*A*16).astype(np.int32)],255,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),1.1).astype(np.float32)/255
d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)/A
kante=np.clip(d/70,0,1); c=c*(.40+.60*kante**.7)[...,None]; c+=np.array([.20,.03,.055])*np.exp(-((d-3.5)/2.6)**2)[...,None]*.55*(Y>440)[...,None]
c=c*(1-.55*np.clip((Y-640)/330,0,1)*np.clip((X-1050)/300,0,1))[...,None]
c=np.clip(c,0,1); c=(c*255)[...,::-1]
# dahinter liegendes Stueck links vom Arm
b=np.zeros(X.shape,np.uint8); pb=bogen([(655,960),(662,830),(690,780),(735,738),(800,720)],50); cv2.fillPoly(b,[np.round((np.vstack([pb,[(900,960)]])-[X0,Y0])*A).astype(np.int32)],255); b=cv2.GaussianBlur(b,(0,0),1.6).astype(np.float32)/255
bc=np.clip(licht(cv2.GaussianBlur(H,(0,0),8)+falte(X,Y,[(665,900),(690,800),(740,745)],16,26),1.5,amb=.12)*.42,0,1)*255
al=a[...,3]/255; al=np.clip((cv2.GaussianBlur(np.pad(al,40,mode="edge"),(0,0),11)[40:-40,40:-40]-.40)/.16,0,1)
rgb=a[...,:3]
# alten Aermel wegschneiden: Haut unter dem neuen Aermel weiterfuehren
ro=np.clip((rgb[...,2]-rgb[...,1]*2.6-12)/20,0,1); ro=cv2.dilate(ro,np.ones((9,9)))*(X>820)*(Y>430); ok=((1-ro)*al).astype(np.float32); kl=lambda z,q:cv2.resize(cv2.GaussianBlur(cv2.resize(z,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),q/4),(X.shape[1],X.shape[0])); w=kl(ok,22)+1e-4; fi=kl(rgb*ok[...,None],22)/w[...,None]; rgb=rgb*(1-ro[...,None])+fi*ro[...,None]
# Schatten des Aermels auf der Haut
s=cv2.GaussianBlur(m,(0,0),16)*(1-m); rgb=rgb*(1-.85*s)[...,None]
# Sehnen auf dem Handruecken
for (p,s) in [(((640,330),(560,190),(500,40),(470,-60)) ,.12),(((600,330),(500,190),(420,50),(380,-60)) ,.15),(((560,330),(440,200),(340,70),(290,-30)) ,.14),(((500,350),(370,230),(260,130),(200,60)) ,.09)]:
    gr=lambda z:cv2.GaussianBlur(cv2.resize(z,(X.shape[1],X.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),5); f=gr(falte(X[::4,::4],Y[::4,::4],p,17,1.)); g=gr(falte(X[::4,::4],Y[::4,::4],[(x-26,y+16) for x,y in p],22,1.)); rgb=rgb*(1+s*f-s*1.1*g)[...,None]
lum=rgb.mean(2,keepdims=True); rgb=rgb+np.float32([-3,0,9])*np.clip(1-lum/90,0,1)*np.clip(lum/20,0,1); rgb=np.clip(rgb,0,255); out=rgb*(1-m[...,None])+c*m[...,None]; oa=np.maximum(al,m)
out=out*(oa/(oa+b*(1-oa)+1e-5))[...,None]+bc[...,::-1]*(b*(1-oa)/(oa+b*(1-oa)+1e-5))[...,None]; oa=oa+b*(1-oa)
O=np.dstack([out,oa*255]).clip(0,255).astype(np.uint8); cv2.imwrite('web/arm2.png',O)
v=cv2.imread('v/e_arm.png').astype(np.float32); yy,xx=np.mgrid[0:810,0:1339]; gl=np.exp(-(((xx-900)/330)**2+((yy-220)/230)**2)); bg=np.zeros((810,1339,3),np.float32)+np.float32([10,0,30]); bg+=gl[...,None]*np.float32([8,0,52])
q=cv2.resize(O.astype(np.float32),(int(O.shape[1]/A),int(O.shape[0]/A)),interpolation=cv2.INTER_AREA)[-Y0:-Y0+810,-X0:-X0+1339]; k=q[...,3:]/255; bg=bg*(1-k)+q[...,:3]*k
cv2.imwrite('web/arm_probe.jpg',np.vstack([v[:,:1339],bg]))
