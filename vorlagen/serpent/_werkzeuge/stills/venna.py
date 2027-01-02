R=rot(-8,6,6)@M
P=schlange('silber',(.45,.0,.03),dick=1.42,Q=Z@R,auge=(.275,1.30,.120,.072)); zmin=P[...,2].min()
def stein(v):
    v=v*np.array([1.9,1.5,1.3]); q=v.copy(); v=v+.035*np.stack([np.sin(q[:,1]*5+q[:,2]*3),np.sin(q[:,0]*4+1),np.sin(q[:,0]*3+q[:,1]*4)],1)
    k=np.clip((v[:,0]*-.55+v[:,2]*.30-1.05),0,None); v[:,0]+=k*.6; return v
from mathutils import noise
o=fels(7,stein); vt=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',vt); vt=vt.reshape(-1,3)
top=(vt[:,2]>1.2); nz=np.array([noise.multi_fractal(Vector(p*2.2),1.,2.1,6) for p in vt]); nz=(nz-nz.mean())/nz.std(); no=np.empty_like(vt); o.data.vertex_normals.foreach_get('vector',no.ravel()) if False else None
c=vt/np.array([1.9,1.5,1.3]); rnd=np.linalg.norm(np.clip(np.abs(c)-.86,0,None),axis=1); d=c/np.linalg.norm(c,axis=1)[:,None]; vt-=d*(rnd[:,None]*.9)+d*np.where(top,.006,.05)[:,None]*np.clip(nz,-1,2.6)[:,None]
o.data.vertices.foreach_set('co',vt.ravel()); o.data.update(); o.data.shade_smooth(); o.rotation_euler=(0,0,math.radians(24)); o.location=(.42,.55,zmin-1.262)
m,t,b=mat('travertin'); b.inputs['Roughness'].default_value=.85; n=rauschen(t,2.6,10,.62); r=rampe(t,n.outputs['Fac'],[(.25,(.42,.33,.245)),(.48,(.62,.515,.41)),(.75,(.76,.67,.56))]); t.links.new(r.outputs['Color'],b.inputs['Base Color']); v=rauschen(t,26,6,.7); r2=rampe(t,v.outputs['Fac'],[(.30,(0,0,0)),(.44,(1,1,1))]); huegel(t,b,r2.outputs['Color'],.75,.05); g=rauschen(t,120,3,.6); huegel(t,b,g.outputs['Fac'],.25,.01); o.data.materials.append(m)
m2,t,b=mat('wand'); b.inputs['Base Color'].default_value=(.52,.455,.385,1); b.inputs['Roughness'].default_value=.95; n=rauschen(t,.9,6,.6); huegel(t,b,n.outputs['Fac'],.25,.1); ebene((0,5.5,0),(1,0,0),(0,0,1),14,10,m2)
welt((.50,.46,.42),.42); blick((-.25,-9,2.1),(.12,0,-.18),88,(9.2,3.2))
sonne((.72,.62,-.62),4.6,1.2); flaeche((-5,-3,3),(0,0,0),2,3,240,(1,.97,.93)); flaeche((4,-4,1),(0,0,0),1,3.5,130,(1,.97,.94))
# Fensterstreifen auf der Wand
sw,t,b=mat('schw'); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=1
for (cx,cz,wx,hh) in [(-6.2,3.6,.9,3.2),(-9.8,3.4,1.0,3.4)]: ebene((cx,-.5,cz),(.85,.2,.48),(-.45,0,.89),wx,hh,sw)
