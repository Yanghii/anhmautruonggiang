exec(open('dung.py').read()); import time, numpy as np
RONG=12
def nuong(o,kieu,W=0,H=0,sp=96,ten=None):
    s=C.scene; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; s.cycles.samples=sp; s.render.bake.margin=2
    if W:
        im=bpy.data.images.new('lm',W,H,float_buffer=True); m=bpy.data.materials.new('lm'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.8,.8,.8,1); b.inputs['Roughness'].default_value=1; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n; o.data.materials.clear(); o.data.materials.append(m)
        l=o.data.uv_layers.new(name='lm'); o.data.uv_layers.active=l; [setattr(l.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='IMAGE_TEXTURES'); a=np.array(im.pixels[:]).reshape(H,W,4)[::-1,:,:3]; np.save(ten,a.astype('f4')); print('LM',ten,a.mean((0,1)),np.percentile(a,98))
    else:
        if o.data.users>1: o.data=o.data.copy()
        c=o.data.color_attributes; [c.remove(q) for q in list(c)]; q=c.new('Col','FLOAT_COLOR','POINT'); c.active_color=q; c.render_color_index=0
        if kieu=='AO': bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        else: bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS')
for k in sys.argv[1].split(','):
    t=time.time(); s=moi(); _vl.clear(); PH[k](s); w=s.world; w.light_settings.distance=.45; C.view_layer.update()
    # gộp biến dạng vào lưới, giảm số tam giác
    LK={}
    for o in [o for o in s.objects if o.type=='MESH' and not o.hide_render]:
        if o.name.startswith('sanao'): continue
        key=(o.data.name,len(o.modifiers)); 
        for m in o.modifiers:
            if m.type=='SUBSURF' and not o.name.startswith('dende'): m.show_viewport=m.show_render=False
        if o.modifiers:
            dg=C.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    for o in [o for o in s.objects if o.type=='MESH' and o.hide_render]: bpy.data.objects.remove(o)
    ms=[o for o in s.objects if o.type=='MESH']; nen=[o for o in ms if o.name.split('.')[0] in('tuong','san','sau')]
    for o in ms:
        if o in nen or o.name=='rem': continue
        n=len(o.data.polygons)*(2 if len(o.data.polygons) and len(o.data.polygons[0].vertices)==4 else 1); mx=1100 if o.name.startswith('hoa') else 9000 if o.name=='chan' else 14000
        if o.name.startswith('goi'): mx=2600
        if n>mx: d=o.modifiers.new('d','DECIMATE'); d.ratio=mx/n; dg=C.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    s.cycles.max_bounces=5
    if k in('tiec','combo'):
        for pre in('hoa','la','nen','coc','Sphere','tru','lo'):
            g=[o for o in s.objects if o.type=='MESH' and o.name.split('.')[0]==pre]
            if len(g)<2: continue
            bpy.ops.object.select_all(action='DESELECT')
            for o in g:
                if o.data.users>1: o.data=o.data.copy()
                o.select_set(True)
            C.view_layer.objects.active=g[0]; bpy.ops.object.join()
        ms=[o for o in s.objects if o.type=='MESH']; print('GOP',len(ms),flush=True)
    for o in nen:
        if o.name in('tuong','san') : nuong(o,'LM',*((1024,360) if o.name=='tuong' else (1024,560)),sp=160,ten=f'lm_{k}_{o.name}.npy')
    # khối nào dính nền thì bỏ khỏi bản xuất
    for o in nen: o.hide_render=False
    fur=[o for o in ms if o not in nen]
    if k in('tiec','combo'): r=bpy.data.objects['rem']; r.data.materials[0].name='rem'; nuong(r,'D',sp=64); v=np.zeros(len(r.data.vertices)*4,'f4'); r.data.color_attributes[0].data.foreach_get('color',v); hi=np.percentile(v.reshape(-1,4)[:,:3],97); print('REM',hi); v=np.clip(v/hi,0,1); v[3::4]=1; r.data.color_attributes[0].data.foreach_set('color',v)
    for o in fur:
        if o.name!='rem': nuong(o,'AO',sp=24)
    # màu nhuộm: glTF không hiểu nút pha màu nên đổi về màu phẳng, giữ vân nổi
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if b and b.inputs['Base Color'].links and b.inputs['Base Color'].links[0].from_node.type=='MIX':
            c=list(b.inputs['Base Color'].links[0].from_node.inputs[7].default_value); nt.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value=c
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in fur]; 
    for o in fur: p=o.parent; mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=mw
    bpy.ops.export_scene.gltf(filepath=A(f'x_{k}.glb'),export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',export_yup=True,export_apply=False,export_animations=False,export_tangents=False); print('XONG',k,len(fur),sum(len(o.data.polygons) for o in fur),os.path.getsize(f'x_{k}.glb')//1024,round(time.time()-t),flush=True)
