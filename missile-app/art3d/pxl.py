import numpy as np
from PIL import Image
def px(im,ss=3,n=40,ol='#07070d',sat=1.18,con=1.12):
    a=np.asarray(im.convert('RGBA'),float)/255;h,w=a.shape[0]//ss,a.shape[1]//ss;q=a.reshape(h,ss,w,ss,4);al=q[...,3].mean((1,3));c=(q[...,:3]*q[...,3:]).sum((1,3))/np.maximum(q[...,3].sum((1,3)),1e-6)[...,None];m=al>.45
    p=np.pad(c,((1,1),(1,1),(0,0)),'edge');bl=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4;c=c+(c-bl)*.45*(m[...,None]);g=c.mean(2,keepdims=True);c=np.clip(g+(c-g)*sat,0,1)**.86;c=np.clip((c-.42)*con+.43,0,1)
    if n:
        t=Image.fromarray((c[m]*255).astype('uint8')[None]).quantize(n,Image.Quantize.MEDIANCUT,dither=0).convert('RGB');c[m]=np.asarray(t)[0]/255.
    o=np.zeros_like(m);o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];o&=~m;out=np.zeros((h,w,4));out[...,:3]=c;out[...,3]=m
    if ol:out[o]=[int(ol[i:i+2],16)/255 for i in(1,3,5)]+[1]
    return Image.fromarray((out*255).astype('uint8'),'RGBA')
