"""sheet.py: the storyboard on one page, from out/f/*.png (node boards.mjs s01 --scale 2 --out out/f/s01.png, and so on)"""
from PIL import Image, ImageDraw, ImageFont
R=[('s01','0-3 s','NARRATOR','One of these five is lying. You have thirty seconds.'),('s02','3-8 s','NARRATOR','The snow stopped at midnight. Then someone stole the bell.'),('s03','8-12 s','BAKER','I was baking all night.'),('s04','12-16 s','BLACKSMITH','I never left my forge.'),('s05','16-20 s','FISHERMAN','I was out in my boat till dawn.'),
('s06','20-24 s','GRANDMOTHER',"I didn't hear a thing."),('s07','24-28 s','KID','I saw a lantern go by the lake.'),('s08','28-31 s','NARRATOR','Last chance.'),('s09','31-34 s','NARRATOR','Nobody sat in that boat last night.'),('s10','34-37 s','NARRATOR','But someone else is hiding something...')]
X=[('b02','row 2, later','','The bell is gone. The clock has moved on.'),('b09','row 9, later','','His eyes slide to the boat.'),('b10','row 10, last frame','','Hard cut to the first frame. It loops.')]
f=lambda n:ImageFont.truetype('fonts/Jersey10.ttf',n); w,h=432,768; G=28; T=190
def cell(p,d,x,y,r):
    n,t,who,line=r; p.paste(Image.open(f'out/f/{n}.png').convert('RGB').resize((w,h),Image.LANCZOS),(x,y)); d.text((x,y+h+8),t,font=f(40),fill='#ffdc58')
    if who: d.text((x+w,y+h+12),who,font=f(34),fill='#a8b4e0',anchor='ra')
    L=['']
    for q in line.split():
        if d.textlength((L[-1]+' '+q).strip(),font=f(38))>w: L.append('')
        L[-1]=(L[-1]+' '+q).strip()
    for i,l in enumerate(L): d.text((x,y+h+54+i*38),l,font=f(38),fill='#fffaf0')
def page(rows,cols,out):
    n=-(-len(rows)//cols); p=Image.new('RGB',(G+cols*(w+G),G+n*(h+T)),'#140c34'); d=ImageDraw.Draw(p)
    for i,r in enumerate(rows): cell(p,d,G+i%cols*(w+G),G+i//cols*(h+T),r)
    p.save(out)
page(R,5,'concepts/storyboard.png'); page(X,3,'concepts/storyboard-second-beats.png')
