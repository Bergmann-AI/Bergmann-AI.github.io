import sys, math, numpy as np, bpy, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from form import bau, M, KURVE
from mathutils import Vector
a=dict(x.split('=') for x in sys.argv[1:]); was=a['was']; W=int(a.get('w',900)); H=int(a.get('h',1030)); spp=int(a.get('spp',48)); out=a['out']
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; rng=np.random.default_rng(7)
Z=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)        # y hoch -> z hoch
def rot(y,e,ro):
    y,e,ro=[math.radians(v) for v in (y,e,ro)]; c,s=math.cos,math.sin
    return np.array([[c(ro),-s(ro),0],[s(ro),c(ro),0],[0,0,1]])@np.array([[1,0,0],[0,c(e),-s(e)],[0,s(e),c(e)]])@np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]])
def mesh(name,V,F,smooth=True,mat=None):
    m=bpy.data.meshes.new(name); m.from_pydata(np.asarray(V).tolist(),[],[list(map(int,f)) for f in F]); m.update()
    if smooth: m.shade_smooth()
    o=bpy.data.objects.new(name,m); sc.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
METALL=dict(gold=((.16,.055,.015,1),(.95,.56,.21,1)),silber=((.05,.05,.055,1),(.90,.90,.92,1)))
def schlange(metall='gold',stein=(.0,.22,.07),kurve=None,dick=1.,rund=False,aussen=None,Q=np.eye(3),sk=1.,ort=(0,0,0),ns=2000,nv=260,auge=(.30,1.20,.125,.070)):
    r=bau(ns,nv,kurve,dick,rund,aussen); T=lambda X:(X@Q.T)*sk+np.array(ort); P=T(r['P']); C=T(r['C'])
    i,j=np.meshgrid(np.arange(ns-1),np.arange(nv),indexing='ij'); j2=(j+1)%nv; F=np.stack([i*nv+j,i*nv+j2,(i+1)*nv+j2,(i+1)*nv+j],-1).reshape(-1,4)
    o=mesh('reif',P.reshape(-1,3),F); at=o.data.attributes.new('cav','FLOAT','POINT'); at.data.foreach_set('value',r['cav'].astype('f4').ravel())
    g,t,b=mat('metall'); b.inputs['Metallic'].default_value=1; an=t.nodes.new('ShaderNodeAttribute'); an.attribute_name='cav'; cr=t.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color,e[1].color=METALL[metall]; e[1].position=.6
    t.links.new(an.outputs['Fac'],cr.inputs['Fac']); t.links.new(cr.outputs['Color'],b.inputs['Base Color']); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.5; mr.inputs['To Max'].default_value=.17; t.links.new(an.outputs['Fac'],mr.inputs['Value']); t.links.new(mr.outputs['Result'],b.inputs['Roughness']); o.data.materials.append(g)
    e,t,b=mat('stein'); b.inputs['Base Color'].default_value=(*stein,1); b.inputs['Roughness'].default_value=.03; b.inputs['IOR'].default_value=1.6; b.inputs['Transmission Weight'].default_value=.45; b.inputs['Specular IOR Level'].default_value=.8; b.inputs['Emission Color'].default_value=(*stein,1); b.inputs['Emission Strength'].default_value=.25
    g2,t,b=mat('fassung'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=METALL[metall][1]; b.inputs['Roughness'].default_value=.15
    d=dick*sk
    for sg in (1,-1):
        si=np.searchsorted(r['s'],auge[0]*dick**.5); vi=int(((sg*auge[1])%(2*math.pi))/(2*math.pi)*nv); p=P[si,vi]; tu=P[si+30,vi]-P[si-30,vi]; tv=P[si,(vi+12)%nv]-P[si,(vi-12)%nv]; n=np.cross(tv,tu); n/=np.linalg.norm(n)
        if np.dot(n,p-C[si])<0:n=-n
        x=tu/np.linalg.norm(tu); x=x-n*np.dot(x,n); x/=np.linalg.norm(x); y=np.cross(n,x); N=24; th=np.linspace(0,2*np.pi,N,endpoint=False); ax,ay=auge[2]*d,auge[3]*d; ox=np.cos(th)*ax; oy=np.sign(np.sin(th))*np.abs(np.sin(th))**1.45*ay
        ring=lambda k,z: p+n*z*d+np.outer(ox*k,x)+np.outer(oy*k,y); V=np.vstack([ring(1,.002),ring(.80,.022),ring(.48,.034),(p+n*.036*d)[None]]); Fs=[]
        for k in range(N): k2=(k+1)%N; Fs+=[[k,k2,N+k2],[k,N+k2,N+k],[N+k,N+k2,2*N+k2],[N+k,2*N+k2,2*N+k],[2*N+k,2*N+k2,3*N]]
        mesh('auge',V,Fs,False,e); Mn=96; th=np.linspace(0,2*np.pi,Mn,endpoint=False); cx=np.cos(th)*ax*1.06; cy=np.sign(np.sin(th))*np.abs(np.sin(th))**1.45*ay*1.10; c=p+n*.004*d+np.outer(cx,x)+np.outer(cy,y); tt=np.roll(c,-1,0)-np.roll(c,1,0); tt/=np.linalg.norm(tt,axis=1)[:,None]; bn=np.cross(tt,n)
        K=12; ph=np.linspace(0,2*np.pi,K,endpoint=False); V=(c[:,None]+.0115*d*(np.cos(ph)[None,:,None]*n+np.sin(ph)[None,:,None]*bn[:,None])).reshape(-1,3); mesh('fassung',V,[[m*K+q,((m+1)%Mn)*K+q,((m+1)%Mn)*K+(q+1)%K,m*K+(q+1)%K] for m in range(Mn) for q in range(K)],True,g2)
    return P
def welt(c=(.05,.05,.05),st=1.,studio=False):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; bg.inputs['Color'].default_value=(*c,1); bg.inputs['Strength'].default_value=st
    if studio:
        tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); mp=nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value=-1; nt.links.new(sp.outputs['Z'],mp.inputs['Value']); nt.links.new(mp.outputs['Result'],rp.inputs['Fac']); e=rp.color_ramp.elements; e[0].color=(.35,.27,.2,1); e[1].color=(.55,.5,.45,1); q=e.new(.42); q.color=(.05,.035,.028,1); q=e.new(.62); q.color=(.12,.09,.07,1); nt.links.new(rp.outputs['Color'],bg.inputs['Color'])
