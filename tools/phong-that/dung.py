import sys; sys.argv=[a for a in sys.argv]; exec(open('phong.py').read())
RONG=9
def tuong(s,san='floor.oak',R=None):
    R=RONG
    w=tam('tuong',R,3.9,son(),(0,0,0)); f=tam('san',R,6.5,vl(san,2.0),(0,0,0),'san'); p=tron('len','#efebe3',.5); b=hop('len',R,.018,.1,p,0,-.009,.05,.004); return w,f,b
def khach(s):
    r=tuong(s); e,ms=nap('raw/sofa.two-seat.glb',0,-.52,0,180,1.15); lin=vl('fabric.linen',.45,'#d8c7a8',1.5); bo=vl('fabric.velvet',.5,'#b4694c',1.7); kem=vl('fabric.linen',.4,'#fbf6ea',2.0)
    for x,y,z,w,m,rz,sd in((-.68,-.50,.60,.44,lin,8,1),(.66,-.50,.60,.44,bo,-9,2),(.36,-.60,.575,.38,kem,5,3)):
        g=goi('goi',w,w,.17,m,sd); g.rotation_euler=(math.radians(74),math.radians(-rz),math.radians(rz*.6)); g.location=(x,y,z)
    nap('raw/plant.floor-02.glb',-1.72,-.5,0,30,1.25); nap('raw/table.side-low.glb',1.52,-.42,0,180,1); den_ban(1.44,-.4,.55,1); nap('raw/decor.vase-ceramic.glb',1.68,-.5,.55,0,.62)
    nap('raw/chair.arm-modern.glb',2.72,-1.0,0,145,.95); nap('raw/plant.floor-tall.glb',-2.75,-.55,0,0,1.25); 
    t=tam('tham',3.0,1.9,vl('floor.carpet-wool',.8,'#e6dccb',1.7),(0,-.62,.008),'san'); k=t.modifiers.new('s','SOLIDIFY'); k.thickness=.014; pass
    anhsang(s); return dict(W=7.4,z0=-.42,z1=3.25,mp=0)
def ngu(s):
    r=tuong(s,san='floor.oak-herringbone'); bo=vl('fabric.linen',.35,'#b7a184',1.6); hop('dau',1.86,.11,1.12,bo,0,-.06,.62,.05); 
    for i in range(-2,3): pass
    d=hop('nem',1.62,1.98,.26,vl('fabric.linen',.5,'#f3efe8',1.8),0,-1.12,.43,.07); g=hop('giat',1.7,2.02,.24,vl('fabric.linen',.5,'#a89880',1.5),0,-1.13,.2,.03); ds=hop('sanao',9,6,.02,tron('x','#888888'),0,-3,-.012,0)
    for q in(d,): C.view_layer.objects.active=q; bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bpy.ops.object.modifier_apply(modifier='b')
    chan('chan',2.25,1.62,vl('fabric.linen',.5,'#ffffff',2.1),[d,g,ds],.66,0,-1.52,60,.03); chan('vat',2.32,.62,vl('fabric.velvet',.5,'#6f8480',1.8),[d,g,ds]+[],.80,0,-1.86,1,.0) if False else None
    tr=vl('fabric.linen',.4,'#ffffff',2.1); be=vl('fabric.linen',.4,'#d9cbb5',1.7); nh=vl('fabric.velvet',.5,'#6f8480',1.9)
    for x,y,z,w,h,m,sd,ng in((-.42,-.24,.80,.70,.46,tr,4,66),(.42,-.24,.80,.70,.46,tr,5,66),(-.40,-.40,.77,.62,.42,be,6,60),(.40,-.40,.77,.62,.42,be,7,60),(0,-.56,.74,.46,.30,nh,8,56)):
        q=goi('goi',w,h,.19,m,sd); q.rotation_euler=(math.radians(ng),0,math.radians((sd%3-1)*3)); q.location=(x,y,z)
    for k in(-1,1): nap('raw/table.side-low.glb',k*1.32,-.36,0,180,.98); den_ban(k*1.32,-.33,.54,1.02)
    nap('raw/decor.books.glb',1.32,-.5,.54,90,.0) if False else None; nap('raw/plant.floor-tall.glb',2.35,-.55,0,60,1.3); nap('raw/chair.arm-classic.glb',-2.7,-.95,0,150,.95)
    t=tam('tham',3.2,2.2,vl('floor.carpet-wool',.8,'#e2d6c4',1.7),(0,-1.05,.006),'san'); anhsang(s,suc=85); bpy.data.objects.remove(ds); return dict(W=7.4,z0=-.55,z1=3.2,mp=0)
