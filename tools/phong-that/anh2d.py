import cv2, numpy as np, os, sys
R='/home/claude/anhmautruonggiang/img/phong/'; os.makedirs(R,exist_ok=True)
for k in sys.argv[1:]:
    a=cv2.imread(f'n_{k}.png')[:,:,:3].astype('f4')/255; m=1-cv2.imread(f'm_{k}.png',-1)[:,:,3].astype('f4')/255; m=np.clip((m-.02)/.96,0,1); w=a[m>.99]; ref=np.percentile(w,96,axis=0); print(k,'moc',ref,a.shape)
    b=np.clip(a/ref,0,1); o=a*(1-m[...,None])+b*m[...,None]; o=(np.clip(o,0,1)*255).round().astype(np.uint8); M=np.dstack([np.full_like(o,255),(m*255).round().astype(np.uint8)])
    for ten,W,q in(('',a.shape[1],84),('-nho',640,66)):
        H=round(W*a.shape[0]/a.shape[1]); s=lambda z:z if W==a.shape[1] else cv2.resize(z,(W,H),interpolation=cv2.INTER_AREA)
        cv2.imwrite(R+k+ten+'.webp',s(o),[cv2.IMWRITE_WEBP_QUALITY,q])
        from PIL import Image; z=s(M); Image.fromarray(z[:,:,[2,1,0,3]]).save(R+k+ten+'-tuong.webp',quality=1,alpha_quality=70,method=6)
        print(ten,os.path.getsize(R+k+ten+'.webp')//1024,os.path.getsize(R+k+ten+'-tuong.webp')//1024,W,H)
