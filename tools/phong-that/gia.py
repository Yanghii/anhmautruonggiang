exec(open('phong.py').read()); import time
def thanh(a,b,r1,r2,m,t=.7):
    a,b=Vector(a),Vector(b); v=b-a; bpy.ops.mesh.primitive_cube_add(size=1); o=C.active_object; o.scale=(r1*2,r2*2,v.length); bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.cube_project(cube_size=.5,scale_to_bounds=False,correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
    q=o.modifiers.new('b','BEVEL'); q.width=.004; q.segments=3; o.location=(a+b)/2; o.rotation_mode='QUATERNION'; o.rotation_quaternion=v.to_track_quat('Z','Y'); o.data.materials.append(m); return o
def dung(m,d):
    T=1.74; out=[]; z=.72
    out+=[thanh((-.06,.15,T-.02),(-.36,-.03,0),.017,.011,m),thanh((.06,.15,T-.02),(.36,-.03,0),.017,.011,m),thanh((0,.16,T+.05),(0,.03,.30),.019,.010,m),thanh((0,.18,T-.06),(0,.62,0),.015,.010,m),thanh((-.245,.02,.55),(.245,.02,.55),.010,.016,m),thanh((-.10,.128,1.5),(.10,.128,1.5),.010,.014,m)]
    for x,zz in((0,.55),(0,1.5),(-.24,.55),(.24,.55)): bpy.ops.mesh.primitive_uv_sphere_add(radius=.011,location=(x,.0 if zz<1 else .11,zz)); o=C.active_object; o.scale=(1,.5,1); o.data.materials.append(d); o.data.shade_smooth(); out.append(o)
    k=[thanh((-.25,-.012,z-.012),(.25,-.012,z-.012),.012,.038,m),thanh((-.25,-.05,z+.004),(.25,-.05,z+.004),.017,.005,m)]
    return out,k
if __name__=='__main__' and 'xuat' not in sys.argv:
    s=moi(); m=vl('timber.grey-oak',1.0,'#c08a55',1.7); d=tron('dong','#b98a45',.3,1); sau,tr=dung(m,d); f=tam('san',8,8,tron('s','#b08a6a',.6),(0,3,0),'san'); f.is_shadow_catcher=True
    anhsang(s,cua=(-3.1,-2.0,2.6),suc=110,nen=.6); may(s,1.4,-.2,1.9,px=640,D=5.6,zc=1.35); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; s.cycles.samples=64
    for t,an in(('sau',tr),('truoc',sau+[f])):
        for o in s.objects:
            if o.type=='MESH': o.visible_camera=True
        for o in an: o.visible_camera=False
        if t=='truoc': f.hide_render=True
        s.render.filepath=A(f'gia_{t}.png'); bpy.ops.render.render(write_still=True)
    from PIL import Image
    for t in('sau','truoc'):
        im=Image.open(f'gia_{t}.png'); im.save(f'/home/claude/anhmautruonggiang/img/phong/gia-{t}.webp',quality=82,method=6); print(t,os.path.getsize(f'/home/claude/anhmautruonggiang/img/phong/gia-{t}.webp')//1024,im.size)