def blick(pos,ziel,lens=85,dof=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); o.location=pos; o.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o); sc.camera=o
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof[0]; c.dof.aperture_fstop=dof[1]
def flaeche(pos,ziel,sx,sy,pw,col=(1,.95,.88)):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=pw; l.color=col; o=bpy.data.objects.new('l',l); o.location=pos; o.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def sonne(richt,st,winkel=1.,col=(1,.9,.76)):
    l=bpy.data.lights.new('s','SUN'); l.energy=st; l.angle=math.radians(winkel); l.color=col; o=bpy.data.objects.new('s',l); o.rotation_euler=Vector(richt).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
def ebene(c,x,y,hx,hy,m,name='e'):
    c,x,y=[np.array(v,float) for v in (c,x,y)]; return mesh(name,[c-x*hx-y*hy,c+x*hx-y*hy,c+x*hx+y*hy,c-x*hx+y*hy],[[0,1,2,3]],False,m)
def rauschen(t,skala,detail=8,rau=.6,typ='ShaderNodeTexNoise'):
    n=t.nodes.new(typ); n.inputs['Scale'].default_value=skala
    if 'Detail' in n.inputs: n.inputs['Detail'].default_value=detail
    if 'Roughness' in n.inputs: n.inputs['Roughness'].default_value=rau
    tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],n.inputs['Vector']); return n
def rampe(t,quelle,stufen):
    r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stufen): e.new(.5)
    for q,(p,c) in zip(e,stufen): q.position=p; q.color=(*c,1)
    t.links.new(quelle,r.inputs['Fac']); return r
def huegel(t,b,quelle,st,dist): 
    bm=t.nodes.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=st; bm.inputs['Distance'].default_value=dist; t.links.new(quelle,bm.inputs['Height'])
    if b.inputs['Normal'].is_linked: t.links.new(b.inputs['Normal'].links[0].from_socket,bm.inputs['Normal'])
    t.links.new(bm.outputs['Normal'],b.inputs['Normal'])
def fels(n,fn): # Koerper aus Hoehenfeld-Verschiebung eines verfeinerten Wuerfels
    bpy.ops.mesh.primitive_cube_add(size=2); o=bpy.context.object
    for _ in range(n): 
        m=o.modifiers.new('s','SUBSURF'); m.subdivision_type='SIMPLE'; m.levels=1; bpy.ops.object.modifier_apply(modifier='s')
    v=np.empty(len(o.data.vertices)*3,'f8'); o.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); v=fn(v); o.data.vertices.foreach_set('co',v.ravel()); o.data.update(); return o
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),was+'.py')).read())
sc.render.engine='CYCLES'; sc.render.threads_mode='FIXED'; sc.render.threads=int(a.get('t',3)); sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=7; sc.cycles.use_adaptive_sampling=True
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform=a.get('vt','AgX'); sc.view_settings.look=a.get('look','AgX - Medium High Contrast'); sc.view_settings.exposure=float(a.get('ev',0)); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
