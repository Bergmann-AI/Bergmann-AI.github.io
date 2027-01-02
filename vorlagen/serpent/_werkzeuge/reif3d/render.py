import sys, numpy as np, bpy, math
sys.path.insert(0,'.'); from form import bau, M
from mathutils import Vector
a=dict(x.split('=') for x in sys.argv[1:]); yaw=0.; el=0.; W=int(a.get('w',900)); spp=int(a.get('spp',48)); out=a.get('out','r.png')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
r=bau(2200,300)
def rot(y,e,ro):
    y,e,ro=[math.radians(v) for v in (y,e,ro)]; c,s=math.cos,math.sin
    return np.array([[c(ro),-s(ro),0],[s(ro),c(ro),0],[0,0,1]])@np.array([[1,0,0],[0,c(e),-s(e)],[0,s(e),c(e)]])@np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]])
Q=dict(a=M,b=np.eye(3)).get(a.get('pose','a'),None)
if Q is None: Q=rot(*[float(v) for v in a['pose'].split(',')])@M
Q=np.array([[1,0,0],[0,0,-1],[0,1,0]])@Q
for k in ('P','C'): r[k]=r[k]@Q.T
P=r['P']; ns,nv=P.shape[:2]
def mesh(name,V,F,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata(V.tolist(),[],F.tolist()); m.update()
    if smooth: m.shade_smooth()
    o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); return o
i,j=np.meshgrid(np.arange(ns-1),np.arange(nv),indexing='ij'); j2=(j+1)%nv
F=np.stack([i*nv+j,i*nv+j2,(i+1)*nv+j2,(i+1)*nv+j],-1).reshape(-1,4)
body=mesh('reif',P.reshape(-1,3),F)
at=body.data.attributes.new('cav','FLOAT','POINT'); at.data.foreach_set('value',r['cav'].astype('f4').ravel())
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
g,t,b=mat('gold'); b.inputs['Metallic'].default_value=1
an=t.nodes.new('ShaderNodeAttribute'); an.attribute_name='cav'
cr=t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.10,.035,.010,1); cr.color_ramp.elements[1].color=(.93,.56,.22,1); cr.color_ramp.elements[1].position=.75
t.links.new(an.outputs['Fac'],cr.inputs['Fac']); t.links.new(cr.outputs['Color'],b.inputs['Base Color'])
mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.5; mr.inputs['To Max'].default_value=.17; t.links.new(an.outputs['Fac'],mr.inputs['Value']); t.links.new(mr.outputs['Result'],b.inputs['Roughness'])
body.data.materials.append(g)
e,t,b=mat('smaragd'); b.inputs['Base Color'].default_value=(.0,.22,.07,1); b.inputs['Roughness'].default_value=.03; b.inputs['IOR'].default_value=1.58; b.inputs['Transmission Weight'].default_value=.55; b.inputs['Specular IOR Level'].default_value=.8
g2,t,b=mat('fassung'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=(.95,.6,.25,1); b.inputs['Roughness'].default_value=.15
for sg in (1,-1):
    si=np.searchsorted(r['s'],.36); vi=int(((sg*1.12)%(2*math.pi))/(2*math.pi)*nv)
    p=P[si,vi]; tu=P[si+40,vi]-P[si-40,vi]; tv=P[si,(vi+12)%nv]-P[si,(vi-12)%nv]
    n=np.cross(tv,tu); n/=np.linalg.norm(n); 
    if np.dot(n,p-r['C'][si])<0:n=-n
    x=tu/np.linalg.norm(tu); x=x-n*np.dot(x,n); x/=np.linalg.norm(x); y=np.cross(n,x)
    N=24; th=np.linspace(0,2*np.pi,N,endpoint=False); ax,ay=.128,.064
    ox=np.cos(th)*ax; oy=np.sign(np.sin(th))*np.abs(np.sin(th))**1.45*ay
    ring=lambda k,z,rot=0: p+n*z+np.outer(ox*k,x)+np.outer(oy*k,y)
    V=np.vstack([ring(1,.002),ring(.80,.022),ring(.48,.034),(p+n*.036)[None]])
    Fs=[]
    for k in range(N):
        k2=(k+1)%N
        Fs+= [[k,k2,N+k2],[k,N+k2,N+k],[N+k,N+k2,2*N+k2],[N+k,2*N+k2,2*N+k],[2*N+k,2*N+k2,3*N]]
    o=mesh('auge',V,np.array(Fs),False); o.data.materials.append(e)
    # Fassung
    M=96; th=np.linspace(0,2*np.pi,M,endpoint=False); cx=np.cos(th)*ax*1.06; cy=np.sign(np.sin(th))*np.abs(np.sin(th))**1.45*ay*1.10
    c=p+n*.004+np.outer(cx,x)+np.outer(cy,y); tt=np.roll(c,-1,0)-np.roll(c,1,0); tt/=np.linalg.norm(tt,axis=1)[:,None]; bn=np.cross(tt,n)
    K=12; ph=np.linspace(0,2*np.pi,K,endpoint=False); V=(c[:,None]+.0115*(np.cos(ph)[None,:,None]*n+np.sin(ph)[None,:,None]*bn[:,None])).reshape(-1,3)
    Fs=[[m*K+q,((m+1)%M)*K+q,((m+1)%M)*K+(q+1)%K,m*K+(q+1)%K] for m in range(M) for q in range(K)]
    o=mesh('fassung',V,np.array(Fs)); o.data.materials.append(g2)
# Studio
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sp.inputs[0]); mp=nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value=-1; nt.links.new(sp.outputs['Z'],mp.inputs['Value']); nt.links.new(mp.outputs['Result'],rp.inputs['Fac'])
el0=rp.color_ramp.elements; el0[0].color=(.35,.27,.2,1); el0[1].color=(.95,.9,.84,1); q=el0.new(.42); q.color=(.05,.035,.028,1); q=el0.new(.62); q.color=(.16,.12,.095,1)
nt.links.new(rp.outputs['Color'],bg.inputs['Color'])
ya,ea=math.radians(yaw),math.radians(el); D=9
pos=Vector((-D*math.sin(ya)*math.cos(ea), -D*math.cos(ya)*math.cos(ea), D*math.sin(ea)))
if a.get('flip'): pos.y*=-1
cam=bpy.data.cameras.new('c'); cam.lens=95; co=bpy.data.objects.new('c',cam); co.location=pos; co.rotation_euler=(-pos).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(co); sc.camera=co
right=co.rotation_euler.to_matrix()@Vector((1,0,0)); up=co.rotation_euler.to_matrix()@Vector((0,1,0)); fw=pos.normalized()
def soft(x,y,z,sx,sy,pw,col=(1,.95,.88)):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=pw; l.color=col
    o=bpy.data.objects.new('l',l); o.location=right*x+up*y+fw*z; o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
soft(-3.5,4,3,2.4,3.4,420); soft(4.5,1.5,1.5,1.0,4,190); soft(0,-4,3,4,.8,60,(1,.85,.7)); soft(-5,-1,0,.7,4,110)
sc.render.engine='CYCLES'; sc.render.threads_mode='FIXED'; sc.render.threads=int(a.get('t',4)); sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=8
sc.render.resolution_x=W; sc.render.resolution_y=int(W*.85); sc.render.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
co.location=pos+right*float(a.get('dx',0))+up*float(a.get('dy',0)); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
from PIL import Image
im=Image.open(out).convert('RGBA'); bgc=Image.new('RGBA',im.size,(251,243,234,255)); bgc.alpha_composite(im); bgc.convert('RGB').save(out.replace('.png','.jpg'),quality=92)
