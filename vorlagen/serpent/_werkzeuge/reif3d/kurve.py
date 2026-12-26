import numpy as np
from scipy.optimize import minimize
from scipy.interpolate import CubicSpline
A=np.array([(-.48,.25),(-.23,.48),(.05,.70),(.34,.75),(.62,.68),(.84,.54),(.96,.27),(.89,-.09),(.70,-.41),(.34,-.71),(-.12,-.82),(-.59,-.77),(-.87,-.57),(-.95,-.32),(-.80,-.11),(-.48,.02),(-.12,.11),(.23,.23),(.46,.36)])
B=np.array([(-1.11,.35),(-.96,.71),(-.68,.97),(-.33,1.03),(.05,.97),(.43,.77),(.92,.36),(1.19,-.10),(1.19,-.57),(.98,-.92),(.57,-1.09),(.01,-1.0),(-.54,-.77),(-1.02,-.51),(-1.21,-.10),(-1.13,.16),(-.82,.39),(-.33,.57)])
B[:,1]*=.9; B[:,0]*=.93
par=lambda P:np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
def R(y,e,r):
    cy,sy,ce,se,cr,sr=np.cos(y),np.sin(y),np.cos(e),np.sin(e),np.cos(r),np.sin(r)
    Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]); X=np.array([[1,0,0],[0,ce,-se],[0,se,ce]]); Z=np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]]); return Z@X@Y   # x rechts, y hoch, z zum Betrachter
n=40
def daten():
    a=par(A);b=par(B); u=np.linspace(0,1,n); return CubicSpline(a/a[-1],A)(u), CubicSpline(b/b[-1],B)(u)
a,b=daten()
def solve(p,full=False):
    y,e,r=p[:3]; q=p[3:3+6]; u=np.linspace(0,1,n); w=u+np.interp(u,np.linspace(0,1,8),np.r_[0,q,0])*1.0; w=np.clip(w,0,1)
    bb=np.stack([np.interp(w,u,b[:,k]) for k in (0,1)],1); M=R(y,e,r); 
    # Unbekannt: Tiefe t je Punkt; Punkt=(bx,by,t) in Ansicht b, a = M[:2] P
    c=(a-bb.mean(0)*0); base=bb@M[:2,:2].T; m=M[:2,2]; off=(a-base).mean(0)*0
    t=((a-base)@m)/(m@m+1e-3); res=a-base-np.outer(t,m)
    if full: return bb,t,res,M
    return (res**2).sum()+.004*(np.diff(t,2)**2).sum()*50+.02*(q**2).sum()*50+.02*(t**2).mean()
best=None
for y0 in (.4,.7):
  for e0 in (.2,.5):
    for r0 in (-.2,.2):
      o=minimize(solve,np.r_[y0,e0,r0,np.zeros(6)],method='Nelder-Mead',options=dict(maxiter=4000,maxfev=4000,adaptive=True))
      if best is None or o.fun<best.fun: best=o
bb,t,res,M=solve(best.x,True); print('Fehler',best.fun,'yaw/el/roll',np.degrees(best.x[:3]).round(1),'rest',np.abs(res).mean().round(3),'t',t.min().round(2),t.max().round(2))
# Punkte so, dass Ansicht a exakt stimmt; danach in Modell-Achsen (x, y=weg, z=hoch)
Pb=np.c_[bb,t]; Pa=Pb@M.T; Pa[:,:2]=a; Pb=Pa@M   # zurueck
from scipy.ndimage import gaussian_filter1d as g1
Pb=g1(Pb,1.0,axis=0,mode='nearest'); Pb-=np.array([Pb[:,0].min()+Pb[:,0].max(),Pb[:,1].min()+Pb[:,1].max(),0])/2; Pb[:,2]-=np.median(Pb[:,2])
np.savez('kurve.npz',P=Pb,M=M); print(np.round(Pb[::4],2))
