exec(open('dung.py').read()); import time
for k in sys.argv[1].split(','):
    t=time.time(); s=moi(); _vl.clear(); o=PH[k](s); W=o.pop('W'); px=round(2400/W); may(s,W,px=px,**o); s.render.film_transparent=False; s.cycles.samples=44; s.render.filepath=A(f'n_{k}.png'); bpy.ops.render.render(write_still=True)
    w=bpy.data.objects['rem' if k=='tiec' else 'tuong']; w.is_holdout=True
    if k=='tiec': bpy.data.objects['sau'].is_holdout=True
    s.render.film_transparent=True; s.cycles.film_transparent_glass=True; s.cycles.samples=20; s.cycles.use_denoising=False; s.cycles.max_bounces=3; s.render.image_settings.color_mode='RGBA'; s.render.filepath=A(f'm_{k}.png'); bpy.ops.render.render(write_still=True); print('XONG',k,W,o,round(time.time()-t),flush=True)
