# Oval geschliffener Stein von oben
fa=dict(smaragd=(.015,.60,.22),rubin=(.90,.015,.06),diamant=(.97,.97,1.))[a['stein']]; sc.render.film_transparent=True
N=16; ax,ay=.78,1.0
ring=lambda k,z,o,n=N:[(math.sin((i+o)/n*2*math.pi)*ax*k,math.cos((i+o)/n*2*math.pi)*ay*k,z) for i in range(n)]
V=ring(1,.0,0)+ring(1,-.035,0)+ring(.80,.17,.5)+ring(.55,.27,0,8)+ring(.62,-.42,.5)+ring(.24,-.68,0,8)+[(0,0,-.80)]
i0,i1,i2,i3,i4,i5,i6=0,16,32,48,56,72,80; F=[]
for i in range(16): j=(i+1)%16; F+=[[i0+i,i1+i,i1+j,i0+j],[i0+i,i0+j,i2+i],[i2+i,i0+j,i2+j],[i1+j,i1+i,i4+i],[i1+j,i4+i,i4+j]]
for i in range(8):
    j=(i+1)%8; k=2*i; F+=[[i2+(k-1)%16,i2+k,i3+i],[i2+k,i2+k+1,i3+j],[i2+k,i3+j,i3+i],[i4+k,i4+(k-1)%16,i5+i],[i4+k+1,i4+k,i5+j],[i4+k,i5+i,i5+j],[i5+j,i5+i,i6]]
F.append([i3+i for i in range(8)])
m=bpy.data.materials.new('g'); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*fa,1); b.inputs['Transmission Weight'].default_value=1; b.inputs['Roughness'].default_value=0; b.inputs['IOR'].default_value=1.95
o=mesh('stein',V,F,False,m); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
welt((.20,.21,.22),1.,False); blick((0,-.6,9),(0,0,0),150)
for i in range(9):
    w=i/9*2*math.pi+.3; r=3.2+(i%3)*1.5; flaeche((math.cos(w)*r,math.sin(w)*r,4.5-(i%2)*1.5),(0,0,0),.55+.5*(i%2),1.5,150 if i%2 else 260,(1,1,1))
flaeche((.8,1.2,7),(0,0,0),.8,.8,160,(1,1,1)); sc.cycles.max_bounces=14; sc.cycles.transmission_bounces=14
