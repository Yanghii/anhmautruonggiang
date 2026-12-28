import bpy, os, math, sys, random
from mathutils import Vector, Matrix, noise
A=os.path.abspath; C=bpy.context
def moi():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=C.scene; s.render.engine='CYCLES'; s.cycles.use_denoising=True; s.cycles.max_bounces=8; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.55
    s.render.threads_mode='AUTO'; s.unit_settings.system='METRIC'; return s
def nap(f, x=0,y=0,z=0,r=0,k=1,ten=None):
    bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=A(f)); o=list(C.selected_objects); e=bpy.data.objects.new(ten or os.path.basename(f),None); C.scene.collection.objects.link(e)
    for q in o:
        if q.parent is None: q.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,math.radians(r)); e.scale=(k,k,k); C.view_layer.update(); return e,[q for q in o if q.type=='MESH']
_vl={}
def vl(ten,lap=1.0,mau=None,sang=None):
    """vật liệu quét thật, lap = số mét một ô vân"""
    k=(ten,lap,mau,sang)
    if k in _vl and _vl[k].name in bpy.data.materials: return _vl[k]
    e,ms=nap(f'raw/{ten}.glb'); m=ms[0].data.materials[0].copy()
    for q in list(e.children_recursive)+[e]: bpy.data.objects.remove(q)
    nt=m.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/lap,)*3; nt.links.new(tc.outputs['UV'],mp.inputs[0])
    for n in nt.nodes:
        if n.type=='TEX_IMAGE': nt.links.new(mp.outputs[0],n.inputs['Vector'])
    b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    if mau:
        i=b.inputs['Base Color']; 
        if i.links:
            src=i.links[0].from_socket; hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=0; hs.inputs['Value'].default_value=sang or 1.6; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(src,hs.inputs['Color']); nt.links.new(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=hexc(mau); nt.links.new(mx.outputs[2],i)
        else: i.default_value=hexc(mau)
    _vl[k]=m; return m
def hexc(h): 
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(1,)
def son(mau='#d6d6d6'):
    m=bpy.data.materials.new('son'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(mau); b.inputs['Roughness'].default_value=.88; tc=nt.nodes.new('ShaderNodeTexCoord'); a=nt.nodes.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=95; a.inputs['Detail'].default_value=5; nt.links.new(tc.outputs['Object'],a.inputs['Vector']); u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.09; u.inputs['Distance'].default_value=.004; nt.links.new(a.outputs[0],u.inputs['Height']); nt.links.new(u.outputs[0],b.inputs['Normal']); return m
def nhuom(ms,mau,sang=1.6):
    for o in ms:
        for sl in o.material_slots:
            m=sl.material; nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if not b or not b.inputs['Base Color'].links: continue
            src=b.inputs['Base Color'].links[0].from_socket; hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=0; hs.inputs['Value'].default_value=sang; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(src,hs.inputs['Color']); nt.links.new(hs.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=hexc(mau); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
def tron(ten,mau,ro=.5,kl=0,**o):
    m=bpy.data.materials.new(ten); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(mau); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=kl
    for k,v in o.items(): b.inputs[k].default_value=v
    return m
def luoi(ten,V,F,UV=None,mat=None,min_=True):
    me=bpy.data.meshes.new(ten); me.from_pydata(V,[],F); me.update(); o=bpy.data.objects.new(ten,me); C.scene.collection.objects.link(o)
    if UV: l=me.uv_layers.new(name='UVMap'); [setattr(l.data[i],'uv',UV[me.loops[i].vertex_index]) for i in range(len(me.loops))]
    if mat: me.materials.append(mat)
    if min_: me.shade_smooth()
    return o
def tam(ten,rong,cao,mat,o=(0,0,0),huong='tuong',goc=(0,0)):
    w,h=rong/2,cao/2; 
    if huong=='tuong': V=[(-w,0,0),(w,0,0),(w,0,cao),(-w,0,cao)]; UV=[(0,0),(rong,0),(rong,cao),(0,cao)]
    else: V=[(-w,-cao,0),(w,-cao,0),(w,0,0),(-w,0,0)]; UV=[(0,0),(rong,0),(rong,cao),(0,cao)]
    q=luoi(ten,V,[(0,1,2,3)],UV,mat,False); q.location=o; return q
def hop(ten,w,d,h,mat,x,y,z,bo=.01,uvk=1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0)); o=C.active_object; o.name=ten; o.scale=(w,d,h); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.cube_project(cube_size=1.0,scale_to_bounds=False,correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
    o.location=(x,y,z); o.data.materials.append(mat); b=o.modifiers.new('b','BEVEL'); b.width=min(bo,w/2.1,d/2.1,h/2.1); b.segments=4; o.data.shade_smooth(); return o
def tru(ten,r1,r2,h,mat,x,y,z,n=64,bo=0):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r1,radius2=r2,depth=h,location=(x,y,z+h/2)); o=C.active_object; o.name=ten; o.data.materials.append(mat); bpy.ops.object.shade_smooth_by_angle(angle=.7)
    if bo: b=o.modifiers.new('b','BEVEL'); b.width=bo; b.segments=3; b.limit_method='ANGLE'
    return o
def anhsang(s,cua=(-2.9,-2.1,2.2),suc=95,hdr='apartment',nen=.55,mau=(1,.95,.88)):
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree; e=n.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(A(f'hdr/{hdr}.exr')); n.links.new(e.outputs[0],n.nodes['Background'].inputs[0]); n.nodes['Background'].inputs[1].default_value=nen
    L=bpy.data.lights.new('cua','AREA'); L.shape='RECTANGLE'; L.size=1.7; L.size_y=2.0; L.energy=suc; L.color=mau; o=bpy.data.objects.new('cua',L); s.collection.objects.link(o); o.location=cua; o.rotation_euler=(Vector((0,.1,1.2))-Vector(cua)).to_track_quat('-Z','Y').to_euler(); return o
def may(s,W,z0,z1,mp=0,D=6.2,zc=1.35,px=340):
    """máy ảnh nhìn thẳng: khung rộng W mét, cao từ z0 tới z1 đo tại mặt phẳng y=mp"""
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.location=(0,-D,zc); o.rotation_euler=(math.pi/2,0,0); d=D+mp; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=36*d/W; c.shift_x=0; c.shift_y=((z0+z1)/2-zc)/W; s.render.resolution_x=round(W*px); s.render.resolution_y=round((z1-z0)*px); return o
def goi(ten,w,h,day,mat,seed=1):
    """gối: lưới hai mặt, phồng ở giữa, bốn góc nhọn, có nếp nhăn"""
    n=48; V=[];F=[];UV=[]
    for s in(1,-1):
        for j in range(n+1):
            for i in range(n+1):
                u,v=i/n*2-1,j/n*2-1; f=(max(0,1-u**2)*max(0,1-v**2))**.42; e=1-.07*(1-v*v)*abs(u)**3; g=1-.07*(1-u*u)*abs(v)**3; k=noise.noise(Vector((u*2.3+seed,v*2.3,s)))*.10+noise.noise(Vector((u*6+seed,v*6,s*3)))*.035*(1-f*.6); V.append((u*w/2*e,v*h/2*g,s*(f*day/2*(1+k*1.4))+k*.02*f)); UV.append(((u+1)*w/2,(v+1)*h/2))
    m=(n+1)**2
    for j in range(n):
        for i in range(n):
            a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1)); F.append((a+m,a+m+n+1,a+m+n+2,a+m+1))
    o=luoi(ten,V,F,UV,mat); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0005); bpy.ops.object.mode_set(mode='OBJECT'); return o
