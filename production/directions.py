"""PYTHONPATH=/path/to/agent-sprite-forge/skills/generate2dsprite/scripts python3 production/directions.py"""
from pathlib import Path
import json,tempfile,sys
from PIL import Image
import eight_ways as forge
out=Path('ward6/art/ways')
out.mkdir(exist_ok=True)
gold='#ffbf42';ink='#222037';white='#fff2cc';red='#dc3838'
colors='da342a 446897 f18e41 31b790 bd4340 549cec cc3645 50ae78 945bbb c99656 df3441 508cef 954cbb b34245 50aeda 60c6b0 588479 55bced e8aa33 f9cc40 cf813c 94ba45 529b74 69bc55 f4e1cc ff7032 f65127 b53429 ef5131 467c99 76dded 9661cb 653680'.split()
def render(i):
 hero=i<6
 theme=(i-33)%8 if i<41 else (i-41)//3
 c='#'+(colors[i] if i<33 else 'c57543 ed88b7 36a4bb efac24 85bd74 f54c26 4e86a6 9059ae'.split()[theme])
 trim=[gold,'#ef6835',white,'#ffe55e','#62e2ea',white][i] if hero else [gold,white,'#71f4fc'][i%3]
 parts=[]
 def part(j,col,r,**kw):
  parts.append(dict(name='p'+str(len(parts)),color=col,radius=r,of=j,**kw))
 def ball(j,col,x,y,z,*r):part(j,col,r,ball=[x,y,z])
 def rod(j,col,a,b,r):part(j,col,r,rod=[a,b])
 joints=dict(body=dict(at=[26,24,11]),head=dict(at=[26,24,19]),arm=dict(at=[33,24,18],pair=True,swings=39),tail=dict(at=[26,29,13],hangs=25),leg=dict(hip=[30,24,11],knee=[30,24,7],ankle=[30,24,3],pair=True))
 ball('body',c,26,24,15,8,6,8)
 ball('body',trim,26,24,12,8,6.5,2)
 ball('body',gold,26,18,16,2,2,2)
 rod('arm',c,[33,24,18],[35,24,11],3)
 ball('arm',trim,35,24,10,3,3,3)
 for name,z in [('thigh',11),('shin',7)]:rod('leg '+name,ink,[30,24,z],[30,24,z-4],2)
 ball('leg foot',c,30,23,2,3,4,2)
 h='head'
 hair=[red,ink,'#fff1df','#155760',ink,'#304579'][i] if hero else c
 ball(h,hair,26,24,26,11,10,10)
 ball(h,'#ffd2a3' if hero else trim,26,18,24,9,6,7)
 for d in [-1,1]:
  x=26+4*d
  ball(h,ink,x,13,24,1.6,1.5,2.6)
  ball(h,white,x,12,25,1,1,1)
  ball(h,c,x+d*3,15,22,2,1,1)
  if not hero or i in [0,2]:
   rod(h,hair,[26+d*7,24,30],[26+d*11,25,37 if i==2 or i%2 else 34],3)
   ball(h,trim,26+d*11,25,36 if i==2 or i%2 else 34,2,2,2)
  if i==0:ball(h,white,26+d*5,16,32,4,4,4);ball(h,ink,26+d*5,13,32,2,2,2)
  if not hero and i%3==1:rod(h,c,[26+d*8,24,24],[26+d*15,27,29],2)
 ball(h,trim,26,19,30,10,5,2)
 ball(h,red if trim==gold else gold,26,14,31,2,2,3)
 if not hero:ball(h,ink,26,12,21,2,2,1.5)
 if i in [1,3,4,5]:ball(h,hair,26,28,36,5,5,4)
 if i==2:
  for d in range(-4,5):
   rod('tail',c,[26,29,12],[26+d*4,38,25-abs(d)*3],3)
   ball('tail',white,26+d*4,39,26-abs(d)*3,3,3,4)
 elif i==3 or not hero:
  rod('tail',c,[26,28,12],[26,39,10],3)
  ball('tail',trim,26,39,13,3,3,4+i%4)
 else:rod('tail',c,[26,28,18],[21,38,10],3)
 a='right arm'
 if hero:
  rod(a,gold,[16,24,7],[16,24,20],1.5)
  if i==1:ball(a,'#64708d',16,24,20,5,4,4)
  elif i==4:
   for z in [3,19]:rod(a,gold,[16,21,11],[16,26,z],1.5)
  else:ball(a,trim,16,24,19,3,3,4)
 moves={'walk':dict(step=2,beat=5)}
 with tempfile.TemporaryDirectory() as tmp:
  path=Path(tmp)/'ward.json'
  path.write_text(json.dumps(dict(size=[52,48,44],joints=joints,parts=parts,moves=moves)))
  body=forge.Body(path)
 poses=[{}]+forge.poses_of(body,'walk')+[{'body':[p,0,y],'right arm':[r,0,0],'left arm':[l,0,0],'tail':[p,0,0]} for p,y,r,l in [(-10,20,38,-25),(-5,25,55,-35),(17,-18,-110,28),(10,-10,-85,16),(3,0,-32,5)]]
 sheet=Image.new('RGBA',(len(poses)*56,8*56))
 _,(x,y)=forge.canvas_of(body,.36)
 for row,side in enumerate('e se s sw w nw n ne'.split()):
  for col,pose in enumerate(poses):
   im=Image.fromarray(forge.seen_from(body,pose,side,.36).rgba)
   sheet.paste(im.crop((x-28,y-46,x+28,y+10)),(col*56,row*56))
 sheet.save(out/f'{i}.webp',lossless=True)
if __name__=='__main__':
 from multiprocessing import Pool
 with Pool(5) as pool:pool.map(render,range(int(sys.argv[1]) if len(sys.argv)>1 else 65))
