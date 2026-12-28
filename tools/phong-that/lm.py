import numpy as np, cv2, sys, os, json, bpy
R='/home/claude/anhmautruonggiang/img/phong/'
def luu(a,f): b=np.where(a<=.0031308,a*12.92,1.055*np.clip(a,1e-6,1)**(1/2.4)-.055); cv2.imwrite(R+f+'.webp',(np.clip(b,0,1)*255).round().astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,96]); print(f,os.path.getsize(R+f+'.webp')//1024)
for k in sys.argv[1:]:
    ref=None
    for t in('tuong','san'):
        f=f'lm_{k}_{t}.npy'
        if not os.path.exists(f): continue
        a=np.load(f); W=a.shape[1]; g=cv2.GaussianBlur(a,(0,0),5.0 if t=='tuong' else 2.0); y=g.mean(2,keepdims=True); g=y+(g-y)*.45
        if ref is None: ref=np.percentile(g.reshape(-1,3),97,axis=0)
        luu(np.clip(g/ref,0,1)**(.5 if t=='tuong' else .62),f'lm-{k}-{t}')
for g,ten in(('floor.oak','go'),('floor.oak-herringbone','xuong-ca')):
    if os.path.exists(R+f'san-{ten}.webp'): continue
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'raw/{g}.glb'); m=[o for o in bpy.data.objects if o.type=='MESH'][0].data.materials[0]; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); i=b.inputs['Base Color'].links[0].from_node
    while i.type!='TEX_IMAGE': i=next(l.from_node for q in i.inputs for l in q.links)
    im=i.image; W,H=im.size; a=np.array(im.pixels[:]).reshape(H,W,4)[::-1,:,:3]; a=cv2.resize((a*255).round().clip(0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA); cv2.imwrite(R+f'san-{ten}.webp',a[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,78]); print(ten,W,H,a.mean((0,1)),os.path.getsize(R+f'san-{ten}.webp')//1024)