def chan(ten,W,L,mat,va,z,x=0,y=0,khung=70,day=.035,nx=110,ny=100,dang=(0,0)):
    """vải thả rơi thật lên các vật cản (mô phỏng vải)"""
    V=[(x-W/2+W*i/nx+.004*noise.noise(Vector((i*.3,j*.3,1))), y-L/2+L*j/ny, z+.03*noise.noise(Vector((i*.06,j*.06,2)))) for j in range(ny+1) for i in range(nx+1)]; UV=[(W*i/nx,L*j/ny) for j in range(ny+1) for i in range(nx+1)]; F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]
    o=luoi(ten,V,F,UV,mat); c=o.modifiers.new('v','CLOTH'); q=c.settings; q.quality=7; q.mass=.35; q.tension_stiffness=15; q.compression_stiffness=15; q.bending_stiffness=.6; q.air_damping=2; c.collision_settings.use_self_collision=True; c.collision_settings.distance_min=.012; c.collision_settings.self_distance_min=.008
    for b in va: m=b.modifiers.new('c','COLLISION'); b.collision.thickness_outer=.012; b.collision.cloth_friction=12
    c.point_cache.frame_end=khung
    for f in range(1,khung+1): C.scene.frame_set(f)
    dg=C.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me; me.shade_smooth()
    if day: k=o.modifiers.new('s','SOLIDIFY'); k.thickness=day; k.offset=1; 
    k=o.modifiers.new('m','SMOOTH'); k.iterations=3; k.factor=.4; k=o.modifiers.new('ss','SUBSURF'); k.levels=k.render_levels=1
    for b in va: b.modifiers.remove(b.modifiers['c'])
    C.scene.frame_set(1); return o
