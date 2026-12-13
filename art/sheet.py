"""Contact sheet: python3 sheet.py out.jpg cols files..."""
import sys; from PIL import Image
out,cols,*fs=sys.argv[1:]; cols=int(cols); w=1500//cols
ims=[Image.open(f).convert("RGB") for f in fs]; h=max(int(i.height*w/i.width) for i in ims)
s=Image.new("RGB",(w*cols,h*-(-len(ims)//cols)))
for n,i in enumerate(ims): s.paste(i.resize((w,int(i.height*w/i.width))),(n%cols*w,n//cols*h))
s.save(out,quality=85)