def rem(R,cao,mat,y=0):
    n=1400; m=24; V=[];UV=[];F=[]; rd=random.Random(3); u=0; L=[0]
    ph=[rd.random()*6.28 for _ in range(6)]
    f=lambda x,k: (.062*math.sin(x*21+1.3*math.sin(x*2.1+ph[0])+k*.5*math.sin(x*3.3))+.02*math.sin(x*47+ph[1]+k*.8)+.03*math.sin(x*6.1+ph[2]))*(.72+.4*k)
    for i in range(n+1):
        x=-R/2+R*i/n; 
        if i: x0=-R/2+R*(i-1)/n; L.append(L[-1]+math.hypot(R/n,f(x,.5)-f(x0,.5)))
    for j in range(m+1):
        k=1-j/m
        for i in range(n+1): x=-R/2+R*i/n; V.append((x+.012*math.sin(x*21+2)*k,y+f(x,k),cao*j/m)); UV.append((L[i],cao*j/m))
    for j in range(m):
        for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    return luoi('rem',V,F,UV,mat)
def bohoa(x,y,z,R,seed):
    rd=random.Random(seed); ms=[]
    for c in('#f6dfdc','#efb9bd','#fff6ec','#e79aa6','#f8e6cf'):
        m=tron('canh'+c,c,.55,0,**{'Subsurface Weight':.35,'Subsurface Scale':.01}); ms.append(m)
    base=[hong(ms[i%5],i*7+seed) for i in range(5)]
    for i in range(46):
        t=i*2.39996; f=math.acos(1-(i+.5)/46*1.12); d=R*(.93+rd.random()*.14); q=bpy.data.objects.new('hoa',base[rd.randrange(5)].data); C.scene.collection.objects.link(q); k=q.modifiers.new('s','SUBSURF'); k.levels=k.render_levels=1; v=Vector((math.sin(f)*math.cos(t),math.sin(f)*math.sin(t),math.cos(f))); q.location=Vector((x,y,z+R*.32))+v*d; q.scale=(R*(.21+rd.random()*.1),)*3; q.rotation_euler=(v+Vector((rd.random()-.5,rd.random()-.5,.2))*.5).to_track_quat('Z','Y').to_euler()
    for b in base: b.hide_render=True; b.hide_set(True)
    la=[tron('la'+c,c,.5) for c in('#5f7f58','#7d9a78','#46684a','#9db39a')]
    for i in range(150):
        t=rd.random()*6.283; f=.35+rd.random()*1.55; l=R*(.42+rd.random()*.42); w=l*.2; V=[];F=[]; n=8
        for j in range(n+1):
            v=j/n; b=w*math.sin(min(1,v*1.02)*math.pi)**.8*(1-v*.2)
            for e in(-1,0,1): V.append((e*b,v*l,-.25*l*v*v+abs(e)*b*.35))
        for j in range(n): 
            for e in(0,1): a=j*3+e; F.append((a,a+1,a+4,a+3))
        q=luoi('la',V,F,None,la[i%4]); v=Vector((math.sin(f)*math.cos(t),math.sin(f)*math.sin(t),math.cos(f))); q.location=Vector((x,y,z+R*.3))+v*R*.72; q.rotation_mode='QUATERNION'; q.rotation_quaternion=v.to_track_quat('Y','Z')
def tiec(s):
    f=tam('san',10,7,vl('floor.oak',2.2),(0,.4,0),'san'); rem(9,3.7,vl('fabric.linen',.55,'#efe3d4',1.75),.0); w=tam('sau',10,3.9,tron('t','#e8ddcf',.9),(0,.3,0))
    da=son('#f3ede3'); vang=tron('vang','#c99b4d',.25,1)
    for x,h in((-1.62,.78),(1.72,.92),(-2.5,.5),(2.62,.55)): tru('tru',.17,.17,h,da,x,-.5,0,96,.008)
    bohoa(-1.62,-.5,.80,.27,1); bohoa(1.72,-.5,.94,.27,2); nap('raw/decor.vase-brass.glb',-2.5,-.5,.5,0,.8); nap('raw/decor.vase-brass.glb',2.62,-.5,.55,0,.7)
    k=tron('kinh','#ffffff',.02,0,**{'Transmission Weight':1,'IOR':1.45}); sap=tron('sap','#fbf3e4',.5,0,**{'Subsurface Weight':.4}); lu=tron('lua','#ffb45c',.5); lu.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=hexc('#ffb35a'); lu.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=26
    for x,y,h in((-1.95,-1.0,.2),(-1.72,-1.12,.13),(-2.16,-1.14,.1),(2.05,-1.02,.18),(2.28,-1.12,.11),(1.82,-1.14,.09)):
        tru('nen',.038,.038,h,sap,x,y,0,48,.003); c=tru('coc',.062,.062,h+.1,k,x,y,.001,64); c.modifiers.new('s','SOLIDIFY').thickness=-.003; bpy.ops.mesh.primitive_uv_sphere_add(radius=.008,location=(x,y,h+.018),segments=16,ring_count=12); q=C.active_object; q.scale=(1,1,2.2); q.data.materials.append(lu)
    anhsang(s,cua=(-3.1,-2.6,2.6),suc=110,nen=.6); return dict(W=7.0,z0=-.35,z1=3.0,mp=-.62)
