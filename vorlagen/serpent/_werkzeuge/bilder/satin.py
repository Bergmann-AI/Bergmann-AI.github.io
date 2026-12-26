"""Satin aus einer gezeichneten Hoehenkarte: Falten sind Kurven, das Licht wird daraus gerechnet."""
import cv2, numpy as np
from scipy.interpolate import splprep, splev
def bogen(p,n=260):
    p=np.array(p,float); k=min(3,len(p)-1); tck,_=splprep(p.T,s=0,k=k); return np.stack(splev(np.linspace(0,1,n),tck),1)
def falte(X,Y,p,w,h,w2=None,h2=None,asy=0.):
    q=bogen(p); n=len(q); best=np.full(X.shape,1e9,np.float32); arg=np.zeros(X.shape,np.int32); sgn=np.zeros(X.shape,np.float32)
    T=np.gradient(q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    for i in range(0,n,3):
        dx=X-q[i,0]; dy=Y-q[i,1]; d=dx*dx+dy*dy; m=d<best; best[m]=d[m]; arg[m]=i; sgn[m]=(dx*T[i,1]-dy*T[i,0])[m]
    t=arg/(n-1.); W=w+(((w2 or w)-w)*t); Hh=h+(((h if h2 is None else h2)-h)*t); d=np.sqrt(best); W=W*(1+asy*np.tanh(sgn/20)); ends=np.clip(np.minimum(t,1-t)/.12,0,1)*.6+.4
    return Hh*np.exp(-(d/W)**2)*ends
def licht(H,scale,farbe=(.23,.012,.035),glanz=(.86,.26,.33),L=((-.45,-.65,.62,1.0),(.65,-.35,.55,.55),(.1,.9,.35,.18)),p=15,amb=.10):
    gy,gx=np.gradient(H); N=np.dstack([-gx*scale,-gy*scale,np.ones_like(H)]); N/=np.linalg.norm(N,axis=2,keepdims=True); V=np.array([0,0,1.])
    o=np.zeros(H.shape+(3,)); f=np.array(farbe); g=np.array(glanz)
    o+=f*amb
    for x,y,z,s in L:
        l=np.array([x,y,z]); l/=np.linalg.norm(l); h=l+V; h/=np.linalg.norm(h); nl=np.clip(N@l,0,1); nh=np.clip(N@h,0,1)
        o+=s*(f*nl[...,None]*1.15+g*(nh**p*nl**.6)[...,None]*.55+g*(nh**(p*5)*nl)[...,None]*.35)
    return np.clip(o,0,1)   # RGB linear-ish
