import fitz,sys,base64,json,hashlib
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent
pdf=Path(sys.argv[1])
doc=fitz.open(pdf)
cache=root/'.cache'/'img'
cache.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(pdf.read_bytes()).hexdigest()=='c5976e28cd061390244fa0299e162078f01694f81614f574d37ff2a3d882f165'
for i,p in enumerate(doc,1):
 f=cache/str(i)
 if f.exists():continue
 pix=p.get_pixmap(matrix=fitz.Matrix(2.25,2.25),colorspace=fitz.csGRAY)
 im=Image.frombytes('L',(pix.width,pix.height),pix.samples)
 if i>=895 or i<10: im.save(f,'PNG',compress_level=4)
 else: im.point(lambda v:v>180 and 255,'1').save(f,'PNG',compress_level=3)
print('Converted',len(doc),'pages',flush=True)
if '--pages-only' in sys.argv:quit()
template=(root.parent/'web/book.html').read_text()
metadata=(root.parent/'web/book.json').read_text()
before,after=template.replace('/*INDEX*/null',metadata).split('/*PAGES*/null')
with open('QuantKit-Complete.html','wb') as out:
 out.write(before.encode()+b'[null')
 for i in range(1,len(doc)+1):out.write(b',"data:image/png;base64,'+base64.b64encode((cache/str(i)).read_bytes())+b'"')
 out.write(b']'+after.encode())