def ban(s):
    w=tam('tuong',5,2.4,son(),(0,.42,-.6)); m=vl('timber.grey-oak',1.0,'#c08a55',1.7); hop('ban',3.4,.86,.045,m,0,0,-.0225,.006)
    e,ms=nap('kh/GlassVaseFlowers.glb',-.62,.03,0,0,1.25); [bpy.data.objects.remove(m) for m in ms if m.name.startswith(('Flowers1','GlassAlpha'))]; nap('raw/decor.vase-ceramic.glb',-.64,.2,0,40,.85); nap('raw/plant.table.glb',.66,.16,0,0,.9)
    bs=[('#5d7470',.215,.026,4),('#e9dfcf',.2,.022,-7),('#b06a4d',.185,.03,3)]; z=0; giay=tron('giay','#f3ecdd',.9)
    for c,b,h,r in bs:
        for q,wd,dd,hh,zz in((vl('fabric.linen',.25,c,1.7),b,b*.72,.0025,z+.0013),(vl('fabric.linen',.25,c,1.7),b,b*.72,.0025,z+h-.0013),(giay,b-.006,b*.72-.006,h-.005,z+h/2),(vl('fabric.linen',.25,c,1.7),b,.0028,h,z+h/2)):
            o=hop('sach',wd,dd,hh,q,0,0,0,.0008); o.rotation_euler=(0,0,math.radians(r)); v=Vector((0,-b*.36 if wd==b and dd<.01 else 0,0)); v.rotate(o.rotation_euler); o.location=Vector((.44,.05,zz))+v
        z+=h
    nap('kh/DiffuseTransmissionTeacup.glb',.44,.05,z,25,.82); anhsang(s,cua=(-1.5,-1.0,1.25),suc=17,nen=.5); L=bpy.data.objects['cua']; L.data.size=.9; L.data.size_y=.9; return dict(W=2.5,z0=-.2,z1=.98,mp=-.1,D=2.6,zc=.42)
PH=dict(khach=khach,ngu=ngu,tiec=tiec,ban=ban)
def combo(s):
    f=tam('san',10,7,vl('floor.oak',2.2),(0,.4,0),'san'); rem(max(9,RONG),3.7,vl('fabric.linen',.55,'#efe3d4',1.75),.0); w=tam('sau',12,3.9,tron('t','#e8ddcf',.9),(0,.3,0)); da=son('#f3ede3')
    for x,h,sd in((-1.86,.80,1),(1.86,.94,2)): tru('tru',.17,.17,h,da,x,-.34,0,96,.008); bohoa(x,-.34,h+.02,.27,sd)
    b=hop('ban',1.34,.52,.72,tron('g','#ffffff'),.03,-.52,.36,.012); sa=hop('sanao',9,6,.02,tron('x','#888888'),0,-1,-.012,0)
    chan('khan',2.5,1.9,vl('fabric.linen',.4,'#fffdf8',2.1),[b,sa],.745,.03,-.52,110,.004,150,116); bpy.data.objects.remove(sa)
    k=tron('kinh','#ffffff',.02,0,**{'Transmission Weight':1,'IOR':1.45}); sap=tron('sap','#fbf3e4',.5,0,**{'Subsurface Weight':.4}); lu=tron('lua','#ffb45c',.5); lu.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=hexc('#ffb35a'); lu.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=26
    for x,y,z,h in((-1.62,-.92,0,.16),(-1.80,-1.0,0,.1),(1.60,-.92,0,.18),(1.78,-1.02,0,.11)):
        tru('nen',.038,.038,h,sap,x,y,z,48,.003); c=tru('coc',.062,.062,h+.1,k,x,y,z+.001,64); c.modifiers.new('s','SOLIDIFY').thickness=-.003; bpy.ops.mesh.primitive_uv_sphere_add(radius=.008,location=(x,y,z+h+.018),segments=16,ring_count=12); q=C.active_object; q.scale=(1,1,2.2); q.data.materials.append(lu)
    bohoa(.36,-.40,.80,.11,5); tru('lo',.06,.05,.1,da,.36,-.40,.735,64,.004); nap('raw/decor.vase-ceramic.glb',-.42,-.38,.735,0,.62)
    anhsang(s,cua=(-3.1,-2.6,2.6),suc=110,nen=.6); return dict(W=4.8,z0=-.35,z1=3.0,mp=-.62)
PH['combo']=combo
