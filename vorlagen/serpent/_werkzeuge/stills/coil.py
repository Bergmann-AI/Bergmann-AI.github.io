# Drei Windungen, dann Hals nach oben, Kopf nach rechts
pts=[]
kopf=[(1.02,-.42,1.34),(.70,-.58,1.46),(.24,-.62,1.36),(-.34,-.68,1.02),(-.84,-.52,.66),(-.99,.02,.47)]
pts+=kopf; tw=np.linspace(math.pi,math.pi-2*math.pi*2.62,30)[1:]
for i,w in enumerate(tw):
    f=(i+1)/len(tw); pts.append((math.cos(w)*1.0,math.sin(w)*.98,.40-1.02*f))
K=np.array(pts)
# Rahmen: aussen = weg von der Mittelachse, am Kopf nach oben
def aus(C,T,s,L):
    r=np.c_[C[:,0],C[:,1],np.zeros(len(C))]; r/=np.linalg.norm(r,axis=1)[:,None]+1e-6; k=1-np.clip((s-.9)/1.3,0,1); k=k*k*(3-2*k); u=np.array([.05,-.62,.78]); return r*(1-k[:,None])+u*k[:,None]
P=schlange('gold',(.0,.24,.08),kurve=K,dick=1.42,rund=True,aussen=aus,ns=5200,nv=200,auge=(.30,1.25,.118,.072)); zmin=P[...,2].min()
from mathutils import noise
def brocken(v): return v*np.array([2.05,1.8,1.6])
o=fels(7,brocken); vt=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',vt); vt=vt.reshape(-1,3); c=vt/np.array([2.05,1.8,1.6]); oben=np.clip((c[:,2]-.90)/.08,0,1)
z1=np.array([noise.voronoi(Vector(p*1.15+Vector((3,1,7)) if False else Vector(p*1.15)))[0][0] for p in vt]); z2=np.array([noise.voronoi(Vector(p*3.1))[0][1] for p in vt]); d=c/np.linalg.norm(c,axis=1)[:,None]
kant=np.clip(np.hypot(c[:,0],c[:,1])-.62,0,None); vt=vt-d*((z1*.80+z2*.20)*(1-oben*.985)*(np.abs(c).max(1)>.5))[:,None]; vt[:,2]-=oben*kant*.55+oben*(np.sin(vt[:,0]*2.1)*.012+np.sin(vt[:,1]*3+1)*.010)
o.data.vertices.foreach_set('co',vt.ravel()); o.data.update(); o.data.shade_flat() if hasattr(o.data,'shade_flat') else None; o.rotation_euler=(0,0,.5)
bpy.context.view_layer.update(); m0=vt[np.hypot(vt[:,0],vt[:,1])<1.1]; o.location=(.15,.30,zmin-m0[:,2].max()+.012)
m,t,b=mat('obsidian'); b.inputs['Base Color'].default_value=(.006,.006,.007,1); b.inputs['Roughness'].default_value=.13; b.inputs['Specular IOR Level'].default_value=.75; n=rauschen(t,5,8,.6); huegel(t,b,n.outputs['Fac'],.18,.05); r=rampe(t,rauschen(t,9,6,.6).outputs['Fac'],[(.4,(.04,.04,.04)),(.7,(.20,.20,.20))]); t.links.new(r.outputs['Color'],b.inputs['Roughness']); o.data.materials.append(m)
welt((.012,.012,.014),1.); blick((0,-9.2,2.35),(.02,0,.02),64,(9.3,5.6))
flaeche((-4,-3.5,4.5),(0,0,0),2.2,3.2,520); flaeche((4.6,-1.5,2),(0,0,.3),.9,4,300); flaeche((1,4,4),(0,0,0),4,1,260,(.9,.95,1)); flaeche((-5,1,0),(0,0,-.5),.6,4,120,(.9,.95,1)); flaeche((0,-5,-1.),(0,0,0),3,.6,60,(1,.85,.7))
