"""Only append verified assets to the owner's dedicated unpublished draft. Never publish."""
from build import *
import time,os,http.client,urllib.request,urllib.parse
repo='/repos/ymuyi20-web/hegu-atlas'
def api(path,file=None,binary=False):
 host='uploads.github.com' if file else 'api.github.com'
 headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'User-Agent':'hegu-assets-35.1','Accept':'application/octet-stream' if binary else 'application/vnd.github+json'}
 if file:headers['Content-Type']='application/octet-stream'
 for attempt in range(5):
  conn=http.client.HTTPSConnection(host,timeout=180)
  try:
   conn.request('POST' if file else 'GET',repo+path,body=file.read_bytes() if file else None,headers=headers)
   r=conn.getresponse()
   if binary and r.status in (302,307):
    url=r.getheader('Location')
    check(urllib.parse.urlsplit(url).scheme=='https','unsafe download')
    with urllib.request.urlopen(url,timeout=180) as src:return src.read()
   if r.status in (200,201):return r.read() if binary else json.loads(r.read())
   if r.status not in (403,429,500,502,503,504):raise RuntimeError(f'{path} HTTP {r.status}')
   delay=int(r.getheader('Retry-After') or 60)
  except (OSError,http.client.HTTPException):
   if file or attempt==4:raise
   delay=10
  finally:conn.close()
  if file:raise RuntimeError('Upload interrupted. Rerun this job to resume.')
  time.sleep(min(180,delay))
 raise RuntimeError(path)
def listing(key):
 out={}
 for i in range(1,6):
  a=api(f'/releases/{key}/assets?per_page=100&page={i}')
  out.update({x['name']:x for x in a})
  if len(a)<100:return out
 raise RuntimeError('Unexpected asset count')
def valid(a,s):
 return a.get('state')=='uploaded' and a['size']==s[0] and a.get('digest')=='sha256:'+s[1]
def main():
 ds=[x for x in api('/releases?per_page=100') if x['draft'] and x['name']==TAG and (x['tag_name']==TAG or (x['tag_name'] or '').startswith('untagged-') or not x['tag_name'])]
 check(len(ds)==1,'Save exactly one draft titled assets-v35 with tag assets-v35.')
 key=ds[0]['id'];a=listing(key)
 src=Path('inputs');src.mkdir();out=Path('assets')
 for n,d in INPUTS.items():
  check(n in a and a[n]['state']=='uploaded','Missing '+n)
  (src/n).write_bytes(api('/releases/assets/'+str(a[n]['id']),binary=True))
  check(sha(src/n)==d,n)
 expected=build(Path('v26/blends'),src,out)
 check(expected==json.loads((ROOT/'assets.json').read_text()),'Manifest mismatch')
 check(set(a)<=set(expected)|set(INPUTS),'Unexpected attachments')
 for i,(n,s) in enumerate(expected.items(),1):
  if n in a:
   check(valid(a[n],s),'Check incomplete or conflicting draft attachment '+n);continue
  if i%20==1:check(api('/releases/'+str(key))['draft'],'Release already published')
  path=f'/releases/{key}/assets?name='+urllib.parse.quote(n)
  for retry in range(4):
   try:r=api(path,out/n)
   except (RuntimeError,OSError,http.client.HTTPException):
    time.sleep(65)
    r=listing(key).get(n)
    if not r:continue
   check(valid(r,s),'Remove only the failed draft attachment before retrying: '+n)
   break
  else:raise RuntimeError('Rerun to resume at '+n)
  print(i,n,flush=True);time.sleep(2.5)
 final=listing(key)
 check(all(valid(final[n],s) for n,s in expected.items()),'Final audit failed')
 check(api('/releases/'+str(key))['draft'],'Draft no longer private')
 print('READY: 249 models and 22 ZIPs verified. Remove the two input ZIPs and publish assets-v35 manually.')
if __name__=='__main__':main()