def den_ban(x,y,z,k=1):
    g=tron('gom','#e9e2d6',.35); pr=[(0,0),(.06,0),(.085,.03),(.1,.09),(.085,.16),(.045,.21),(.02,.235),(.014,.25),(.014,.33)]; n=64; V=[];F=[]
    for r,h in pr:
        for i in range(n): a=i/n*6.28318; V.append((x+math.cos(a)*r*k,y+math.sin(a)*r*k,z+h*k))
    for j in range(len(pr)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    o=luoi('dende',V,F,None,g); b=o.modifiers.new('s','SUBSURF'); b.levels=b.render_levels=1
    v=tron('chup','#f7ead2',.9); b=v.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=0; b.inputs['Emission Color'].default_value=hexc('#ffd9a0'); b.inputs['Emission Strength'].default_value=1.1; V=[];F=[]
    for r,h in((.15,.29),(.105,.52)):
        for i in range(n): a=i/n*6.28318; V.append((x+math.cos(a)*r*k,y+math.sin(a)*r*k,z+h*k))
    for i in range(n): F.append((i,(i+1)%n,n+(i+1)%n,n+i))
    luoi('denchup',V,F,None,v); L=bpy.data.lights.new('den','POINT'); L.energy=7; L.color=(1,.76,.5); L.shadow_soft_size=.05; q=bpy.data.objects.new('den',L); C.scene.collection.objects.link(q); q.location=(x,y,z+.42*k)
def hong(mat,seed,R=1):
    """một bông hồng: cánh cuộn nhiều lớp"""
    rd=random.Random(seed); V=[];F=[]; nu,nv=9,8
    for lop,(np,r0,ng,cao) in enumerate([(3,.10,.05,.62),(4,.2,.16,.66),(5,.33,.34,.66),(6,.46,.62,.6),(7,.56,.95,.5)]):
        for p in range(np):
            a0=p/np*6.2832+lop*.7+rd.random()*.3; rg=6.2832/np*.86+.25; b=len(V); ph=rd.random()*6
            for j in range(nv+1):
                v=j/nv
                for i in range(nu+1):
                    u=i/nu*2-1; m=math.sqrt(max(0,1-(abs(u)**2.6)*v**1.5*.75)); a=a0+u*rg/2*(.35+.65*math.sin(min(1,v*1.25)*1.57)); r=r0*(.25+.75*v**.7)+ng*max(0,v-.45)**1.6*1.1; z=cao*v*m-.18*max(0,v-.72)*(1+lop*.9)-.05*abs(u)**2*v; r+=.03*math.sin(u*5+ph)*v; V.append((math.cos(a)*r*R,math.sin(a)*r*R,(z-.05*lop)*R))
            for j in range(nv):
                for i in range(nu): q=b+j*(nu+1)+i; F.append((q,q+1,q+nu+2,q+nu+1))
    o=luoi('hong',V,F,None,mat); k=o.modifiers.new('s','SUBSURF'); k.levels=k.render_levels=1; return o
