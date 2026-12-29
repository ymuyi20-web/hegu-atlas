"""Offline builder. Requires only Python 3.10+ and the pinned V26 blends directory."""
import json,zipfile,hashlib,shutil,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent
TAG='assets-v35'
INPUTS={'Hegu-V26-to-V35-Blender-A.zip':'f6ccdea533598e0b735370c2e97f43ad10233d69a4e8e7fd49be51b8eaa071c9','Hegu-V26-to-V35-Blender-B.zip':'cdb230fda0c9a668f7086cb4bdd0d3fc36e539053895068caeec26441467e3cd'}
CROPS='rice wheat maize rape soy peanut cotton potato sweet cucumber tomato pepper celery lettuce cabbage sorghum millet'.split()
def sha(p):
 h=hashlib.sha256()
 with open(p,'rb') as f:
  while data:=f.read(1048576):h.update(data)
 return h.hexdigest()
def check(cond,m):
 if not cond:raise ValueError(m)
def makezip(p,paths):
 with zipfile.ZipFile(p,'w',compression=zipfile.ZIP_STORED) as z:
  for x in paths:
   info=zipfile.ZipInfo(x.name,(2026,12,29,0,0,0));info.create_system=3;info.external_attr=0o100644<<16
   z.writestr(info,x.read_bytes())
def build(src,inputs,out):
 out.mkdir(parents=True,exist_ok=False)
 old=list(src.glob('*.blend'))
 check(len(old)==227,'V26 input')
 for f in old:shutil.copyfile(f,out/f.name)
 seen=set()
 for n,d in INPUTS.items():
  p=inputs/n;check(sha(p)==d,n)
  with zipfile.ZipFile(p) as z:
   check(len(z.infolist())==43,n)
   for a in z.infolist():
    f=Path(a.filename)
    check(a.filename=='blends/'+f.name and f.suffix=='.blend' and f.name not in seen,f)
    (out/f.name).write_bytes(z.read(a));seen.add(f.name)
 files=sorted(out.glob('*.blend'))
 check(len(files)==249,'model count')
 for i,c in enumerate(CROPS):
  fs=[p for p in files if p.name.startswith(c+'-')]
  check(all(out.joinpath(f'{c}-{j:02}.blend').is_file() for j in range(1,15)),c)
  makezip(out/f'hegu-{c}.zip',fs)
 for i in range(5):
  group=CROPS[i*3:i*3+3]
  makezip(out/f'hegu-set-{i+1}.zip',[p for p in files if p.stem.split('-')[0] in group])
 return {p.name:[p.stat().st_size,sha(p)] for p in sorted(out.iterdir())}
if __name__=='__main__':
 data=build(*map(Path,sys.argv[1:4]))
 check(data==json.loads((ROOT/'assets.json').read_text()),'Compiled files differ from V35.1 manifest')
 print('Verified',len(data),'assets')
