"""grid.py out.png cols scale a.png b.png …: pictures side by side, for looking"""
import sys; from PIL import Image
o,c,k=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]); I=[Image.open(f).convert('RGB') for f in sys.argv[4:]]; w,h=int(I[0].width*k),int(I[0].height*k)
S=Image.new('RGB',(c*(w+6),-(-len(I)//c)*(h+6)))
for i,m in enumerate(I): S.paste(m.resize((w,h),0),((i%c)*(w+6),(i//c)*(h+6)))
S.save(o)
