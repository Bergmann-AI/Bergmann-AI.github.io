import numpy as np, sys
sys.path.insert(0,'.')
from form import KURVE, spline
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Ro
C,L=spline(KURVE,400); s=np.linspace(0,L,400)
# Mittellinie im Video (Handgelenk), px in 1339x810
K=np.array([(613,407),(636,372),(664,344),(700,326),(745,318),(790,325),(822,345),(836,372)],float)
T=np.array([(768,381),(735,399),(700,415),(655,430),(610,448),(572,475),(545,510),(543,545),(565,572)],float)
def f(p,full=False):
    M=Ro.from_rotvec(p[:3]).as_matrix(); k=p[3]*100; Q=C@M.T; X=np.c_[p[4]*100+Q[:,0]*k,p[5]*100-Q[:,1]*k]
    e=0
    # Kopf: Bogenlaenge monoton, frei
    a=np.linalg.norm(X[None]-K[:,None],axis=2); b=np.linalg.norm(X[None]-T[:,None],axis=2)
    a[:,s>3.4]=1e3; b[:,s<L-3.6]=1e3
    e=(a.min(1)**2).sum()+(b.min(1)**2).sum()+4*a[0,0]**2+4*b[0,-1]**2
    ia=a.argmin(1); ib=b.argmin(1)
    # vordere Teile muessen vorn liegen
    z=Q[:,2]; e+=3e3*np.clip(.25-z[ia[:5]],0,None).sum()+3e3*np.clip(.15-z[ib[:6]],0,None).sum()
    if full: return X,Q,M,s[ia],s[ib]
    return e
M0=np.array([[0,.64,.77],[0,.77,-.64],[-1,0,0]]).astype(float)
best=None; r=np.random.default_rng(1)
for i in range(14):
    R=Ro.from_matrix(M0)*Ro.from_rotvec(r.normal(0,.25,3)); o=minimize(f,np.r_[R.as_rotvec(),1.6,6.85,4.35],method='Nelder-Mead',options=dict(maxiter=2500,maxfev=2500,adaptive=True))
    if best is None or o.fun<best.fun: best=o
X,Q,M,ia,ib=f(best.x,True); print(best.fun,best.x.round(3)); print('M',np.round(M,4).tolist()); print('s Kopf',ia.round(2),'s Schwanz',ib.round(2)); print('snout',X[0],'tail',X[-1]); print('achse',(M@np.linalg.svd(C-C.mean(0))[2][2]).round(3))
import cv2
im=cv2.imread('../v/e_arm.png')
for i in range(399):
    z=Q[i,2]; cv2.line(im,tuple(X[i].astype(int)),tuple(X[i+1].astype(int)),(255,255,0) if z>0 else (0,0,255),2)
cv2.imwrite('handfit.jpg',im)
