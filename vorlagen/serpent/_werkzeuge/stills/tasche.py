# Tasche 2.8 breit, 2.95 hoch; Griff ist die Schlange
B,Hh,Ti=1.42,1.50,.62
lv,t,b=mat('leder'); b.inputs['Base Color'].default_value=(.075,.0012,.0065,1); b.inputs['Specular IOR Level'].default_value=.22; b.inputs['Roughness'].default_value=.5; n=rauschen(t,38,5,.55); huegel(t,b,n.outputs['Fac'],.34,.03); n=rauschen(t,150,2,.5); huegel(t,b,n.outputs['Fac'],.14,.008)
iv,t,b=mat('innen'); b.inputs['Base Color'].default_value=(.045,.002,.006,1); b.inputs['Roughness'].default_value=.7
def kasten(x0,x1,y0,y1,z0,z1,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)); o=bpy.context.object; o.scale=(x1-x0,y1-y0,z1-z0); bpy.ops.object.transform_apply(scale=True); q=o.modifiers.new('b','BEVEL'); q.width=.012; q.segments=3; o.data.materials.append(m); return o
d=.035; kasten(-B,B,-Ti,-Ti+d,-Hh,Hh,lv); kasten(-B,B,Ti-d,Ti,-Hh,Hh,lv); kasten(-B,-B+d,-Ti+d,Ti-d,-Hh,Hh,lv); kasten(B-d,B,-Ti+d,Ti-d,-Hh,Hh,lv); kasten(-B+d,B-d,-Ti+d,Ti-d,-Hh,-Hh+d,iv)
gm,t,b=mat('praegung'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=(1.,.70,.34,1); b.inputs['Roughness'].default_value=.38; b.inputs['Emission Color'].default_value=(.9,.55,.22,1); b.inputs['Emission Strength'].default_value=.22
f=bpy.data.curves.new('t','FONT'); f.body='SERPENT'; f.align_x='CENTER'; f.align_y='CENTER'; f.size=.40; f.space_character=1.62; f.extrude=.004
try: f.font=bpy.data.fonts.load(a['font'])
except Exception as e: print('Schrift',e)
o=bpy.data.objects.new('t',f); o.location=(.04,-Ti-.004,.10); o.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(o); f.materials.append(gm)
yv=-Ti-.13
K=np.array([(.66,yv-.03,1.02),(.80,yv-.03,1.22),(.96,yv+.02,1.42),(1.09,yv+.10,1.66),(1.10,-Ti+.12,1.98),(.96,-Ti+.20,2.34),(.66,-Ti+.24,2.62),(.24,-Ti+.24,2.76),(-.20,-Ti+.24,2.70),(-.62,-Ti+.22,2.44),(-.90,-Ti+.18,2.06),(-1.06,-Ti+.08,1.66),(-1.15,yv+.06,1.36),(-1.20,yv+.03,1.08),(-1.16,yv+.03,.84),(-1.10,yv+.05,.66)])
def aus(C,T,s,L):
    k=1-np.clip((s-1.0)/1.2,0,1); k=k*k*(3-2*k); m=np.array([0,-Ti,1.7]); r=C-m; r[:,1]*=.2; r/=np.linalg.norm(r,axis=1)[:,None]; e=np.clip((s-(L-1.6))/.8,0,1); f=np.array([.35,-.92,.18]); w=np.clip(k+e,0,1)[:,None]; return r*(1-w)+f*w
schlange('gold',(.0,.24,.08),kurve=K,dick=1.02,rund=True,aussen=aus,ns=3200,nv=220,auge=(.33,1.05,.120,.074))
wm,t,b=mat('putz'); b.inputs['Roughness'].default_value=.95; r=rampe(t,rauschen(t,.7,7,.6).outputs['Fac'],[(.3,(.52,.355,.235)),(.7,(.60,.425,.295))]); t.links.new(r.outputs['Color'],b.inputs['Base Color']); huegel(t,b,rauschen(t,9,8,.6).outputs['Fac'],.22,.03)
ebene((0,3.4,0),(1,0,0),(0,0,1),14,12,wm)
bm,t,b=mat('boden'); b.inputs['Roughness'].default_value=.8; r=rampe(t,rauschen(t,4,9,.65).outputs['Fac'],[(.3,(.42,.285,.19)),(.7,(.56,.40,.285))]); t.links.new(r.outputs['Color'],b.inputs['Base Color']); huegel(t,b,rauschen(t,24,6,.6).outputs['Fac'],.3,.02); ebene((0,0,-Hh-.002),(1,0,0),(0,1,0),14,9,bm)
welt((.62,.47,.36),.34); blick((1.5,-11.4,1.05),(.02,0,.52),76)
sd=Vector((.60,.66,-.46)); sonne(sd,6.2,.9,(1,.86,.68))
sw,t,b=mat('laden'); b.inputs['Base Color'].default_value=(0,0,0,1)
# Fenster: Sprossen und Laub werfen Schatten; sie stehen ausserhalb des Bildes in Sonnenrichtung
q=-sd.normalized()*13; rx=Vector((0,0,1)).cross(-sd.normalized()).normalized(); ry=(-sd.normalized()).cross(rx).normalized()
def latte(u,v,hu,hv): c=Vector((0,1.4,1.0))+q+rx*u+ry*v; ebene(c,rx,ry,hu,hv,sw)
latte(-5.4,0,2.0,7); latte(-1.95,3.1,.95,2.1); latte(2.0,3.9,2.3,.34); latte(1.3,2.0,.10,2.4); latte(6.6,0,2.4,7); latte(0,7.6,8,2.3); latte(-2.4,-3.6,1.6,.30)
flaeche((-5,-5,3),(0,0,1),2.5,3,170,(1,.9,.78)); flaeche((5,-5,2.5),(0,0,1),1,4,120,(1,.92,.82))
