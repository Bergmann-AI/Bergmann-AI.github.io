"""Schlangenreif als Rohr entlang einer Raumkurve, Schuppen als echte Geometrie."""
import numpy as np
from math import pi

def spline(P, n):
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]
    m=len(P); h=np.diff(d); A=np.zeros((m,m)); B=np.zeros((m,3)); A[0,0]=A[-1,-1]=1
    for i in range(1,m-1):
        A[i,i-1]=h[i-1];A[i,i]=2*(h[i-1]+h[i]);A[i,i+1]=h[i]
        B[i]=6*((P[i+1]-P[i])/h[i]-(P[i]-P[i-1])/h[i-1])
    M=np.linalg.solve(A,B); t=np.linspace(0,d[-1],n*6); k=np.clip(np.searchsorted(d,t,side='right')-1,0,m-2)
    a=(d[k+1]-t)[:,None];b=(t-d[k])[:,None];H=h[k][:,None]
    C=M[k]*a**3/(6*H)+M[k+1]*b**3/(6*H)+(P[k]/H-M[k]*H/6)*a+(P[k+1]/H-M[k+1]*H/6)*b
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    s=np.linspace(0,L[-1],n)
    return np.stack([np.interp(s,L,C[:,j]) for j in range(3)],1), L[-1]

# Mittellinie aus kurve.py: x rechts, y hoch, z zum Betrachter (Ansicht b); M dreht in die Vorderansicht
_k=np.load(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'kurve.npz')); KURVE=_k['P'][::3].tolist(); M=_k['M']
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

def bau(ns=2600,nv=360,kurve=None,dick=1.,rund=False,aussen=None):
    C,L=spline(KURVE if kurve is None else kurve,ns); u=np.linspace(0,1,ns); s=u*L
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    # aussen = vom Ring weg
    m0=C.mean(0); nrm=np.linalg.svd(C-m0)[2][2]; nrm*=np.sign(nrm[2]); aus=C-m0; aus=aus-(aus@nrm)[:,None]*nrm; aus-= (aus*T).sum(1)[:,None]*T; aus/=np.linalg.norm(aus,axis=1)[:,None]
    if aussen is not None: aus=np.asarray(aussen(C,T,s,L),float); aus-=(aus*T).sum(1)[:,None]*T; aus/=np.linalg.norm(aus,axis=1)[:,None]
    seit=np.cross(aus,T)
    # Breite (seitlich) und Hoehe (radial) entlang der Laenge s
    q=L-7.6   # Laenge gegenueber dem Entwurf
    c_=min(1.,(L-2.5)/3.05); te=[L-(7.6-k)*c_ for k in (4.55,4.95,5.35,5.75,6.2,6.65,7.1,7.4)]
    ks=np.array([0,.012,.05,.12,.22,.34,.48,.66,.90,1.15,1.40,1.62,1.82,2.1,(2.1+te[0])/2]+te+[L])
    br=np.array([0,.044,.086,.124,.160,.190,.204,.206,.202,.196,.180,.150,.118,.098, .092, .094,.104,.122,.134,.124,.098,.062,.034,0])
    ho=np.array([0,.034,.066,.096,.124,.146,.156,.158,.157,.152,.136,.104,.070,.046, .040, .042,.056,.082,.100,.098,.080,.054,.030,0])
    if rund: br[12:18]=[.150,.142,.138,.134,.132,.132]; br[18:]=[.126,.108,.084,.054,.030,0]; ho[11:18]=[.130,.128,.126,.124,.120,.118,.116]; ho[18:]=[.108,.092,.072,.048,.027,0]
    br=br*dick; ho=ho*dick
    from scipy.interpolate import PchipInterpolator as PI
    w=np.maximum(PI(ks,br)(s),0.0008); h=np.maximum(PI(ks,ho)(s),0.0008)
    v=np.linspace(0,2*pi,nv,endpoint=False)          # 0 = aussen
    S,V=np.meshgrid(s,v,indexing='ij')
    # Schuppen: Rautengitter, vorne groesser
    n=6
    Ls=np.interp(s,[0,.5,1.2,2.2,4.5,5.4,6.5,7.2],[.42,.42,.38,.30,.30,.36,.30,.18])
    ph=np.r_[0,np.cumsum(np.diff(s)/((Ls[1:]+Ls[:-1])/2))][:,None]
    vv=V/(2*pi)*n
    a=ph+vv; b=ph-vv; fa=a-np.floor(a); fb=b-np.floor(b)
    d=np.minimum(np.minimum(fa,1-fa),np.minimum(fb,1-fb))
    lang=(fa+fb)/2
    rel=1-np.exp(-d/.075); pill=np.sqrt(np.clip(1-(1-np.clip(d/.5,0,1))**2,0,1))
    hoch=.62*rel+.38*pill + .22*(lang-.5)*rel
    # Kopfplatten: spiegelgleiche Zellen statt Rauten
    Sx=S; Vx=np.minimum(V,2*pi-V)
    sites=np.array([[.035,0],[.13,.0],[.12,.95],[.27,.52],[.45,.0],[.52,.98],[.30,1.72],[.66,.42],[.80,1.25],[.62,1.95],[.86,.0],[.17,2.3],[.40,2.6],[.72,2.75],[.95,.75],[.95,1.9],[.05,1.6]])
    e=np.stack([np.hypot((Sx-p[0])/.17,(Vx-p[1])/.66) for p in sites],0)
    e.sort(axis=0); kd=(e[1]-e[0])
    kopf=.75*(1-np.exp(-kd/.13))+.25*np.sqrt(np.clip(kd/1.2,0,1))
    mk=1-smooth(.74,.92,s)[:,None]
    hoch=hoch*(1-mk)+kopf*mk; grub=(np.minimum(d/.09,1))*(1-mk)+np.minimum(kd/.12,1)*mk
    # Mitte glatt poliert, Innenseite glatt
    band=(smooth(1.45,1.95,s)*(1-smooth(L-3.0,L-2.45,s)))[:,None]*(0 if rund else 1); glatt=0*band
    innen=smooth(1.75,2.05,Vx)*band+smooth(2.0,2.6,Vx)*(1-band)
    staerke=(1-.45*band)*(1-innen*smooth(.5,1.0,s)[:,None])
    amp=.022*dick*np.clip(np.minimum(w,h)/dick/.12,0,1.2)[:,None]
    disp=(hoch-.8)*amp*staerke
    # Querschnitt: Superellipse, Band innen flacher
    cu,su=np.cos(V),np.sin(V); q=2.25
    rr=(np.abs(cu)**q+np.abs(su)**q)**(-1/q)
    flach=np.where(cu<0,1-.75*band*np.abs(cu),1)
    X=(h[:,None]*rr*flach+disp)*cu; Y=(w[:,None]*rr+disp)*su
    P=C[:,None]+aus[:,None]*X[...,None]+seit[:,None]*Y[...,None]
    cav=1-(1-grub)*staerke
    return dict(nrm=nrm,P=P,cav=cav,C=C,T=T,aus=aus,seit=seit,s=s,L=L,w=w,h=h)
if __name__=='__main__':
    r=bau(400,60); print(r['L'],r['P'].shape,r['P'].min((0,1)),r['P'].max((0,1)))
